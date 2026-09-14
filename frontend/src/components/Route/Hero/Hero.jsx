import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from "react-router-dom";
import styles from "../../../styles/styles";
import {
  AiOutlineThunderbolt,
  AiOutlineRight,
  AiOutlineLeft,
  AiOutlineFire,
} from "../../../Assests/phosphorIcons";
import { getAllCategories } from "../../../utils/categoryHelper";
import { getAllBanners } from "../../../utils/bannerHelper";

const Hero = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(0);

  const loadData = () => {
    setCategories(getAllCategories());
    setBanners(getAllBanners());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("shopee_banners_updated", handleUpdate);
    window.addEventListener("shopee_categories_updated", handleUpdate);
    const interval = setInterval(() => {
      setBanners((currentList) => {
        if (currentList.length > 0) {
          setCurrentBanner((prev) => (prev + 1) % currentList.length);
        }
        return currentList;
      });
    }, 4000);
    return () => {
      window.removeEventListener("shopee_banners_updated", handleUpdate);
      window.removeEventListener("shopee_categories_updated", handleUpdate);
      clearInterval(interval);
    };
  }, []);

  // Display top categories under banner matching Admin Categories
  const displayedCategories = categories.slice(0, 10);

  return (
    <div className="w-full bg-[#f5f5f5] pt-3 pb-2 font-sans">
      {/* Expanded width container */}
      <div className="w-[95%] 1000px:w-[68%] mx-auto space-y-3">
        {/* Top Hero Banner Carousel */}
        <div className="relative w-full h-[200px] sm:h-[250px] 800px:h-[280px] rounded-2xl overflow-hidden shadow-md">
          {banners && banners.length > 0 && banners.map((b, idx) => (
            <div
              key={b.id || idx}
              className={`absolute inset-0 text-white p-6 sm:p-8 flex items-center justify-between transition-opacity duration-700 overflow-hidden ${
                currentBanner === idx ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              {/* Full Background Image */}
              {b.img && (
                <img
                  src={b.img}
                  alt={b.title}
                  className="absolute inset-0 w-full h-full object-cover z-0"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              )}

              {/* Gradient / Dark Overlay for Text Readability */}
              <div
                className={`absolute inset-0 z-1 ${
                  b.bg === "image" || !b.bg
                    ? "bg-gradient-to-r from-black/80 via-black/45 to-transparent"
                    : `bg-gradient-to-r ${b.bg}`
                }`}
              ></div>

              {/* Content Overlay */}
              <div className="relative z-10 max-w-[75%] sm:max-w-[65%] space-y-2">
                <span className="inline-block bg-yellow-400 text-gray-900 font-extrabold text-[10px] sm:text-xs px-2.5 py-1 rounded-full uppercase shadow">
                  CHƯƠNG TRÌNH KHUYẾN MÃI
                </span>
                <h2 className="text-lg sm:text-2xl 800px:text-3xl font-extrabold leading-snug drop-shadow-md">
                  {b.title}
                </h2>
                {b.subtitle && (
                  <p className="text-xs sm:text-sm text-white/95 font-medium line-clamp-2 drop-shadow-sm">
                    {b.subtitle}
                  </p>
                )}
                <div className="pt-2">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold text-xs sm:text-sm px-5 py-2 rounded-full shadow-lg transition-all transform hover:scale-105"
                  >
                    <span>{b.cta || "Khám Phá Ngay"}</span>
                    <AiOutlineRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {/* Carousel Arrows */}
          {banners.length > 1 && (
            <>
              <button
                onClick={() =>
                  setCurrentBanner((prev) => (prev === 0 ? banners.length - 1 : prev - 1))
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                <AiOutlineLeft size={16} />
              </button>
              <button
                onClick={() =>
                  setCurrentBanner((prev) => (prev + 1) % banners.length)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                <AiOutlineRight size={16} />
              </button>

              {/* Indicators */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
                {banners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentBanner(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      currentBanner === idx ? "w-5 bg-white" : "w-1.5 bg-white/50"
                    }`}
                  ></button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Quick Dynamic Category Row under Banner */}
        <div className="bg-white rounded-2xl p-3.5 shadow-xs border border-gray-100">
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 text-center">
            {displayedCategories.map((item, idx) => (
              <div
                key={item.id || item.title || idx}
                onClick={() => navigate(`/products?category=${encodeURIComponent(item.title)}`)}
                className="flex flex-col items-center gap-1.5 p-1 rounded-xl cursor-pointer hover:bg-orange-50/60 transition-all group"
              >
                <img
                  src={item.image_Url}
                  alt={item.title}
                  className="w-10 h-10 object-cover rounded-xl bg-gray-50 border border-gray-100 shadow-2xs group-hover:scale-110 transition-transform"
                  onError={(e) => {
                    e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                  }}
                />
                <span className="text-[11px] font-medium text-gray-700 line-clamp-1 group-hover:text-[#ee4d2d]">
                  {item.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Search Strip */}
        <div className="bg-white rounded-xl p-3 shadow-xs border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-gray-700 font-bold shrink-0">
            <AiOutlineFire className="text-[#ee4d2d]" size={16} />
            <span>Từ khóa hot:</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {["Máy giặt Inverter", "Tủ lạnh 4 cửa", "Tivi 65 inch", "Máy lọc nước", "iPhone 15 Pro", "Nồi chiên không dầu"].map(
              (kw, idx) => (
                <button
                  key={idx}
                  onClick={() => navigate(`/products?search=${encodeURIComponent(kw)}`)}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-orange-50 hover:text-[#ee4d2d] rounded-full text-gray-600 font-medium shrink-0 transition-colors cursor-pointer"
                >
                  {kw}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;