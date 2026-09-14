import React, { useEffect } from "react";
import { AiOutlineMoneyCollect, AiOutlineShop, AiOutlineSetting, AiOutlinePlusCircle } from "../../Assests/phosphorIcons";
import { MdBorderClear, MdOutlineLocalOffer } from "../../Assests/phosphorIcons";
import { FiShoppingBag, BsHandbag, FiPackage, FiRefreshCw } from "../../Assests/phosphorIcons";
import { Link } from "react-router-dom";
import { DataGrid } from "@material-ui/data-grid";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfAdmin } from "../../redux/actions/order";
import Loader from "../Layout/Loader";
import { getAllSellers } from "../../redux/actions/sellers";

const AdminDashboardMain = () => {
  const dispatch = useDispatch();

  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order
  );
  const { sellers } = useSelector((state) => state.seller);

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
    dispatch(getAllSellers());
  }, [dispatch]);

  const adminEarning =
    adminOrders &&
    adminOrders.reduce((acc, item) => acc + item.totalPrice * 0.1, 0);

  const columns = [
    { field: "id", headerName: "Mã đơn hàng", minWidth: 160, flex: 0.8 },
    {
      field: "status",
      headerName: "Trạng thái",
      minWidth: 140,
      flex: 0.7,
      renderCell: (params) => {
        const status = params.row.status;
        let badgeStyle = "bg-gray-100 text-gray-700 border-gray-200";
        let statusText = status;

        if (status === "Delivered") {
          badgeStyle = "bg-emerald-50 text-emerald-600 border-emerald-200";
          statusText = "Đã giao hàng";
        } else if (status === "Processing") {
          badgeStyle = "bg-blue-50 text-blue-600 border-blue-200";
          statusText = "Đang xử lý";
        } else if (status === "Transferred to delivery partner") {
          badgeStyle = "bg-orange-50 text-[#ee4d2d] border-orange-200";
          statusText = "Đang vận chuyển";
        } else if (status === "Refund Success") {
          badgeStyle = "bg-purple-50 text-purple-600 border-purple-200";
          statusText = "Hoàn tiền thành công";
        }

        return (
          <span className={`px-3 py-1 text-xs font-bold rounded-full border ${badgeStyle}`}>
            {statusText}
          </span>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: "Số lượng",
      type: "number",
      minWidth: 100,
      flex: 0.6,
    },
    {
      field: "total",
      headerName: "Tổng giá trị",
      type: "number",
      minWidth: 150,
      flex: 0.8,
    },
    {
      field: "createdAt",
      headerName: "Ngày đặt hàng",
      minWidth: 130,
      flex: 0.7,
    },
  ];

  const row = [];
  adminOrders &&
    adminOrders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item?.cart?.reduce((acc, item) => acc + item.qty, 0),
        total: (item?.totalPrice ? Number(item?.totalPrice).toLocaleString("vi-VN") : 0) + " ₫",
        status: item?.status,
        createdAt: item?.createdAt ? item.createdAt.slice(0, 10) : "",
      });
    });

  return (
    <>
      {adminOrderLoading ? (
        <Loader />
      ) : (
        <div className="w-full p-6 bg-[#f6f6f6] min-h-[calc(100vh-70px)] space-y-6">
          
          {/* Header Banner Section: Shopee Brand Red Accent */}
          <div className="bg-gradient-to-r from-[#ee4d2d] via-[#f05333] to-[#ff5722] text-white p-5 sm:p-6 rounded-2xl shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-xs text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/30">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                SHOPEE PORTAL ADMIN CENTER
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                Bảng Điều Khiển Quản Trị Hệ Thống
              </h2>
              <p className="text-xs sm:text-sm text-white/90 max-w-xl font-normal leading-relaxed">
                Theo dõi hiệu suất doanh thu sàn, quản lý hệ thống đối tác người bán và điều phối đơn hàng toàn quốc.
              </p>
            </div>

            <div className="flex items-center gap-3 relative z-10 shrink-0">
              <Link
                to="/admin-banners"
                className="px-4 py-2 bg-white text-[#ee4d2d] hover:bg-orange-50 font-semibold text-xs sm:text-sm rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Quản Lý Banner</span>
              </Link>
              <Link
                to="/admin-events"
                className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold text-xs sm:text-sm rounded-xl border border-white/30 backdrop-blur-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <AiOutlinePlusCircle size={16} />
                <span>Tạo Sự Kiện Mới</span>
              </Link>
            </div>

            {/* Background Glow Overlay */}
            <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
          </div>

          {/* Section 1: Thống Kê Tổng Quan */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-5 bg-[#ee4d2d] rounded-full"></span>
              <h3 className="text-base font-semibold text-gray-800 uppercase tracking-wide">
                Chỉ Số Hoạt Động & Doanh Thu Sàn
              </h3>
            </div>

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 1000px:grid-cols-3 gap-5">
              {/* Card 1: Doanh Thu Sàn */}
              <div className="bg-white shadow-xs border border-gray-200/80 rounded-2xl p-5 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-[#ee4d2d]">
                    <AiOutlineMoneyCollect size={26} />
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    +10% Hoa Hồng Sàn
                  </span>
                </div>
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Tổng Doanh Thu Sàn
                  </h4>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#ee4d2d] mt-1">
                    {adminEarning ? Number(adminEarning).toLocaleString("vi-VN") : 0} ₫
                  </h3>
                </div>
              </div>

              {/* Card 2: Tổng Số Người Bán */}
              <div className="bg-white shadow-xs border border-gray-200/80 rounded-2xl p-5 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <AiOutlineShop size={26} />
                  </div>
                  <Link
                    to="/admin-sellers"
                    className="text-xs font-semibold text-[#ee4d2d] hover:underline"
                  >
                    Quản lý -&gt;
                  </Link>
                </div>
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Tổng Số Đối Tác Người Bán
                  </h4>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1">
                    {sellers ? sellers.length : 0} <span className="text-xs font-normal text-gray-500">Shop Hoạt Động</span>
                  </h3>
                </div>
              </div>

              {/* Card 3: Tổng Số Đơn Hàng */}
              <div className="bg-white shadow-xs border border-gray-200/80 rounded-2xl p-5 hover:shadow-md transition-all sm:col-span-2 1000px:col-span-1">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                    <FiShoppingBag size={26} />
                  </div>
                  <Link
                    to="/admin-orders"
                    className="text-xs font-semibold text-[#ee4d2d] hover:underline"
                  >
                    Chi tiết -&gt;
                  </Link>
                </div>
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Tổng Số Đơn Hàng Đã Đặt
                  </h4>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1">
                    {adminOrders ? adminOrders.length : 0} <span className="text-xs font-normal text-gray-500">Đơn hàng</span>
                  </h3>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Lối Tắt Tác Vụ Nhanh (Shopee Quick Actions Grid) */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-5 bg-[#ee4d2d] rounded-full"></span>
              <h3 className="text-base font-bold text-gray-800 uppercase tracking-wide">
                Lối Tắt Tác Vụ Quản Trị
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Link
                to="/admin-sellers"
                className="bg-white p-4 rounded-xl border border-gray-200/80 hover:border-[#ee4d2d] hover:shadow-sm transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#ee4d2d] flex items-center justify-center group-hover:bg-[#ee4d2d] group-hover:text-white transition-colors">
                  <AiOutlineShop size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 group-hover:text-[#ee4d2d]">Quản Lý Người Bán</h4>
                  <p className="text-[10px] text-gray-400">Duyệt shop & gian hàng</p>
                </div>
              </Link>

              <Link
                to="/admin-withdraw-request"
                className="bg-white p-4 rounded-xl border border-gray-200/80 hover:border-[#ee4d2d] hover:shadow-sm transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-green-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <AiOutlineMoneyCollect size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 group-hover:text-[#ee4d2d]">Yêu Cầu Rút Tiền</h4>
                  <p className="text-[10px] text-gray-400">Duyệt lệnh rút tiền shop</p>
                </div>
              </Link>

              <Link
                to="/admin-banners"
                className="bg-white p-4 rounded-xl border border-gray-200/80 hover:border-[#ee4d2d] hover:shadow-sm transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <MdBorderClear size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 group-hover:text-[#ee4d2d]">Quản Lý Banners</h4>
                  <p className="text-[10px] text-gray-400">Đổi banner quảng cáo trang chủ</p>
                </div>
              </Link>

              <Link
                to="/admin-events"
                className="bg-white p-4 rounded-xl border border-gray-200/80 hover:border-[#ee4d2d] hover:shadow-sm transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <MdOutlineLocalOffer size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 group-hover:text-[#ee4d2d]">Sự Kiện Khuyến Mãi</h4>
                  <p className="text-[10px] text-gray-400">Quản lý chương trình giảm giá</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Section 3: Danh Sách Đơn Hàng Mới Nhất */}
          <div className="bg-white rounded-2xl shadow-xs border border-gray-200/80 p-5">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-[#ee4d2d] rounded-full"></span>
                  <span>Đơn Hàng Gần Đây Trên Sàn</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Danh sách đơn hàng vừa phát sinh từ người mua trên Shopee
                </p>
              </div>
              <Link
                to="/admin-orders"
                className="text-xs font-bold text-[#ee4d2d] hover:underline bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-200"
              >
                Xem tất cả đơn hàng
              </Link>
            </div>
            <div className="w-full min-h-[40vh]">
              <DataGrid
                rows={row}
                columns={columns}
                pageSize={8}
                disableSelectionOnClick
                autoHeight
              />
            </div>
          </div>

        </div>
      )}
    </>
  );
};

export default AdminDashboardMain;

