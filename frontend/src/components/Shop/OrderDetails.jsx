import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { backend_url, getErrorMessage, server } from "../../server";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { useDispatch, useSelector } from "react-redux";
import {
  getOrderItemOriginalPrice,
  getOrderItemPrice,
} from "../../utils/orderPrice";
import {
  FiArrowLeft,
  FiBox,
  FiTruck,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiUserCheck,
  FiCreditCard,
  FiRefreshCw,
} from "../../Assests/phosphorIcons";

const OrderDetails = () => {
  const { orders } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();

  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllOrdersOfShop(seller._id));
    }
  }, [dispatch, seller]);

  const data = orders && orders.find((item) => item._id === id);

  const orderUpdateHandler = async (e) => {
    e.preventDefault();
    if (!status) {
      toast.error("Vui lòng chọn trạng thái mới!");
      return;
    }

    try {
      await axios.put(
        `${server}/order/update-order-status/${id}`,
        { status },
        { withCredentials: true }
      );
      toast.success("Cập nhật trạng thái đơn hàng thành công!");
      dispatch(getAllOrdersOfShop(seller._id));
    } catch (error) {
      toast.error(getErrorMessage(error) || "Cập nhật thất bại!");
    }
  };

  const refundOrderUpdateHandler = async (e) => {
    e.preventDefault();
    if (!status) {
      toast.error("Vui lòng chọn trạng thái hoàn tiền!");
      return;
    }

    try {
      await axios.put(
        `${server}/order/order-refund-success/${id}`,
        { status },
        { withCredentials: true }
      );
      toast.success("Cập nhật hoàn tiền thành công!");
      dispatch(getAllOrdersOfShop(seller._id));
    } catch (error) {
      toast.error(getErrorMessage(error) || "Cập nhật hoàn tiền thất bại!");
    }
  };

  const getProductImg = (img) => {
    if (!img) return "https://via.placeholder.com/150";
    if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) return img;
    return `${backend_url}${img}`;
  };

  const getStatusBadge = (orderStatus) => {
    switch (orderStatus) {
      case "Delivered":
        return <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs font-bold px-3 py-1 rounded-full">Đã giao hàng</span>;
      case "Processing":
        return <span className="bg-orange-50 text-[#ee4d2d] border border-orange-200 text-xs font-bold px-3 py-1 rounded-full">Đang xử lý</span>;
      case "Transferred to delivery partner":
        return <span className="bg-blue-50 text-blue-600 border border-blue-200 text-xs font-bold px-3 py-1 rounded-full">Đã bàn giao vận chuyển</span>;
      case "Shipping":
      case "On the way":
        return <span className="bg-purple-50 text-purple-600 border border-purple-200 text-xs font-bold px-3 py-1 rounded-full">Đang giao hàng</span>;
      case "Processing refund":
        return <span className="bg-red-50 text-red-600 border border-red-200 text-xs font-bold px-3 py-1 rounded-full">Yêu cầu hoàn tiền</span>;
      case "Refund Success":
        return <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-bold px-3 py-1 rounded-full">Đã hoàn tiền</span>;
      default:
        return <span className="bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1 rounded-full">{orderStatus || "Đơn hàng"}</span>;
    }
  };

  return (
    <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-60px)] font-sans pb-16">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard-orders"
            className="p-2 bg-white rounded-full text-gray-600 hover:text-gray-900 border border-gray-200 shadow-2xs transition-colors"
            title="Trở về danh sách đơn hàng"
          >
            <FiArrowLeft size={18} />
          </Link>
          <div>
            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              Chi Tiết Đơn Hàng <span className="text-base text-gray-400 font-mono">#{data?._id}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Ngày đặt: <span className="font-semibold text-gray-700">{data?.createdAt?.slice(0, 10)}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge(data?.status)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Products & Shipping Address */}
        <div className="lg:col-span-2 space-y-6">
          {/* Products List Card */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
            <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
              <FiBox className="text-[#ee4d2d]" size={20} />
              Sản Phẩm Trong Đơn Hàng ({data?.cart ? data.cart.length : 0})
            </h4>

            <div className="divide-y divide-gray-100">
              {data &&
                data?.cart.map((item, index) => (
                  <div key={index} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-4">
                    <img
                      src={getProductImg(item?.images && item.images[0])}
                      alt={item.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border border-gray-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h5 className="font-bold text-sm text-gray-800 line-clamp-2 leading-tight">
                        {item.name}
                      </h5>
                      <p className="text-xs text-gray-500 mt-1">
                        {Object.keys(item.selectedAttributes || {}).length > 0
                          ? Object.entries(item.selectedAttributes)
                              .map(([name, value]) => `${name}: ${value}`)
                              .join(" • ")
                          : "Phân loại: Mặc định"}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">Số lượng: <strong>x{item.qty}</strong></p>
                    </div>
                    <div className="text-right shrink-0">
                      {getOrderItemOriginalPrice(item) > getOrderItemPrice(item) && (
                        <span className="text-xs text-gray-400 block line-through">
                          {getOrderItemOriginalPrice(item).toLocaleString("vi-VN")} ₫
                        </span>
                      )}
                      <span className="text-sm font-extrabold text-[#ee4d2d]">
                        {getOrderItemPrice(item).toLocaleString("vi-VN")} ₫
                      </span>
                    </div>
                  </div>
                ))}
            </div>

            {/* Financial Summary */}
            <div className="border-t border-gray-100 pt-4 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Tổng tiền hàng:</span>
                <span className="font-semibold text-gray-800">
                  {Number(data?.subTotalPrice || data?.totalPrice || 0).toLocaleString("vi-VN")} ₫
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Phí vận chuyển:</span>
                <span className="font-semibold text-gray-800">
                  {Number(data?.shipping || 0).toLocaleString("vi-VN")} ₫
                </span>
              </div>
              {data?.discountPrice > 0 && (
                <div className="flex justify-between text-[#ee4d2d]">
                  <span>Voucher giảm giá:</span>
                  <span className="font-semibold">
                    -{Number(data.discountPrice).toLocaleString("vi-VN")} ₫
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-extrabold text-gray-900">
                <span>Thành tiền:</span>
                <span className="text-xl text-[#ee4d2d]">
                  {Number(data?.totalPrice || 0).toLocaleString("vi-VN")} ₫
                </span>
              </div>
            </div>
          </div>

          {/* Recipient & Shipping Address Card */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-3">
            <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
              <FiMapPin className="text-[#ee4d2d]" size={20} />
              Thông Tin Giao Hàng & Khách Hàng
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-gray-700">
              <div className="space-y-1">
                <p className="text-xs text-gray-400 uppercase font-semibold">Người nhận hàng</p>
                <h5 className="font-bold text-gray-800 text-base">
                  {data?.shippingAddress?.name || data?.user?.name || "Khách hàng"}
                </h5>
                <p className="font-mono text-gray-600">
                  SĐT: {data?.shippingAddress?.phoneNumber || data?.user?.phoneNumber || "Chưa nhập"}
                </p>
                <p className="text-gray-600 leading-relaxed mt-1">
                  Địa chỉ: <strong>{data?.shippingAddress?.address || [data?.shippingAddress?.address1, data?.shippingAddress?.address2, data?.shippingAddress?.city, data?.shippingAddress?.country].filter(Boolean).join(", ")}</strong>
                </p>
                <p className="text-gray-500">
                </p>
              </div>

              <div className="space-y-1 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-400 uppercase font-semibold">Hình thức thanh toán</p>
                <h5 className="font-bold text-gray-800">
                  {data?.paymentInfo?.type || "Thanh toán khi nhận hàng (COD)"}
                </h5>
                <p className="text-xs text-gray-500 mt-1">
                  Trạng thái:{" "}
                  <strong className={data?.paymentInfo?.status === "Succeeded" ? "text-emerald-600" : "text-orange-600"}>
                    {data?.paymentInfo?.status === "Succeeded" ? "Đã thanh toán" : "Chưa thanh toán (COD)"}
                  </strong>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Status Management Panel for Seller */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
            <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
              <FiRefreshCw className="text-[#ee4d2d]" size={20} />
              Cập Nhật Trạng Thái Đơn Hàng
            </h4>

            {data?.status !== "Processing refund" && data?.status !== "Refund Success" && (
              <form onSubmit={orderUpdateHandler} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Chọn trạng thái tiến độ mới:
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d] bg-white font-medium"
                  >
                    <option value="">-- Chọn trạng thái --</option>
                    {["Processing", "Transferred to delivery partner", "Shipping", "Received", "On the way", "Delivered"].map((opt) => (
                      <option key={opt} value={opt}>
                        {opt === "Processing"
                          ? "1. Đang xử lý chuẩn bị hàng"
                          : opt === "Transferred to delivery partner"
                          ? "2. Đã chuyển cho đối tác giao hàng"
                          : opt === "Shipping"
                          ? "3. Đang giao hàng"
                          : opt === "Received"
                          ? "4. Đã đến bưu cục nhận"
                          : opt === "On the way"
                          ? "5. Shipper đang trên đường giao"
                          : "6. Đã giao thành công"}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold rounded-lg text-sm transition-colors shadow-sm cursor-pointer"
                >
                  Lưu Trạng Thái Đơn Hàng
                </button>
              </form>
            )}

            {(data?.status === "Processing refund" || data?.status === "Refund Success") && (
              <form onSubmit={refundOrderUpdateHandler} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Xử lý hoàn tiền / trả hàng:
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d] bg-white font-medium"
                  >
                    <option value="">-- Chọn trạng thái hoàn tiền --</option>
                    <option value="Processing refund">1. Đang xử lý hoàn tiền</option>
                    <option value="Refund Success">2. Chấp nhận & Đã hoàn tiền thành công</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-sm transition-colors shadow-sm cursor-pointer"
                >
                  Xác Nhận Hoàn Tiền
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
