import React from "react";
import {
  AiOutlineDashboard,
  AiOutlineFolderAdd,
  AiOutlineGift,
  AiOutlineAppstore,
  AiOutlineThunderbolt,
  AiOutlineSetting,
  AiOutlineMoneyCollect,
  AiOutlinePlusCircle,
} from "../../../Assests/phosphorIcons";
import { FiPackage, FiShoppingBag, FiTruck } from "../../../Assests/phosphorIcons";
import { MdOutlineLocalOffer } from "../../../Assests/phosphorIcons";
import { Link } from "react-router-dom";
import { BiMessageSquareDetail } from "../../../Assests/phosphorIcons";
import { HiOutlineReceiptRefund, HiOutlineShoppingBag } from "../../../Assests/phosphorIcons";
import { IoIosArrowForward } from "../../../Assests/phosphorIcons";

const DashboardSideBar = ({ active }) => {
    const menuGroups = [
        {
            title: "QUẢN LÝ TỔNG QUAN",
            items: [
                {
                    id: 1,
                    name: "Bảng Điều Khiển",
                    path: "/dashboard",
                    icon: AiOutlineDashboard,
                },
            ],
        },
        {
            title: "QUẢN LÝ ĐƠN HÀNG",
            items: [
                {
                    id: 2,
                    name: "Tất Cả Đơn Hàng",
                    path: "/dashboard-orders",
                    icon: HiOutlineShoppingBag,
                },
                {
                    id: 10,
                    name: "Trả Hàng & Hoàn Tiền",
                    path: "/dashboard-refunds",
                    icon: HiOutlineReceiptRefund,
                },
            ],
        },
        {
            title: "QUẢN LÝ SẢN PHẨM",
            items: [
                {
                    id: 3,
                    name: "Tất Cả Sản Phẩm",
                    path: "/dashboard-products",
                    icon: FiPackage,
                },
                {
                    id: 4,
                    name: "Thêm Sản Phẩm Mới",
                    path: "/dashboard-create-product",
                    icon: AiOutlinePlusCircle,
                },
                {
                    id: 12,
                    name: "Quản Lý Danh Mục",
                    path: "/dashboard-categories",
                    icon: AiOutlineAppstore,
                },
            ],
        },
        {
            title: "KÊNH MARKETING",
            items: [
                {
                    id: 5,
                    name: "Chương Trình Của Tôi",
                    path: "/dashboard-events",
                    icon: MdOutlineLocalOffer,
                },
                {
                    id: 6,
                    name: "Tạo Chương Trình Mới",
                    path: "/dashboard-create-event",
                    icon: AiOutlineThunderbolt,
                },
                {
                    id: 9,
                    name: "Mã Giảm Giá Của Tôi",
                    path: "/dashboard-coupouns",
                    icon: AiOutlineGift,
                },
            ],
        },
        {
            title: "TÀI CHÍNH & CHAT",
            items: [
                {
                    id: 8,
                    name: "Quản Lý Chat",
                    path: "/dashboard-messages",
                    icon: BiMessageSquareDetail,
                },
                {
                    id: 7,
                    name: "Số Dư Tài Khoản",
                    path: "/dashboard-withdraw-money",
                    icon: AiOutlineMoneyCollect,
                },
            ],
        },
        {
            title: "CÀI ĐẶT GIAN HÀNG",
            items: [
                {
                    id: 11,
                    name: "Thiết Lập Shop",
                    path: "/settings",
                    icon: AiOutlineSetting,
                },
            ],
        },
    ];

    return (
        <div className="w-full min-h-[calc(100vh-65px)] bg-white border-r border-gray-200 overflow-y-auto sticky top-[65px] left-0 z-10 py-3 rounded-none select-none">
            {menuGroups.map((group, gIdx) => (
                <div key={gIdx} className="mb-3">
                    <div className="px-4 pb-1 mb-1 border-t border-gray-100 first:border-t-0 pt-2 first:pt-0">
                        <h3 className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider">
                            {group.title}
                        </h3>
                    </div>
                    {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = active === item.id;
                        return (
                            <Link
                                key={item.id}
                                to={item.path}
                                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-none transition-all duration-150 ${
                                    isActive
                                        ? "bg-orange-50/90 text-[#ee4d2d] border-l-4 border-l-[#ee4d2d] font-bold"
                                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900 font-medium"
                                }`}
                            >
                                <div className="flex items-center">
                                    <Icon
                                        size={19}
                                        color={isActive ? "#ee4d2d" : "#555"}
                                        className="shrink-0 transition-colors"
                                    />
                                    <h5
                                        className={`hidden 800px:block pl-3 text-[13.5px] leading-none ${
                                            isActive ? "text-[#ee4d2d]" : "text-gray-700"
                                        }`}
                                    >
                                        {item.name}
                                    </h5>
                                </div>
                                {isActive && (
                                    <IoIosArrowForward size={12} className="hidden 800px:block text-[#ee4d2d]" />
                                )}
                            </Link>
                        );
                    })}
                </div>
            ))}
        </div>
    );
};

export default DashboardSideBar;