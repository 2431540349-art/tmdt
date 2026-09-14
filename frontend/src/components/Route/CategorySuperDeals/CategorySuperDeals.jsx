import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import styles from '../../../styles/styles';
import ProductCard from '../ProductCard/ProductCard';
import { AiOutlineRight, AiOutlineThunderbolt } from '../../../Assests/phosphorIcons';
import { getAllCategories } from '../../../utils/categoryHelper';

const CategorySuperDeals = () => {
  const { allProducts } = useSelector((state) => state.products);
  const [activeCategory, setActiveCategory] = useState("TẤT CẢ");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [categoriesList, setCategoriesList] = useState([]);

  useEffect(() => {
    setCategoriesList(getAllCategories());
    const handleUpdate = () => setCategoriesList(getAllCategories());
    window.addEventListener("shopee_categories_updated", handleUpdate);
    return () => {
      window.removeEventListener("shopee_categories_updated", handleUpdate);
    };
  }, []);

  const filterPills = [
    { id: "ALL", label: "Tất cả ưu đãi" },
    { id: "FAST", label: "⚡ Giao Nhanh 2H" },
    { id: "DISCOUNT", label: "💥 Giảm đến 50%" },
    { id: "INSTALLMENT", label: "💳 Trả góp 0%" },
    { id: "WARRANTY", label: "🛡️ 1 Đổi 1 30 Ngày" },
  ];

  const filteredProducts = (allProducts || []).filter((item) => {
    if (activeCategory === "TẤT CẢ") return true;
    if (!item.category) return false;
    return item.category.toLowerCase().includes(activeCategory.toLowerCase());
  });

  const displayList = filteredProducts.slice(0, 10);

  return (
    <div className="w-full bg-[#f5f5f5] py-3 font-sans">
      <div className="w-[95%] 1000px:w-[68%] mx-auto">
        <div className="bg-gradient-to-b from-sky-100 via-blue-50/50 to-white rounded-3xl p-4 shadow-sm border border-blue-100/80 space-y-4">
          
          {/* Header & Category Tabs */}
          <div className="flex flex-col 800px:flex-row items-center justify-between gap-4 border-b border-blue-200/60 pb-4">
            <div className="flex items-center gap-2">
              <span className="bg-[#ee4d2d] text-white p-2 rounded-xl text-lg font-bold shadow-sm">
                ⚡
              </span>
              <div>
                <h3 className="text-lg 800px:text-xl font-extrabold text-blue-950 uppercase tracking-tight">
                  SIÊU DEALS ĐIỆN MÁY & CÔNG NGHỆ
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Sản phẩm chính hãng - Giao lắp tận nhà - Trả góp 0%
                </p>
              </div>
            </div>

            {/* Category Tab Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full 800px:w-auto pb-1 800px:pb-0">
              <button
                onClick={() => setActiveCategory("TẤT CẢ")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border ${
                  activeCategory === "TẤT CẢ"
                    ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                    : "bg-white text-gray-700 hover:bg-blue-50 border-gray-200"
                }`}
              >
                🔥 TẤT CẢ
              </button>
              {categoriesList.slice(0, 8).map((cat, idx) => (
                <button
                  key={cat.id || idx}
                  onClick={() => setActiveCategory(cat.title)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border flex items-center gap-1.5 ${
                    activeCategory === cat.title
                      ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                      : "bg-white text-gray-700 hover:bg-blue-50 border-gray-200"
                  }`}
                >
                  <img
                    src={cat.image_Url}
                    alt=""
                    className="w-4 h-4 object-cover rounded"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                  <span>{cat.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sub-filter Tags */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-gray-500 font-semibold shrink-0">Lọc theo:</span>
            {filterPills.map((pill) => (
              <button
                key={pill.id}
                onClick={() => setActiveFilter(pill.id)}
                className={`px-3 py-1.5 rounded-full font-bold transition-all cursor-pointer shrink-0 ${
                  activeFilter === pill.id
                    ? "bg-[#ee4d2d] text-white shadow-xs"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-[#ee4d2d] hover:text-[#ee4d2d]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {/* Product Cards Grid (5 cols) */}
          {displayList && displayList.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 pt-2">
              {displayList.map((item, index) => (
                <ProductCard data={item} key={index} showProgress={true} showBuyNow={true} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center text-gray-500 text-sm font-medium border border-dashed border-gray-300">
              Hiện chưa có sản phẩm nào thuộc danh mục này. Xin vui lòng quay lại sau!
            </div>
          )}

          {/* Bottom View More Button */}
          <div className="pt-2 text-center">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs sm:text-sm rounded-full border border-blue-300 shadow-xs transition-all hover:scale-105"
            >
              <span>Xem tất cả {filteredProducts.length} sản phẩm</span>
              <AiOutlineRight size={14} />
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CategorySuperDeals;
