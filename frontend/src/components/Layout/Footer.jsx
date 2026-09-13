import React from "react";
import {
    AiFillFacebook,
    AiFillInstagram,
    AiFillYoutube,
    AiOutlineTwitter,
} from "../../Assests/phosphorIcons";
import { Link } from "react-router-dom";
import {
    footercompanyLinks,
    footerProductLinks,
    footerSupportLinks,
} from "../../static/data";

const Footer = () => {
    return (
    <div className="bg-[#fbfbfb] border-t-4 border-shopee-orange text-[12px] text-gray-600">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-5 gap-4 px-4 py-10">
        <div className="flex flex-col gap-3">
          <h1 className="font-bold text-gray-800 mb-2 uppercase text-[12px]">Chăm sóc khách hàng</h1>
          {footerSupportLinks.map((link, index) => (
            <Link key={index} className="hover:text-shopee-orange" to={link.link}>
              {link.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="font-bold text-gray-800 mb-2 uppercase text-[12px]">Về Shopee</h1>
          {footercompanyLinks.map((link, index) => (
            <Link key={index} className="hover:text-shopee-orange" to={link.link}>
              {link.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="font-bold text-gray-800 mb-2 uppercase text-[12px]">Thanh toán</h1>
          <div className="flex flex-wrap gap-2">
             <img src="https://down-vn.img.susercontent.com/file/d4bbea4570b93bfd5fc652ca82a262a8" alt="visa" className="w-[45px] bg-white p-1 shadow-sm rounded-sm" />
             <img src="https://down-vn.img.susercontent.com/file/a0a9062ebe19b45c1ae0506f16af5c16" alt="mastercard" className="w-[45px] bg-white p-1 shadow-sm rounded-sm" />
             <img src="https://down-vn.img.susercontent.com/file/38fd98e55806c3b2e4535c4e4a6c4c08" alt="jcb" className="w-[45px] bg-white p-1 shadow-sm rounded-sm" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="font-bold text-gray-800 mb-2 uppercase text-[12px]">Theo dõi chúng tôi trên</h1>
          <div className="flex items-center gap-2 hover:text-shopee-orange cursor-pointer">
            <AiFillFacebook size={16} />
            <span>Facebook</span>
          </div>
          <div className="flex items-center gap-2 hover:text-shopee-orange cursor-pointer">
            <AiFillInstagram size={16} />
            <span>Instagram</span>
          </div>
          <div className="flex items-center gap-2 hover:text-shopee-orange cursor-pointer">
            <AiOutlineTwitter size={16} />
            <span>Twitter</span>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="font-bold text-gray-800 mb-2 uppercase text-[12px]">Tải ứng dụng Shopee ngay thôi</h1>
          <div className="flex gap-2">
            <img src="https://down-vn.img.susercontent.com/file/a5e5894abe0f71def5265e165b36ea08" alt="QR" className="w-[80px] bg-white p-1 shadow-sm rounded-sm" />
            <div className="flex flex-col gap-2 justify-center">
              <img src="https://down-vn.img.susercontent.com/file/39f189e19764dab688d3850742f13718" alt="App Store" className="w-[70px] bg-white p-1 shadow-sm rounded-sm" />
              <img src="https://down-vn.img.susercontent.com/file/ae7dced05f7243d0f3171f786e123def" alt="Google Play" className="w-[70px] bg-white p-1 shadow-sm rounded-sm" />
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-200 py-6">
        <div className="max-w-[1200px] mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-[13px]">
          <div>
            © 2023 Shopee. Tất cả các quyền được bảo lưu.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span>Quốc gia & Khu vực:</span>
            <span className="cursor-pointer border-r border-gray-300 pr-2">Singapore</span>
            <span className="cursor-pointer border-r border-gray-300 pr-2">Indonesia</span>
            <span className="cursor-pointer border-r border-gray-300 pr-2">Đài Loan</span>
            <span className="cursor-pointer border-r border-gray-300 pr-2">Thái Lan</span>
            <span className="cursor-pointer border-r border-gray-300 pr-2">Malaysia</span>
            <span className="cursor-pointer border-r border-gray-300 pr-2">Việt Nam</span>
            <span className="cursor-pointer">Philippines</span>
          </div>
        </div>
      </div>
    </div>
    );
};

export default Footer;