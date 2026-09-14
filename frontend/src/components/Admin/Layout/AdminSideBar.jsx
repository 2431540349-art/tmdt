import React from "react";
import { FiShoppingBag } from "../../../Assests/phosphorIcons";
import { GrWorkshop } from "../../../Assests/phosphorIcons";
import { RxDashboard } from "../../../Assests/phosphorIcons";
import { CiMoneyBill } from "../../../Assests/phosphorIcons";
import { Link } from "react-router-dom";
import { HiOutlineUserGroup } from "../../../Assests/phosphorIcons";
import { BsHandbag } from "../../../Assests/phosphorIcons";
import { MdOutlineLocalOffer } from "../../../Assests/phosphorIcons";
import { AiOutlineSetting, TfiGallery, AiOutlineAppstore } from "../../../Assests/phosphorIcons";

const AdminSideBar = ({ active }) => {
  const menuItems = [
    {
      id: 1,
      name: "Bảng điều khiển",
      path: "/admin/dashboard",
      icon: RxDashboard,
    },
    {
      id: 2,
      name: "Đơn hàng",
      path: "/admin-orders",
      icon: FiShoppingBag,
    },
    {
      id: 3,
      name: "Người bán",
      path: "/admin-sellers",
      icon: GrWorkshop,
    },
    {
      id: 4,
      name: "Người dùng",
      path: "/admin-users",
      icon: HiOutlineUserGroup,
    },
    {
      id: 5,
      name: "Sản phẩm",
      path: "/admin-products",
      icon: BsHandbag,
    },
    {
      id: 6,
      name: "Sự kiện",
      path: "/admin-events",
      icon: MdOutlineLocalOffer,
    },
    {
      id: 7,
      name: "Yêu cầu rút tiền",
      path: "/admin-withdraw-request",
      icon: CiMoneyBill,
    },
    {
      id: 10,
      name: "Danh mục sản phẩm",
      path: "/admin-categories",
      icon: AiOutlineAppstore,
    },
    {
      id: 9,
      name: "Quản lý Banners",
      path: "/admin-banners",
      icon: TfiGallery,
    },
    {
      id: 8,
      name: "Cài đặt Profile",
      path: "/profile",
      icon: AiOutlineSetting,
    },
  ];

  return (
    <div className="w-full h-[calc(100vh-70px)] bg-white border-r border-gray-200 overflow-y-auto sticky top-[70px] left-0 z-10 py-3 select-none">
      <div className="px-4 pb-3 mb-2 border-b border-gray-100 hidden 800px:block">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
          Shopee Portal Admin
        </span>
      </div>

      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;

        return (
          <div key={item.id} className="w-full px-2 py-0.5">
            <Link
              to={item.path}
              className={`w-full flex items-center px-3 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-orange-50 text-[#ee4d2d] font-bold shadow-2xs border-l-4 border-l-[#ee4d2d]"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
              }`}
            >
              <Icon
                size={20}
                color={isActive ? "#ee4d2d" : "#666"}
                className="transition-colors shrink-0"
              />
              <h5
                className={`hidden 800px:block pl-3 text-[14px] leading-none ${
                  isActive ? "text-[#ee4d2d]" : "text-gray-700"
                }`}
              >
                {item.name}
              </h5>
            </Link>
          </div>
        );
      })}
    </div>
  );
};

export default AdminSideBar;

