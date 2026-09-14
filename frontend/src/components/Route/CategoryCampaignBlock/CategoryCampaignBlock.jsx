import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import styles from '../../../styles/styles';
import ProductCard from '../ProductCard/ProductCard';
import { AiOutlineRight } from '../../../Assests/phosphorIcons';

const CategoryCampaignBlock = ({ title, categoryName, bannerTitle, bannerDesc, bgGradient }) => {
  const { allProducts } = useSelector((state) => state.products);

  const categoryProducts = (allProducts || []).filter((p) => {
    if (!p.category) return false;
    return p.category.toLowerCase().includes(categoryName.toLowerCase());
  }).slice(0, 4);

  // Fallback products if empty
  const displayList = categoryProducts.length > 0 ? categoryProducts : (allProducts || []).slice(0, 4);

  return (
    <div className="w-full bg-[#f5f5f5] py-3 font-sans">
      <div className="w-[95%] 1000px:w-[68%] mx-auto">
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-gray-100 space-y-4">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="text-lg sm:text-xl font-black text-gray-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#ee4d2d] rounded-full"></span>
              <span>{title || "ĐIỆN GIA DỤNG - TIỆN NGHI GIA ĐÌNH"}</span>
            </h3>
            <Link
              to={`/products?category=${encodeURIComponent(categoryName)}`}
              className="text-xs font-bold text-[#ee4d2d] hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <AiOutlineRight size={12} />
            </Link>
          </div>

          {/* Main Content Layout: Left Banner Poster + Right Product Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            
            {/* Left Campaign Banner Poster (4 cols) */}
            <div className={`lg:col-span-4 bg-gradient-to-br ${bgGradient || "from-blue-600 to-indigo-800"} text-white rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden shadow-md group min-h-[260px]`}>
              <div className="space-y-2 relative z-10">
                <span className="bg-yellow-400 text-gray-900 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                  ƯU ĐÃI NỔI BẬT
                </span>
                <h4 className="text-xl sm:text-2xl font-black leading-snug">
                  {bannerTitle || "Gia Dụng Thông Minh Cao Cấp"}
                </h4>
                <p className="text-xs text-white/90 font-medium">
                  {bannerDesc || "Bảo hành 24 tháng chính hãng. Trả góp 0% hồ sơ duyệt nhanh 5 phút."}
                </p>
              </div>

              <div className="relative z-10 pt-4">
                <Link
                  to={`/products?category=${encodeURIComponent(categoryName)}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-white text-gray-900 font-bold text-xs rounded-full shadow hover:bg-orange-50 hover:text-[#ee4d2d] transition-colors"
                >
                  <span>Săn Ưu Đãi</span>
                  <AiOutlineRight size={12} />
                </Link>
              </div>

              {/* Background Glow */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-125 transition-transform"></div>
            </div>

            {/* Right Product Grid (8 cols: 4 cards) */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 h-full">
                {displayList.map((item, index) => (
                  <ProductCard data={item} key={index} showBuyNow={true} />
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default CategoryCampaignBlock;
