import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ProductCard from '../ProductCard/ProductCard';
import { AiOutlineRight } from '../../../Assests/phosphorIcons';

const AIRecommendedProducts = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { user, isAuthenticated } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchAIRecommendations = async () => {
      try {
        setLoading(true);
        const userId = isAuthenticated && user ? user._id : 'guest';
        const response = await axios.get(`http://localhost:8000/api/v2/ai/get-recommendations/${userId}?limit=8`);
        
        if (response.data.success) {
          setData(response.data.data);
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu gợi ý:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAIRecommendations();
  }, [user, isAuthenticated]);

  return (
    <div className="w-full bg-[#f5f5f5] py-3 font-sans">
      <div className="w-[95%] 1000px:w-[68%] mx-auto">
        <div className="bg-white rounded-3xl p-4 shadow-xs border border-gray-100 space-y-4">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="text-lg sm:text-xl font-black text-gray-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#ee4d2d] rounded-full"></span>
              <span>GỢI Ý HÔM NAY</span>
            </h3>
            <Link
              to="/products"
              className="text-xs font-bold text-[#ee4d2d] hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <AiOutlineRight size={12} />
            </Link>
          </div>

          {/* Main Content Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-4 bg-gradient-to-br from-yellow-400 to-orange-500 text-white rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden shadow-md group min-h-[260px]">
              <div className="space-y-2 relative z-10">
                <span className="bg-white text-orange-600 text-[10px] font-black px-2.5 py-1 rounded-full uppercase shadow-sm">
                  DÀNH CHO BẠN
                </span>
                <h4 className="text-xl sm:text-2xl font-black leading-snug drop-shadow-sm">
                  Sản Phẩm <br/> Nổi Bật
                </h4>
                <p className="text-xs text-white/90 font-medium">
                  Khám phá bộ sưu tập các sản phẩm được chọn lọc kỹ lưỡng, phù hợp nhất với phong cách và nhu cầu của bạn.
                </p>
              </div>

              <div className="relative z-10 pt-4">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-white text-gray-900 font-bold text-xs rounded-full shadow hover:bg-orange-50 hover:text-[#ee4d2d] transition-colors"
                >
                  <span>Săn Ưu Đãi</span>
                  <AiOutlineRight size={12} />
                </Link>
              </div>

              {/* Background Glow */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl group-hover:scale-125 transition-transform"></div>
            </div>

            {/* Right Product Grid */}
            <div className="lg:col-span-8 flex flex-col justify-center">
              {loading ? (
                // Trạng thái đang tải
                <div className="flex justify-center items-center h-full w-full">
                  <span className="text-gray-500 font-medium animate-pulse">Đang tải dữ liệu gợi ý...</span>
                </div>
              ) : !data || data.length === 0 ? (
                // Trạng thái không có dữ liệu
                <div className="flex justify-center items-center h-full w-full">
                  <span className="text-gray-500 font-medium">Chưa có sản phẩm phù hợp lúc này.</span>
                </div>
              ) : (
                // Đổ dữ liệu sản phẩm khi thành công
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 h-full">
                  {data.map((item, index) => (
                    <ProductCard data={item} key={index} showBuyNow={true} />
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AIRecommendedProducts;