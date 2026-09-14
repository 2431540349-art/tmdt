import React from 'react';
import { Link } from 'react-router-dom';
import styles from '../../../styles/styles';

const TradeInBanner = () => {
  const brandLogos = [
    { name: "Apple", logo: "https://cdn-icons-png.flaticon.com/512/0/747.png" },
    { name: "Samsung", logo: "https://cdn-icons-png.flaticon.com/512/882/882747.png" },
    { name: "Sony", logo: "https://cdn-icons-png.flaticon.com/512/882/882705.png" },
    { name: "Panasonic", logo: "https://cdn-icons-png.flaticon.com/512/882/882749.png" },
    { name: "LG", logo: "https://cdn-icons-png.flaticon.com/512/882/882730.png" },
    { name: "Toshiba", logo: "https://cdn-icons-png.flaticon.com/512/882/882742.png" },
  ];

  return (
    <div className="w-full bg-[#f5f5f5] pt-3 pb-8 font-sans">
      <div className="w-[95%] 1000px:w-[68%] mx-auto space-y-4">
        
        {/* Trade-in Promo Banner */}
        <div className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-2 relative z-10 max-w-[65%] text-center sm:text-left">
            <span className="inline-block bg-yellow-400 text-gray-900 font-extrabold text-[10px] sm:text-xs px-3 py-1 rounded-full uppercase shadow">
              🔥 CHƯƠNG TRÌNH ĐẶC BIỆT
            </span>
            <h3 className="text-xl sm:text-3xl font-black leading-tight drop-shadow-sm">
              ĐỔI MÁY CŨ - RƯỚC NỒI NỔI XỊN TỚI 1.5 TRIỆU
            </h3>
            <p className="text-xs sm:text-sm text-white/90 font-medium">
              Thu máy cũ giá cao nhất thị trường. Trợ giá trực tiếp vào hóa đơn mua mới.
            </p>
            <div className="pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-white text-blue-700 font-bold text-xs sm:text-sm rounded-full shadow hover:bg-orange-50 hover:text-[#ee4d2d] transition-all transform hover:scale-105"
              >
                Đăng Ký Thu Cũ Ngay
              </Link>
            </div>
          </div>

          <div className="w-28 h-28 sm:w-40 sm:h-40 bg-white/10 rounded-full p-4 flex items-center justify-center shrink-0 border border-white/20">
            <span className="text-5xl sm:text-6xl animate-pulse">🍚</span>
          </div>
        </div>

        {/* Brand Logos Row */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-100">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 text-center">
            Thương hiệu đối tác chính hãng hàng đầu
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 items-center">
            {brandLogos.map((brand, idx) => (
              <div
                key={idx}
                className="flex items-center justify-center p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100"
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="h-8 max-w-[80px] object-contain grayscale hover:grayscale-0 transition-all cursor-pointer"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                <span className="text-xs font-bold text-gray-700 ml-1">{brand.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SEO Text Description Box at bottom */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 space-y-3 text-xs text-gray-600 leading-relaxed">
          <h4 className="font-bold text-gray-800 text-sm">
            Mua sắm thiết bị Điện máy & Công nghệ chính hãng tại Shopee
          </h4>
          <p>
            Chào mừng bạn đến với sàn thương mại điện tử Shopee - Hệ thống bán lẻ thiết bị điện máy, công nghệ, đồ gia dụng hàng đầu Việt Nam. Tại đây bạn có thể dễ dàng mua sắm hàng ngàn sản phẩm Tivi, Tủ lạnh, Máy giặt, Điều hòa, Điện thoại thông minh, Laptop và Đồ gia dụng chính hãng từ các thương hiệu Apple, Samsung, Sony, Panasonic, LG, Toshiba với mức giá cực kỳ ưu đãi cùng chính sách trả góp 0%, giao hàng siêu tốc 2 giờ và bảo hành chính hãng tận nhà.
          </p>
        </div>

      </div>
    </div>
  );
};

export default TradeInBanner;
