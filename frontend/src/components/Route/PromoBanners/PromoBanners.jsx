import React from 'react';
import { Link } from 'react-router-dom';
import styles from '../../../styles/styles';

const PromoBanners = () => {
  const promos = [
    {
      title: "TUẦN LỄ THƯƠNG HIỆU",
      subtitle: "Giảm sâu tới 50% + Voucher 1 Triệu",
      bg: "from-purple-600 to-indigo-700",
      tag: "CHÍNH HÃNG 100%",
      img: "https://cdn-icons-png.flaticon.com/512/3081/3081559.png",
    },
    {
      title: "ĐỔI CŨ LẤY MỚI 2026",
      subtitle: "Thu máy cũ giá cao - Trợ giá thêm 2 Triệu",
      bg: "from-[#ee4d2d] to-orange-600",
      tag: "TIẾT KIỆM TỐI ĐA",
      img: "https://cdn-icons-png.flaticon.com/512/1041/1041883.png",
    },
    {
      title: "THANH TOÁN ONLINE",
      subtitle: "Nhập mã SHOPEEPAY giảm thêm 500k",
      bg: "from-blue-600 to-cyan-600",
      tag: "ƯU ĐÃI ĐỘC QUYỀN",
      img: "https://cdn-icons-png.flaticon.com/512/2331/2331941.png",
    },
  ];

  return (
    <div className="w-full bg-[#f5f5f5] py-3 font-sans">
      <div className="w-[95%] 1000px:w-[68%] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promos.map((item, idx) => (
            <Link
              key={idx}
              to="/products"
              className={`bg-gradient-to-r ${item.bg} text-white rounded-2xl p-5 shadow-md flex items-center justify-between hover:scale-[1.02] transition-transform cursor-pointer overflow-hidden border border-white/10 group`}
            >
              <div className="space-y-1 max-w-[65%]">
                <span className="inline-block bg-white/20 text-white font-extrabold text-[9px] px-2 py-0.5 rounded uppercase backdrop-blur-xs">
                  {item.tag}
                </span>
                <h4 className="text-base sm:text-lg font-black leading-tight drop-shadow-xs group-hover:text-yellow-300 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-white/90 font-medium line-clamp-1">
                  {item.subtitle}
                </p>
              </div>

              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/10 rounded-full p-2 flex items-center justify-center shrink-0">
                <img
                  src={item.img}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain filter drop-shadow group-hover:rotate-6 transition-transform"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PromoBanners;
