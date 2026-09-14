import React from "react";
import { BiMessageSquareDetail, FiShoppingBag, AiOutlineShop, FiPackage, MdOutlineLocalOffer } from "../../../Assests/phosphorIcons";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { backend_url } from "../../../server";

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

const DashboardHeader = () => {
    const { seller } = useSelector((state) => state.seller);
    return (
        <div className="w-full h-[65px] bg-gradient-to-r from-[#ee4d2d] via-[#f05333] to-[#ff5722] text-white sticky top-0 left-0 z-30 flex items-center justify-between px-6 shadow-md border-b border-orange-600">
            {/* Brand & Logo */}
            <div className="flex items-center gap-3">
                <Link to="/dashboard" className="flex items-center gap-2 group">
                    <div className="bg-white/20 text-white p-2 rounded-xl flex items-center justify-center backdrop-blur-xs group-hover:bg-white/30 transition-colors shadow-xs">
                        <FiShoppingBag className="text-white" size={22} />
                    </div>
                    <span className="text-white font-extrabold text-2xl tracking-wider drop-shadow-xs">Shopee</span>
                </Link>
                <span className="text-white/40 text-xl font-light">|</span>
                <div className="flex items-center gap-2">
                    <span className="text-white font-bold text-sm sm:text-base tracking-wide">Kênh Người Bán</span>
                    <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/30 hidden sm:inline-block">
                        SELLER CENTER
                    </span>
                </div>
            </div>

            {/* Right Action Icons & Seller Profile */}
            <div className="flex items-center gap-4 sm:gap-6">
                {/* Shortcut Icons */}
                <div className="flex items-center gap-1.5">
                    <Link
                      to={`/shop/${seller?._id}`}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative flex items-center gap-1.5 text-xs font-semibold"
                      title="Xem Gian Hàng Shop"
                    >
                        <AiOutlineShop size={18} />
                        <span className="hidden sm:inline">Xem Shop</span>
                    </Link>

                    <Link 
                      to="/dashboard-products" 
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative flex items-center gap-1.5 text-xs font-semibold"
                      title="Quản lý sản phẩm"
                    >
                        <FiPackage size={18} />
                    </Link>

                    <Link 
                      to="/dashboard-events" 
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative flex items-center gap-1.5 text-xs font-semibold"
                      title="Chương trình khuyến mãi"
                    >
                        <MdOutlineLocalOffer size={18} />
                    </Link>

                    <Link 
                      to="/dashboard-messages" 
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors relative flex items-center gap-1.5 text-xs font-semibold"
                      title="Tin nhắn khách hàng"
                    >
                        <BiMessageSquareDetail size={18} />
                        <span className="hidden sm:inline">Chat</span>
                    </Link>
                </div>

                <div className="h-6 w-[1px] bg-white/30"></div>

                {/* Seller Profile */}
                <Link to={`/shop/${seller?._id}`} className="flex items-center gap-3 group cursor-pointer">
                    <img
                        src={getAvatarUrl(seller?.avatar)}
                        alt=""
                        className="w-9 h-9 rounded-full object-cover border-2 border-white/80 shadow-xs"
                    />
                    <div className="hidden 800px:block text-left">
                        <h4 className="text-sm font-bold text-white leading-tight group-hover:underline">
                            {seller?.name || "Shop Của Tôi"}
                        </h4>
                        <span className="inline-block bg-white text-[#ee4d2d] text-[10px] font-extrabold px-2 py-0.5 rounded-full mt-0.5 shadow-xs">
                            Kênh Shop
                        </span>
                    </div>
                </Link>
            </div>
        </div>
    );
};

export default DashboardHeader;