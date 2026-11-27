import React, { useEffect, useState } from "react";
import AdminHeader from "../components/Layout/AdminHeader";
import AdminSideBar from "../components/Admin/Layout/AdminSideBar";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfAdmin, updateOrderStatusAdmin } from "../redux/actions/order";
import { toast } from "react-toastify";
import {
  AiOutlineCheckCircle,
  AiOutlineEye,
  AiOutlineSearch,
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiClock,
  RxCross1,
} from "../Assests/phosphorIcons";
import { getMediaUrl } from "../utils/mediaUrl";
import { getOrderItemPrice } from "../utils/orderPrice";

const AdminDashboardOrders = () => {
  const dispatch = useDispatch();
  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
  }, [dispatch]);

  const formatVND = (amount) => {
    return Number(amount || 0).toLocaleString("vi-VN") + " ₫";
  };

  // Status mapping and styling
  const getStatusBadge = (status) => {
    switch (status) {
      case "Delivered":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
            <FiCheckCircle size={13} />
            <span>Giao thành công</span>
          </span>
        );
      case "Shipping":
      case "On the way":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <FiTruck size={13} />
            <span>Đang giao hàng</span>
          </span>
        );
      case "Transferred to delivery partner":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <FiPackage size={13} />
            <span>Đã giao ĐVVC</span>
          </span>
        );
      case "Processing":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <FiClock size={13} />
            <span>Chờ xử lý</span>
          </span>
        );
      case "Delivery Failed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
            <RxCross1 size={13} />
            <span>Giao thất bại</span>
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-300">
            <span>Đã hủy đơn</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gray-50 text-gray-700 border border-gray-200">
            <span>{status || "Đang xử lý"}</span>
          </span>
        );
    }
  };

  // Update status handler
  const handleUpdateStatus = async (orderId, targetStatus) => {
    if (!targetStatus) return;

    if (
      targetStatus === "Delivered" &&
      !window.confirm(
        "Xác nhận duyệt đơn hàng này là 'GIAO THÀNH CÔNG'?\n- Tiền (90% sau phí sàn 10%) sẽ được tự động cộng vào ví của Shop.\n- Khách hàng sẽ được mở quyền đánh giá sản phẩm."
      )
    ) {
      return;
    }

    try {
      setIsUpdating(true);
      await dispatch(updateOrderStatusAdmin(orderId, targetStatus));
      toast.success(
        targetStatus === "Delivered"
          ? "Đã duyệt giao thành công! Tiền đã cộng vào ví của Shop."
          : `Đã cập nhật trạng thái đơn sang "${targetStatus}"!`
      );
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: targetStatus } : null));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Cập nhật trạng thái thất bại!");
    } finally {
      setIsUpdating(false);
    }
  };

  // Filter orders
  const ordersList = adminOrders || [];
  const filteredOrders = ordersList.filter((order) => {
    const matchSearch =
      !searchTerm.trim() ||
      order._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shippingAddress?.phone?.includes(searchTerm) ||
      order.cart?.some(
        (c) =>
          c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.shop?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );

    if (statusFilter === "all") return matchSearch;
    if (statusFilter === "Delivered") return matchSearch && order.status === "Delivered";
    if (statusFilter === "Shipping")
      return (
        matchSearch &&
        (order.status === "Shipping" ||
          order.status === "On the way" ||
          order.status === "Transferred to delivery partner")
      );
    if (statusFilter === "Processing") return matchSearch && order.status === "Processing";
    if (statusFilter === "Failed")
      return (
        matchSearch &&
        (order.status === "Delivery Failed" || order.status === "Cancelled")
      );

    return matchSearch;
  });

  // Calculate quick stats
  const totalOrdersCount = ordersList.length;
  const deliveredCount = ordersList.filter((o) => o.status === "Delivered").length;
  const shippingCount = ordersList.filter(
    (o) =>
      o.status === "Shipping" ||
      o.status === "On the way" ||
      o.status === "Transferred to delivery partner"
  ).length;
  const processingCount = ordersList.filter((o) => o.status === "Processing").length;

  return (
    <div className="bg-[#f5f5f5] min-h-screen">
      <AdminHeader />
      <div className="w-full flex">
        <div className="w-[80px] 800px:w-[330px] shrink-0">
          <AdminSideBar active={2} />
        </div>

        <div className="w-full p-4 sm:p-6 min-w-0">
          {/* Header Title */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <FiPackage className="text-[#ee4d2d]" size={26} />
                <span>Quản Lý Đơn Hàng (Admin)</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Duyệt trạng thái giao hàng, giải ngân tiền vào ví gian hàng và kích hoạt quyền đánh giá cho người mua.
              </p>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Tổng Đơn Hàng</span>
              <p className="text-xl font-bold text-gray-800 mt-1">{totalOrdersCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-xs text-amber-600 font-medium">Chờ Xử Lý</span>
              <p className="text-xl font-bold text-amber-600 mt-1">{processingCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-xs text-blue-600 font-medium">Đang Vận Chuyển</span>
              <p className="text-xl font-bold text-blue-600 mt-1">{shippingCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-xs text-green-600 font-medium">Giao Thành Công</span>
              <p className="text-xl font-bold text-green-600 mt-1">{deliveredCount}</p>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 mb-5 space-y-3">
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
              {[
                { key: "all", label: `Tất cả (${totalOrdersCount})` },
                { key: "Processing", label: `Chờ xử lý (${processingCount})` },
                { key: "Shipping", label: `Đang giao (${shippingCount})` },
                { key: "Delivered", label: `Giao thành công (${deliveredCount})` },
                { key: "Failed", label: "Thất bại / Đã hủy" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    statusFilter === tab.key
                      ? "bg-[#ee4d2d] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative">
              <AiOutlineSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm theo Mã đơn hàng, Tên người mua, SĐT hoặc Tên sản phẩm/Shop..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
            {adminOrderLoading ? (
              <div className="py-16 text-center text-xs text-gray-500">
                Đang tải danh sách đơn hàng...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-16 text-center text-xs text-gray-500">
                Không tìm thấy đơn hàng nào phù hợp.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-[11px] border-b border-gray-200">
                    <tr>
                      <th className="p-3.5">Mã Đơn</th>
                      <th className="p-3.5">Khách Hàng</th>
                      <th className="p-3.5">Gian Hàng (Shop)</th>
                      <th className="p-3.5">Sản Phẩm</th>
                      <th className="p-3.5">Tổng Tiền</th>
                      <th className="p-3.5">Trạng Thái</th>
                      <th className="p-3.5">Ngày Đặt</th>
                      <th className="p-3.5 text-center">Duyệt & Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredOrders.map((order) => {
                      const totalQty = order.cart?.reduce((acc, c) => acc + (c.qty || 1), 0) || 0;
                      const shopName =
                        order.cart?.[0]?.shop?.name ||
                        order.cart?.[0]?.shopName ||
                        "Shop gian hàng";
                      const firstProductThumb = order.cart?.[0]?.images?.[0];

                      return (
                        <tr key={order._id} className="hover:bg-gray-50/70 transition-colors">
                          {/* Order ID */}
                          <td className="p-3.5 font-mono text-[11px] text-gray-500">
                            <span className="font-bold text-gray-800">#{order._id.slice(-8)}</span>
                          </td>

                          {/* Customer */}
                          <td className="p-3.5">
                            <p className="font-semibold text-gray-900">{order.user?.name || "Khách mua"}</p>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {order.shippingAddress?.phone || order.user?.phoneNumber || "Chưa có SĐT"}
                            </p>
                          </td>

                          {/* Shop */}
                          <td className="p-3.5 font-medium text-gray-800">
                            {shopName}
                          </td>

                          {/* Products Summary */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-2">
                              {firstProductThumb && (
                                <img
                                  src={getMediaUrl(firstProductThumb)}
                                  alt=""
                                  className="w-8 h-8 rounded border border-gray-200 object-contain p-0.5 bg-white shrink-0"
                                  onError={(e) => {
                                    e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                                  }}
                                />
                              )}
                              <span className="font-semibold text-gray-800">
                                {totalQty} món
                              </span>
                            </div>
                          </td>

                          {/* Total Price */}
                          <td className="p-3.5 font-bold text-[#ee4d2d]">
                            {formatVND(order.totalPrice)}
                          </td>

                          {/* Status Badge */}
                          <td className="p-3.5">
                            {getStatusBadge(order.status)}
                          </td>

                          {/* Order Date */}
                          <td className="p-3.5 text-gray-500 text-[11px]">
                            {order.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "-"}
                          </td>

                          {/* Actions: Quick Approve & View */}
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-1.5 flex-wrap">
                              {/* Quick Approve Delivery Button if not Delivered */}
                              {order.status !== "Delivered" && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() => handleUpdateStatus(order._id, "Delivered")}
                                  className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                                  title="Duyệt Giao Thành Công & Giải Ngân Tiền Vào Ví Shop"
                                >
                                  <AiOutlineCheckCircle size={14} />
                                  <span>Duyệt Giao</span>
                                </button>
                              )}

                              {/* View Details Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setNewStatus(order.status);
                                }}
                                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                                title="Xem chi tiết & Quản lý trạng thái"
                              >
                                <AiOutlineEye size={14} />
                                <span>Chi tiết</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ORDER DETAILS & STATUS UPDATE MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h3 className="font-bold text-gray-900 text-base">
                  Chi Tiết Đơn Hàng #{selectedOrder._id}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Ngày đặt: {new Date(selectedOrder.createdAt).toLocaleString("vi-VN")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <RxCross1 size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 sm:p-6 space-y-5 text-xs">
              {/* CURRENT STATUS & APPROVAL BOX */}
              <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-800 text-sm">Duyệt & Cập Nhật Trạng Thái:</span>
                  <div>{getStatusBadge(selectedOrder.status)}</div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm font-semibold bg-white focus:outline-none focus:border-[#ee4d2d] cursor-pointer"
                  >
                    <option value="Processing">🟡 Chờ xử lý (Processing)</option>
                    <option value="Transferred to delivery partner">🟣 Đã giao cho ĐVVC (Transferred)</option>
                    <option value="Shipping">🔵 Đang giao hàng (Shipping)</option>
                    <option value="Delivered">🟢 Giao thành công (Delivered - Tiền vào ví Shop)</option>
                    <option value="Delivery Failed">🔴 Giao không thành công (Delivery Failed)</option>
                    <option value="Cancelled">⚪ Đã hủy đơn (Cancelled)</option>
                  </select>

                  <button
                    type="button"
                    disabled={isUpdating || newStatus === selectedOrder.status}
                    onClick={() => handleUpdateStatus(selectedOrder._id, newStatus)}
                    className={`px-4 py-2 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      isUpdating || newStatus === selectedOrder.status
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    <AiOutlineCheckCircle size={16} />
                    <span>{isUpdating ? "Đang lưu..." : "Cập Nhật Trạng Thái"}</span>
                  </button>
                </div>

                {newStatus === "Delivered" && selectedOrder.status !== "Delivered" && (
                  <p className="text-[11px] text-green-700 font-medium">
                    ⚡ Khi duyệt "Giao thành công", số tiền <strong>{formatVND(selectedOrder.totalPrice * 0.9)}</strong> (sau trừ 10% phí sàn) sẽ được giải ngân trực tiếp vào ví Shop, đồng thời người mua có thể đánh giá sản phẩm.
                  </p>
                )}
              </div>

              {/* BUYER & SHIPPING ADDRESS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-gray-800 block text-xs">Thông Tin Người Nhận</span>
                  <p className="font-semibold text-gray-900">{selectedOrder.user?.name || "Khách mua"}</p>
                  <p className="text-gray-600">SĐT: {selectedOrder.shippingAddress?.phone || selectedOrder.user?.phoneNumber || "-"}</p>
                  <p className="text-gray-600">
                    Địa chỉ: {[
                      selectedOrder.shippingAddress?.address,
                      selectedOrder.shippingAddress?.address1,
                      selectedOrder.shippingAddress?.city,
                      selectedOrder.shippingAddress?.country,
                    ].filter(Boolean).join(", ")}
                  </p>
                </div>

                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-gray-800 block text-xs">Thông Tin Gian Hàng & Thanh Toán</span>
                  <p className="text-gray-700">
                    Shop: <strong className="text-gray-900">{selectedOrder.cart?.[0]?.shop?.name || "Shop gian hàng"}</strong>
                  </p>
                  <p className="text-gray-700">
                    Hình thức: <strong className="text-gray-900">{selectedOrder.paymentInfo?.type || "Thanh toán khi nhận hàng (COD)"}</strong>
                  </p>
                  <p className="text-gray-700">
                    Trạng thái TT: <span className="font-bold text-green-600">{selectedOrder.paymentInfo?.status || "Pending"}</span>
                  </p>
                </div>
              </div>

              {/* PRODUCTS LIST */}
              <div className="space-y-2">
                <span className="font-bold text-gray-800 block text-xs">Danh Sách Sản Phẩm Đặt Mua</span>
                <div className="border border-gray-200 rounded-xl divide-y divide-gray-100 overflow-hidden bg-white">
                  {selectedOrder.cart?.map((item, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={getMediaUrl(item.images?.[0])}
                          alt=""
                          className="w-12 h-12 object-contain rounded border border-gray-200 p-0.5 shrink-0 bg-white"
                          onError={(e) => {
                            e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 line-clamp-1">{item.name}</p>
                          <p className="text-gray-500 text-[11px] mt-0.5">
                            Số lượng: <strong>{item.qty}</strong> • Đơn giá: {formatVND(getOrderItemPrice(item))}
                          </p>
                        </div>
                      </div>
                      <div className="font-bold text-[#ee4d2d] text-right shrink-0">
                        {formatVND(getOrderItemPrice(item) * (item.qty || 1))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* FINANCIAL BREAKDOWN */}
              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5 font-medium">
                <div className="flex justify-between text-gray-700">
                  <span>Tổng tiền đơn hàng:</span>
                  <span className="font-bold text-gray-900">{formatVND(selectedOrder.totalPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-500 text-[11px]">
                  <span>Phí dịch vụ sàn (10%):</span>
                  <span>- {formatVND(selectedOrder.totalPrice * 0.1)}</span>
                </div>
                <div className="flex justify-between text-green-700 font-bold border-t border-gray-200 pt-1.5 text-xs">
                  <span>Tiền cộng vào ví Shop (90%):</span>
                  <span>+ {formatVND(selectedOrder.totalPrice * 0.9)}</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-end gap-2 bg-gray-50 rounded-b-2xl">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors cursor-pointer text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardOrders;
