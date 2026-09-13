import React from "react";
import { AiOutlineFolderAdd, AiOutlineGift } from "../../../Assests/phosphorIcons";
import { FiPackage, FiShoppingBag } from "../../../Assests/phosphorIcons";
import { MdOutlineLocalOffer } from "../../../Assests/phosphorIcons";
import { RxDashboard } from "../../../Assests/phosphorIcons";
import { VscNewFile } from "../../../Assests/phosphorIcons";
import { CiMoneyBill, CiSettings } from "../../../Assests/phosphorIcons";
import { Link } from "react-router-dom";
import { BiMessageSquareDetail } from "../../../Assests/phosphorIcons";
import { HiOutlineReceiptRefund } from "../../../Assests/phosphorIcons";

const DashboardSideBar = ({ active }) => {
    return (
        <div className="w-full min-h-[calc(100vh-60px)] bg-white shadow-sm border-r border-gray-200 overflow-y-scroll sticky top-[60px] left-0 z-10 py-4">
            
            <div className="px-4 mb-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Quản lý tổng quan</h3>
                <Link to="/dashboard" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 1 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <RxDashboard size={20} color={`${active === 1 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 1 ? "text-shopee-orange" : "text-gray-700"}`}>Bảng điều khiển</h5>
                </Link>
            </div>

            <div className="px-4 mb-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-4">Quản lý Đơn hàng</h3>
                <Link to="/dashboard-orders" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 2 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <FiShoppingBag size={20} color={`${active === 2 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 2 ? "text-shopee-orange" : "text-gray-700"}`}>Tất cả đơn hàng</h5>
                </Link>
                <Link to="/dashboard-refunds" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 10 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <HiOutlineReceiptRefund size={20} color={`${active === 10 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 10 ? "text-shopee-orange" : "text-gray-700"}`}>Đơn trả hàng/Hoàn tiền</h5>
                </Link>
            </div>

            <div className="px-4 mb-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-4">Quản lý Sản phẩm</h3>
                <Link to="/dashboard-products" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 3 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <FiPackage size={20} color={`${active === 3 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 3 ? "text-shopee-orange" : "text-gray-700"}`}>Tất cả sản phẩm</h5>
                </Link>
                <Link to="/dashboard-create-product" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 4 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <AiOutlineFolderAdd size={20} color={`${active === 4 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 4 ? "text-shopee-orange" : "text-gray-700"}`}>Thêm sản phẩm mới</h5>
                </Link>
                <Link to="/dashboard-categories" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 12 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <VscNewFile size={20} color={`${active === 12 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 12 ? "text-shopee-orange" : "text-gray-700"}`}>Quản lý danh mục</h5>
                </Link>
            </div>

            <div className="px-4 mb-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-4">Kênh Marketing</h3>
                <Link to="/dashboard-events" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 5 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <MdOutlineLocalOffer size={20} color={`${active === 5 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 5 ? "text-shopee-orange" : "text-gray-700"}`}>Chương trình của tôi</h5>
                </Link>
                <Link to="/dashboard-create-event" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 6 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <VscNewFile size={20} color={`${active === 6 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 6 ? "text-shopee-orange" : "text-gray-700"}`}>Tạo chương trình mới</h5>
                </Link>
                <Link to="/dashboard-coupouns" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 9 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <AiOutlineGift size={20} color={`${active === 9 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 9 ? "text-shopee-orange" : "text-gray-700"}`}>Mã giảm giá của tôi</h5>
                </Link>
            </div>

            <div className="px-4 mb-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-4">Chăm sóc khách hàng</h3>
                <Link to="/dashboard-messages" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 8 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <BiMessageSquareDetail size={20} color={`${active === 8 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 8 ? "text-shopee-orange" : "text-gray-700"}`}>Quản lý Chat</h5>
                </Link>
            </div>

            <div className="px-4 mb-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-4">Tài chính</h3>
                <Link to="/dashboard-withdraw-money" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 7 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <CiMoneyBill size={20} color={`${active === 7 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 7 ? "text-shopee-orange" : "text-gray-700"}`}>Số dư tài khoản</h5>
                </Link>
            </div>

            <div className="px-4 mb-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-4">Quản lý Shop</h3>
                <Link to="/settings" className={`w-full flex items-center px-2 py-2 rounded-sm transition-colors ${active === 11 ? "bg-orange-50" : "hover:bg-gray-50"}`}>
                    <CiSettings size={20} color={`${active === 11 ? "#ee4d2d" : "#666"}`} />
                    <h5 className={`hidden 800px:block pl-3 text-[14px] font-[500] ${active === 11 ? "text-shopee-orange" : "text-gray-700"}`}>Thiết lập Shop</h5>
                </Link>
            </div>

        </div>
    );
};

export default DashboardSideBar;