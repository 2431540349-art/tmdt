import React from "react";
import { Link } from "react-router-dom";

const ShopeeAuthHeader = ({ title = "Đăng nhập" }) => {
  return (
    <header className="bg-white border-b border-gray-200 py-3.5 px-4 md:px-12 sticky top-0 z-50 shadow-xs">
      <div className="max-w-[1200px] mx-auto flex items-center justify-between">
        {/* Left Logo + Title */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group">
            {/* Shopee Bag Icon */}
            <div className="w-10 h-10 bg-[#ee4d2d] rounded-lg flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform duration-200">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-6 h-6"
              >
                <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h6v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
              </svg>
            </div>
            <span className="text-2xl md:text-3xl font-extrabold text-[#ee4d2d] tracking-tight">
              Shopee
            </span>
          </Link>
          <div className="h-6 w-[1.5px] bg-[#ee4d2d] opacity-70 mx-1"></div>
          <span className="text-xl md:text-2xl font-medium text-gray-800">
            {title}
          </span>
        </div>

        {/* Right Help Link */}
        <div>
          <a
            href="https://help.shopee.vn"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs md:text-sm text-[#ee4d2d] hover:underline font-medium"
          >
            Bạn cần giúp đỡ?
          </a>
        </div>
      </div>
    </header>
  );
};

export default ShopeeAuthHeader;
