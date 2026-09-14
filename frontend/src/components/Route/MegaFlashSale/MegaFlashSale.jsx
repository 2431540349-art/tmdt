import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import styles from '../../../styles/styles';
import ProductCard from '../ProductCard/ProductCard';
import { AiOutlineClockCircle, AiOutlineFire, AiOutlineRight } from '../../../Assests/phosphorIcons';

const MegaFlashSale = () => {
  const { allProducts } = useSelector((state) => state.products);
  const [activeFilter, setActiveFilter] = useState("Tất cả");
  const [timeLeft, setTimeLeft] = useState({ hours: 3, minutes: 45, seconds: 12 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 5, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const filterTabs = ["Tất cả", "Tivi", "Điện thoại", "Laptop", "Tủ lạnh", "Máy giặt", "Gia dụng"];

  const dealProducts = (allProducts || []).filter((p) => {
    if (activeFilter === "Tất cả") return true;
    if (!p.category) return false;
    return p.category.toLowerCase().includes(activeFilter.toLowerCase());
  }).slice(0, 10);

  return (
    <div className="w-full bg-[#f5f5f5] py-3 font-sans">
      <div className="w-[95%] 1000px:w-[68%] mx-auto">
        <div className="bg-gradient-to-b from-[#d0011b] via-[#b70014] to-[#99000f] rounded-3xl p-4 sm:p-5 shadow-xl border border-red-700 space-y-4">
          
          {/* Golden Header Banner */}
          <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 rounded-2xl p-4 shadow-lg border border-yellow-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <span className="text-3xl animate-bounce">🎁</span>
              <div>
                <h2 className="text-xl sm:text-2xl 800px:text-3xl font-black text-red-950 uppercase tracking-wide drop-shadow-xs">
                  ⚡ DEAL ĐẸP CÓ HẠN - RẺ HƠN MỖI NGÀY
                </h2>
                <p className="text-xs sm:text-sm font-extrabold text-red-900">
                  Số lượng giới hạn - Độc quyền ưu đãi Shopee
                </p>
              </div>
            </div>

            {/* Countdown Box */}
            <div className="flex items-center gap-2 bg-black/80 text-white px-4 py-2 rounded-xl shadow-inner shrink-0">
              <AiOutlineClockCircle className="text-yellow-400 animate-spin" size={18} />
              <span className="text-xs font-bold text-gray-300">KẾT THÚC SAU:</span>
              <div className="flex items-center gap-1 font-mono font-black text-sm">
                <span className="bg-[#ee4d2d] px-2 py-0.5 rounded text-white">{String(timeLeft.hours).padStart(2, '0')}</span>
                <span>:</span>
                <span className="bg-[#ee4d2d] px-2 py-0.5 rounded text-white">{String(timeLeft.minutes).padStart(2, '0')}</span>
                <span>:</span>
                <span className="bg-[#ee4d2d] px-2 py-0.5 rounded text-white">{String(timeLeft.seconds).padStart(2, '0')}</span>
              </div>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {filterTabs.map((tab, idx) => (
              <button
                key={idx}
                onClick={() => setActiveFilter(tab)}
                className={`px-4 py-2 rounded-xl font-extrabold transition-all cursor-pointer shrink-0 shadow-xs ${
                  activeFilter === tab
                    ? "bg-yellow-400 text-red-950 shadow-md scale-105"
                    : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          {dealProducts && dealProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 pt-2">
              {dealProducts.map((item, index) => (
                <ProductCard data={item} key={index} isFlashSale={true} />
              ))}
            </div>
          ) : (
            <div className="bg-white/10 rounded-2xl p-8 text-center text-white text-sm font-medium border border-dashed border-white/30">
              Hiện chưa có deal hot nào trong danh mục này!
            </div>
          )}

          {/* View All Button */}
          <div className="pt-2 text-center">
            <Link
              to="/products?isEvent=true"
              className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-red-950 font-black text-xs sm:text-sm rounded-full shadow-lg transition-all hover:scale-105"
            >
              <AiOutlineFire size={18} />
              <span>XEM TẤT CẢ DEAL HOT</span>
              <AiOutlineRight size={14} />
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MegaFlashSale;
