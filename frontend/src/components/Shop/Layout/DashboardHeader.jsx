import React from "react";
import { AiOutlineGift } from "../../../Assests/phosphorIcons";
import { MdOutlineLocalOffer } from "../../../Assests/phosphorIcons";
import { FiPackage, FiShoppingBag } from "../../../Assests/phosphorIcons";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { BiMessageSquareDetail } from "../../../Assests/phosphorIcons";
import { backend_url } from "../../../server";

const DashboardHeader = () => {
    const { seller } = useSelector((state) => state.seller);
    return (
        <div className="w-full h-[60px] bg-white shadow-sm border-b border-gray-200 sticky top-0 left-0 z-30 flex items-center justify-between px-6">
            <div className="flex items-center">
                <Link to="/dashboard" className="flex items-center gap-2">
                    <span className="text-shopee-orange font-bold text-2xl tracking-wider">Shopee</span>
                    <span className="text-gray-500 font-medium text-lg border-l border-gray-300 pl-2">Kênh Người Bán</span>
                </Link>
            </div>
            <div className="flex items-center">
                <div className="flex items-center gap-6 mr-4">
                    <Link to="/dashboard-messages" className="hidden 800px:flex items-center gap-1 text-gray-600 hover:text-shopee-orange transition-colors">
                        <BiMessageSquareDetail size={24} />
                    </Link>
                    <Link to={`/shop/${seller._id}`} className="flex items-center gap-2 group cursor-pointer">
                        <img
                            src={`${backend_url}${seller.avatar}`}
                            alt=""
                            className="w-[32px] h-[32px] rounded-full object-cover border border-gray-200"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-shopee-orange font-medium">{seller.name}</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default DashboardHeader;