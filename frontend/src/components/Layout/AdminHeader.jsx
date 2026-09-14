import React from "react";
import { MdOutlineLocalOffer, FiShoppingBag, CiMoneyBill, GrWorkshop, AiOutlineShop } from "../../Assests/phosphorIcons";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { backend_url } from "../../server";

const getAvatarUrl = (avatar) => {
  if (!avatar) return "https://via.placeholder.com/150";
  if (typeof avatar === "string") {
    if (avatar.startsWith("http://") || avatar.startsWith("https://") || avatar.startsWith("data:")) {
      return avatar;
    }
    return `${backend_url}${avatar}`;
  }
  return "https://via.placeholder.com/150";
};

const AdminHeader = () => {
  const { user } = useSelector((state) => state.user);

  return (
    <div className="w-full h-[70px] bg-gradient-to-r from-[#ee4d2d] via-[#f05333] to-[#ff5722] text-white sticky top-0 left-0 z-30 flex items-center justify-between px-6 shadow-md border-b border-orange-600">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-white/20 text-white p-2 rounded-xl flex items-center justify-center backdrop-blur-xs group-hover:bg-white/30 transition-colors shadow-xs">
            <FiShoppingBag className="text-white" size={22} />
          </div>
          <span className="text-white font-extrabold text-2xl tracking-wider drop-shadow-xs">Shopee</span>
        </Link>
        <span className="text-white/40 text-xl font-light">|</span>
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-sm sm:text-base tracking-wide">Kênh Quản Trị System</span>
          <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/30 hidden sm:inline-block">
            ADMIN PORTAL
          </span>
        </div>
      </div>

      {/* Action Icons & Admin Profile */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Quick Nav Shortcut Buttons */}
        <div className="flex items-center gap-1.5">
          <Link 
            to="/" 
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative"
            title="Xem Trang Chủ Sàn"
          >
            <AiOutlineShop size={20} />
          </Link>

          <Link 
            to="/admin-withdraw-request" 
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative"
            title="Yêu cầu rút tiền"
          >
            <CiMoneyBill size={20} />
          </Link>

          <Link 
            to="/admin-events" 
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative"
            title="Quản lý sự kiện"
          >
            <MdOutlineLocalOffer size={20} />
          </Link>

          <Link 
            to="/admin-sellers" 
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative"
            title="Quản lý người bán"
          >
            <GrWorkshop size={18} />
          </Link>
        </div>

        <div className="h-6 w-[1px] bg-white/30"></div>

        {/* Admin Profile */}
        <div className="flex items-center gap-3">
          <img
            src={getAvatarUrl(user?.avatar)}
            alt={user?.name || "Admin"}
            className="w-[40px] h-[40px] rounded-full object-cover border-2 border-white/80 shadow-xs"
          />
          <div className="hidden 800px:block text-left">
            <h4 className="text-sm font-bold text-white leading-tight">
              {user?.name || "Shopee Admin"}
            </h4>
            <span className="inline-block bg-white text-[#ee4d2d] text-[10px] font-extrabold px-2 py-0.5 rounded-full mt-0.5 shadow-xs">
              Quản Trị Viên Sàn
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHeader;

