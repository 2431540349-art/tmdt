import React from "react";
import { MdOutlineLocalOffer, FiShoppingBag, CiMoneyBill, GrWorkshop } from "../../Assests/phosphorIcons";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { backend_url } from "../../server";

const AdminHeader = () => {
  const { user } = useSelector((state) => state.user);

  return (
    <div className="w-full h-[70px] bg-white border-b border-gray-200 sticky top-0 left-0 z-30 flex items-center justify-between px-6 shadow-sm">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-[#ee4d2d] text-white p-1.5 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-[#d73211] transition-colors">
            <FiShoppingBag className="text-white" size={22} />
          </div>
          <span className="text-[#ee4d2d] font-bold text-2xl tracking-tight">Shopee</span>
        </Link>
        <span className="text-gray-300 text-xl font-light">|</span>
        <span className="text-gray-700 font-semibold text-base tracking-wide">Kênh Quản Trị</span>
      </div>

      {/* Action Icons & User Info */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Link 
            to="/admin-withdraw-request" 
            className="p-2 rounded-full hover:bg-gray-100 text-gray-600 hover:text-[#ee4d2d] transition-colors relative"
            title="Yêu cầu rút tiền"
          >
            <CiMoneyBill size={24} />
          </Link>
          <Link 
            to="/admin-events" 
            className="p-2 rounded-full hover:bg-gray-100 text-gray-600 hover:text-[#ee4d2d] transition-colors relative"
            title="Quản lý sự kiện"
          >
            <MdOutlineLocalOffer size={24} />
          </Link>
          <Link 
            to="/admin-sellers" 
            className="p-2 rounded-full hover:bg-gray-100 text-gray-600 hover:text-[#ee4d2d] transition-colors relative"
            title="Quản lý người bán"
          >
            <GrWorkshop size={22} />
          </Link>
        </div>

        <div className="h-6 w-[1px] bg-gray-200"></div>

        {/* Admin Profile */}
        <div className="flex items-center gap-3">
          <img
            src={`${backend_url}${user?.avatar}`}
            alt={user?.name || "Admin"}
            className="w-[42px] h-[42px] rounded-full object-cover border-2 border-[#ee4d2d]/30"
          />
          <div className="hidden 800px:block">
            <h4 className="text-sm font-semibold text-gray-800 leading-tight">
              {user?.name || "Shopee Admin"}
            </h4>
            <span className="inline-block bg-[#ee4d2d]/10 text-[#ee4d2d] text-[11px] font-medium px-2 py-0.5 rounded-full mt-0.5">
              Quản Trị Viên
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHeader;

