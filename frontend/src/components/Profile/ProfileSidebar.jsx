import React from "react";
import { AiOutlineLogin, AiOutlineMessage, BsPencil } from "../../Assests/phosphorIcons";
import { RiLockPasswordLine } from "../../Assests/phosphorIcons";
import { HiOutlineReceiptRefund, HiOutlineShoppingBag } from "../../Assests/phosphorIcons";
import { RxPerson } from "../../Assests/phosphorIcons";
import { Link, useNavigate } from "react-router-dom";
import {
  MdOutlineAdminPanelSettings,
  MdOutlineTrackChanges,
} from "../../Assests/phosphorIcons";
import { TbAddressBook } from "../../Assests/phosphorIcons";
import axios from "axios";
import { backend_url, getErrorMessage, server, setAuthToken } from "../../server";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

const ProfileSidebar = ({ active, setActive }) => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.user);

  const logoutHandler = () => {
    axios
      .get(`${server}/user/logout`, { withCredentials: true })
      .then((res) => {
        setAuthToken(null);
        toast.success(res.data.message);
        window.location.reload(true);
        navigate("/login");
      })
      .catch((error) => {
        console.log(getErrorMessage(error));
      });
  };

  const getAvatarUrl = (img) => {
    if (!img) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
    if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) return img;
    return `${backend_url}${img}`;
  };

  return (
    <div className="w-full bg-white shadow-sm rounded-lg p-4 border border-gray-100">
      {/* Shopee User Profile Header Widget */}
      <div className="flex items-center gap-3 pb-4 mb-4 border-b border-gray-100">
        <img
          src={getAvatarUrl(user?.avatar)}
          alt={user?.name || "User"}
          className="w-12 h-12 rounded-full object-cover border border-gray-200 shrink-0"
        />
        <div className="overflow-hidden">
          <h5 className="font-bold text-sm text-gray-900 truncate">{user?.name || "Tài khoản của tôi"}</h5>
          <button
            onClick={() => setActive(1)}
            className="text-xs text-gray-500 hover:text-[#ee4d2d] flex items-center gap-1 transition-colors mt-0.5"
          >
            <BsPencil size={11} />
            <span>Sửa hồ sơ</span>
          </button>
        </div>
      </div>

      {/* Sidebar Navigation Menu */}
      <div className="space-y-1">
        <div
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active === 1 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActive(1)}
        >
          <RxPerson size={18} className={active === 1 ? "text-[#ee4d2d]" : "text-gray-500"} />
          <span className="text-xs 800px:text-sm">Hồ sơ cá nhân</span>
        </div>

        <div
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active === 2 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActive(2)}
        >
          <HiOutlineShoppingBag size={18} className={active === 2 ? "text-[#ee4d2d]" : "text-gray-500"} />
          <span className="text-xs 800px:text-sm">Đơn mua</span>
        </div>

        <div
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active === 3 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActive(3)}
        >
          <HiOutlineReceiptRefund size={18} className={active === 3 ? "text-[#ee4d2d]" : "text-gray-500"} />
          <span className="text-xs 800px:text-sm">Hoàn tiền / Trả hàng</span>
        </div>

        <div
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active === 4 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActive(4)}
        >
          <AiOutlineMessage size={18} className={active === 4 ? "text-[#ee4d2d]" : "text-gray-500"} />
          <span className="text-xs 800px:text-sm">Hộp thư Chat</span>
        </div>

        <div
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active === 5 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActive(5)}
        >
          <MdOutlineTrackChanges size={18} className={active === 5 ? "text-[#ee4d2d]" : "text-gray-500"} />
          <span className="text-xs 800px:text-sm">Theo dõi đơn hàng</span>
        </div>

        <div
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active === 6 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActive(6)}
        >
          <RiLockPasswordLine size={18} className={active === 6 ? "text-[#ee4d2d]" : "text-gray-500"} />
          <span className="text-xs 800px:text-sm">Đổi mật khẩu</span>
        </div>

        <div
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active === 7 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActive(7)}
        >
          <TbAddressBook size={18} className={active === 7 ? "text-[#ee4d2d]" : "text-gray-500"} />
          <span className="text-xs 800px:text-sm">Sổ địa chỉ</span>
        </div>

        {user && user?.role === "Admin" && (
          <Link to="/admin/dashboard" className="block">
            <div
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                active === 8 ? "bg-orange-50 text-[#ee4d2d] font-bold" : "text-gray-700 hover:bg-gray-50"
              }`}
              onClick={() => setActive(8)}
            >
              <MdOutlineAdminPanelSettings size={18} className={active === 8 ? "text-[#ee4d2d]" : "text-gray-500"} />
              <span className="text-xs 800px:text-sm">Bảng điều khiển Admin</span>
            </div>
          </Link>
        )}

        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-red-600 hover:bg-red-50 transition-colors pt-2 border-t border-gray-100 mt-2"
          onClick={logoutHandler}
        >
          <AiOutlineLogin size={18} />
          <span className="text-xs 800px:text-sm font-semibold">Đăng xuất</span>
        </div>
      </div>
    </div>
  );
};

export default ProfileSidebar;

