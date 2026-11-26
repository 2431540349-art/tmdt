import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import ProductCard from '../ProductCard/ProductCard';
import {
  getDiscountPercent,
  isEventActiveNow,
  mergeEventWithProduct,
} from "../../../utils/eventProduct";

const SuggestedProducts = () => {
  const { allProducts } = useSelector((state) => state.products);
  const { allEvents = [] } = useSelector((state) => state.events || {});
  const [activeTab, setActiveTab] = useState(0);
  const [visibleCount, setVisibleCount] = useState(10);

  const tabs = [
    { title: "DÀNH CHO BẠN", icon: "✨" },
    { title: "BÁN CHẠY NHẤT", icon: "🔥" },
    { title: "ƯU ĐÃI HOT", icon: "💥" },
    { title: "MỚI VỀ", icon: "🆕" },
  ];

  const getFilteredList = () => {
    if (!allProducts) return [];
    const list = [...allProducts];
    const activeEventsByProductId = new Map();
    allEvents.forEach((event) => {
      const productId = String(event.productId);
      if (
        isEventActiveNow(event) &&
        !activeEventsByProductId.has(productId)
      ) {
        activeEventsByProductId.set(productId, event);
      }
    });

    const discountPercentFor = (product) => {
      const event = activeEventsByProductId.get(String(product._id));
      const effectiveProduct = event
        ? mergeEventWithProduct(event, product)
        : product;
      return getDiscountPercent(effectiveProduct);
    };

    if (activeTab === 1) {
      // Sort by sold out
      return list.sort((a, b) => (b.sold_out || 0) - (a.sold_out || 0));
    }
    if (activeTab === 2) {
      const discounts = new Map(
        list.map((product) => [
          String(product._id),
          discountPercentFor(product),
        ])
      );
      return list.sort(
        (a, b) =>
          discounts.get(String(b._id)) - discounts.get(String(a._id))
      );
    }
    if (activeTab === 3) {
      // Sort by newest
      return list.reverse();
    }
    return list;
  };

  const displayList = getFilteredList().slice(0, visibleCount);

  return (
    <div className="w-full bg-[#f5f5f5] py-3 font-sans" id="suggested-products">
      <div className="w-[95%] 1000px:w-[68%] mx-auto">
        <div className="space-y-4">
          
          {/* Sticky Tab Header Bar (Shopee Style) */}
          <div className="bg-white rounded-2xl shadow-xs p-2 border border-gray-100 sticky top-2 z-20">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {tabs.map((tab, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveTab(idx);
                    setVisibleCount(10);
                  }}
                  className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    activeTab === idx
                      ? "bg-[#ee4d2d] text-white shadow-md scale-102"
                      : "bg-gray-50 text-gray-700 hover:bg-orange-50 hover:text-[#ee4d2d]"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          {displayList && displayList.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {displayList.map((item, index) => (
                <ProductCard data={item} key={index} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center text-gray-500 text-sm font-medium border border-gray-100">
              Đang tải danh sách sản phẩm gợi ý...
            </div>
          )}

          {/* Load More Button */}
          {allProducts && visibleCount < allProducts.length && (
            <div className="pt-4 text-center">
              <button
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="px-10 py-3 bg-white hover:bg-orange-50 text-[#ee4d2d] font-bold text-xs sm:text-sm rounded-full border border-[#ee4d2d] shadow-xs transition-all cursor-pointer hover:shadow-md"
              >
                Xem thêm sản phẩm gợi ý
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SuggestedProducts;
