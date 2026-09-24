import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const AIBestSellers = () => {
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Lấy thông tin shop từ Redux
  const { seller } = useSelector((state) => state.seller);

  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        if (!seller || !seller._id) return;
        
        // Gọi API sang port 8000 của Node.js
        const response = await axios.get(`http://localhost:8000/api/v2/ai/get-best-sellers/${seller._id}`);
        
        if (response.data.success) {
          setBestSellers(response.data.data);
        }
      } catch (error) {
        console.error("Lỗi lấy dữ liệu AI thống kê:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBestSellers();
  }, [seller]);

  if (loading) return <div>Đang tải dữ liệu phân tích...</div>;

  return (
    <div className="w-full p-4 bg-white rounded shadow mt-6">
      <h3 className="text-xl font-bold pb-2 border-b mb-4">📈 Top Sản Phẩm Bán Chạy (AI Phân Tích Thực Tế)</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 border">Sản phẩm</th>
              <th className="p-3 border">Giá bán</th>
              <th className="p-3 border text-center">Đã bán (Thực tế)</th>
              <th className="p-3 border text-center">Tồn kho</th>
            </tr>
          </thead>
          <tbody>
            {bestSellers.length === 0 ? (
              <tr><td colSpan="4" className="text-center p-4">Chưa có dữ liệu bán hàng.</td></tr>
            ) : (
              bestSellers.map((item, index) => (
                <tr key={item.productId} className="hover:bg-gray-50">
                  <td className="p-3 border flex items-center gap-3">
                    <span className="font-bold text-gray-500">#{index + 1}</span>
                    <img src={item.images[0]?.url} alt="" className="w-10 h-10 object-cover rounded" />
                    <span className="font-medium">{item.productName}</span>
                  </td>
                  <td className="p-3 border">{item.discountPrice} ₫</td>
                  <td className="p-3 border text-center font-bold text-green-600">{item.totalSold}</td>
                  <td className="p-3 border text-center">{item.stock}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AIBestSellers;