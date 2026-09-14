import React from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";

const ShopeeAuthFooter = () => {
  return (
    <footer className="bg-[#fbfbfb] border-t border-gray-200 text-xs text-gray-600 pt-10 pb-8">
      <div className="max-w-[1200px] mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 mb-10">
        {/* Col 1 */}
        <div className="space-y-2.5">
          <h4 className="font-bold text-gray-800 uppercase text-[12px] tracking-wider mb-3">
            CHĂM SÓC KHÁCH HÀNG
          </h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-[#ee4d2d]">Trung Tâm Trợ Giúp</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Shopee Blog</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Shopee Mall</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Hướng Dẫn Mua Hàng</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Hướng Dẫn Bán Hàng</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Thanh Toán</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Shopee Xu</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Vận Chuyển</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Trả Hàng & Hoàn Tiền</a></li>
          </ul>
        </div>

        {/* Col 2 */}
        <div className="space-y-2.5">
          <h4 className="font-bold text-gray-800 uppercase text-[12px] tracking-wider mb-3">
            VỀ SHOPEE
          </h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-[#ee4d2d]">Giới Thiệu Về Shopee Việt Nam</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Tuyển Dụng</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Điều Khoản Shopee</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Chính Sách Bảo Mật</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Chính Hãng</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Kênh Người Bán</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Flash Deals</a></li>
            <li><a href="#" className="hover:text-[#ee4d2d]">Shopee Tiếp Thị Liên Kết</a></li>
          </ul>
        </div>

        {/* Col 3 */}
        <div className="space-y-2.5">
          <h4 className="font-bold text-gray-800 uppercase text-[12px] tracking-wider mb-3">
            THANH TOÁN
          </h4>
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-blue-800">VISA</span>
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-red-600">MasterCard</span>
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-blue-600">JCB</span>
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-orange-600">AMEX</span>
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-[#ee4d2d]">SPayLater</span>
          </div>

          <h4 className="font-bold text-gray-800 uppercase text-[12px] tracking-wider mb-3 pt-2">
            ĐƠN VỊ VẬN CHUYỂN
          </h4>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-[#ee4d2d]">SPX Express</span>
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-orange-600">GHTK</span>
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-red-600">Viettel Post</span>
            <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-yellow-600">J&T Express</span>
          </div>
        </div>

        {/* Col 4 */}
        <div className="space-y-2.5">
          <h4 className="font-bold text-gray-800 uppercase text-[12px] tracking-wider mb-3">
            THEO DÕI CHÚNG TÔI TRÊN
          </h4>
          <ul className="space-y-2.5">
            <li>
              <a href="#" className="flex items-center gap-2 hover:text-[#ee4d2d]">
                <FaFacebook className="text-sm text-blue-600" />
                <span>Facebook</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-2 hover:text-[#ee4d2d]">
                <FaInstagram className="text-sm text-pink-600" />
                <span>Instagram</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-2 hover:text-[#ee4d2d]">
                <FaLinkedin className="text-sm text-blue-700" />
                <span>LinkedIn</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Col 5 */}
        <div className="space-y-2.5">
          <h4 className="font-bold text-gray-800 uppercase text-[12px] tracking-wider mb-3">
            TẢI ỨNG DỤNG SHOPEE
          </h4>
          <div className="flex gap-3">
            <div className="w-20 h-20 bg-white border border-gray-200 p-1 rounded flex items-center justify-center shadow-xs">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <rect width="100" height="100" fill="#fff" />
                <path d="M10 10h30v30H10zM60 10h30v30H60zM10 60h30v30H10z" fill="#000" />
                <path d="M20 20h10v10H20zM70 20h10v10H70zM20 70h10v10H20z" fill="#fff" />
                <path d="M50 50h15v15H50zM70 60h20v10H70zM60 80h30v10H60z" fill="#000" />
              </svg>
            </div>
            <div className="flex flex-col justify-between py-0.5">
              <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-gray-700 hover:border-[#ee4d2d] cursor-pointer">App Store</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-gray-700 hover:border-[#ee4d2d] cursor-pointer">Google Play</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-bold text-gray-700 hover:border-[#ee4d2d] cursor-pointer">AppGallery</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <div className="max-w-[1200px] mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-gray-500 text-[12px]">
          <div>
            © 2026 Shopee. Tất cả các quyền được bảo lưu.
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span>Quốc gia & Khu vực:</span>
            <span className="border-r border-gray-300 pr-2">Singapore</span>
            <span className="border-r border-gray-300 pr-2">Indonesia</span>
            <span className="border-r border-gray-300 pr-2">Đài Loan</span>
            <span className="border-r border-gray-300 pr-2">Thái Lan</span>
            <span className="border-r border-gray-300 pr-2">Malaysia</span>
            <span className="font-semibold text-gray-700">Việt Nam</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default ShopeeAuthFooter;
