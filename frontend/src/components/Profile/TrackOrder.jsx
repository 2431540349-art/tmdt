import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { getAllOrdersOfUser } from "../../redux/actions/order";
import {
  FiTruck,
  FiUserCheck,
  FiPhoneCall,
  FiClock,
  FiMapPin,
  FiCheckCircle,
  FiBox,
  FiMessageSquare,
  FiChevronRight,
  FiArrowLeft,
} from "../../Assests/phosphorIcons";
import { backend_url } from "../../server";
import { getOrderItemPrice } from "../../utils/orderPrice";

const TrackOrder = ({ orderIdProp, onCloseModal }) => {
  const { orders } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const { id: paramId } = useParams();

  const id = orderIdProp || paramId;

  useEffect(() => {
    if (user?._id) {
      dispatch(getAllOrdersOfUser(user._id));
    }
  }, [dispatch, user]);

  const data = orders && orders.find((item) => item._id === id);

  // Generate realistic timestamps based on order creation
  const getTrackingTimeline = (order) => {
    const baseDate = order?.createdAt ? new Date(order.createdAt) : new Date();
    const formatDate = (d, timeStr) => {
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${timeStr} - ${day}/${month}/${year}`;
    };

    const d1 = new Date(baseDate.getTime());
    const d2 = new Date(baseDate.getTime() + 2 * 3600 * 1000);
    const d3 = new Date(baseDate.getTime() + 8 * 3600 * 1000);
    const d4 = new Date(baseDate.getTime() + 18 * 3600 * 1000);
    const d5 = new Date(baseDate.getTime() + 24 * 3600 * 1000);

    const status = order?.status || "On the way";

    return [
      {
        title: "Giao hàng thành công",
        desc: "Đơn hàng đã được giao thành công tới người nhận. Cảm ơn bạn đã mua sắm tại Shopee!",
        time: formatDate(d5, "16:45"),
        active: status === "Delivered",
        completed: status === "Delivered",
        icon: <FiCheckCircle size={18} />,
        location: "Địa chỉ người nhận",
      },
      {
        title: "Shipper đang giao hàng",
        desc: "Shipper Nguyễn Văn An (SĐT: 0987.654.321) đang trên đường giao hàng đến bạn.",
        time: formatDate(d4, "08:30"),
        active: status === "On the way" || status === "Shipping" || status === "Received",
        completed: ["Delivered"].includes(status),
        icon: <FiTruck size={18} />,
        location: "Trạm Shopee Express Q.1, TP.HCM",
      },
      {
        title: "Đã đến bưu cục phân loại",
        desc: "Đơn hàng đã nhập kho trung chuyển Bưu cục Shopee Express Miền Nam.",
        time: formatDate(d3, "22:15"),
        active: status === "Transferred to delivery partner",
        completed: ["Delivered", "On the way", "Shipping", "Received"].includes(status),
        icon: <FiBox size={18} />,
        location: "Kho Củ Chi SOC - TP.HCM",
      },
      {
        title: "Người bán đang chuẩn bị hàng",
        desc: "Shop đã xác nhận đơn hàng và đóng gói chuẩn bị giao cho đơn vị vận chuyển.",
        time: formatDate(d2, "11:20"),
        active: status === "Processing",
        completed: status !== "Processing",
        icon: <FiClock size={18} />,
        location: "Kho của Người bán",
      },
      {
        title: "Đặt hàng thành công",
        desc: "Đơn hàng đã được khởi tạo thành công trên hệ thống Shopee.",
        time: formatDate(d1, "09:05"),
        active: false,
        completed: true,
        icon: <FiCheckCircle size={18} />,
        location: "Hệ thống Shopee",
      },
    ];
  };

  const timeline = data ? getTrackingTimeline(data) : [];

  const getAvatarUrl = (img) => {
    if (!img) return "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
    if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) return img;
    return `${backend_url}${img}`;
  };

  return (
    <div className="w-full bg-[#f5f5f5] min-h-[calc(100vh-80px)] p-4 sm:p-6 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-7 space-y-6">
        {/* Header navigation bar */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            {onCloseModal ? (
              <button
                onClick={onCloseModal}
                className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
              >
                <FiArrowLeft size={20} />
              </button>
            ) : (
              <Link to="/profile" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors">
                <FiArrowLeft size={20} />
              </Link>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-800">Theo Dõi Hành Trình Đơn Hàng</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Mã đơn: <span className="font-mono text-[#ee4d2d] font-bold">#{data?._id || id}</span>
              </p>
            </div>
          </div>
          <span className="bg-orange-50 text-[#ee4d2d] border border-[#ee4d2d]/30 text-xs font-bold px-3 py-1 rounded-full">
            {data?.status === "Delivered"
              ? "Đã giao thành công"
              : data?.status === "Processing"
              ? "Chờ xác nhận"
              : "Đang giao hàng"}
          </span>
        </div>

        {/* Shipper & Carrier Info Banner */}
        <div className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] rounded-xl p-5 text-white shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/20 pb-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold bg-white/20 px-2.5 py-0.5 rounded text-white">
                Đơn vị vận chuyển
              </span>
              <h3 className="text-lg font-bold mt-1">Shopee Express (SPX VN)</h3>
              <p className="text-xs text-white/90 font-mono mt-0.5">Mã vận đơn: SPXVN0984729184</p>
            </div>
            <div className="text-right sm:text-right">
              <span className="text-xs text-white/80">Dự kiến giao hàng</span>
              <p className="text-sm font-bold text-white">Hôm nay trước 18:00</p>
            </div>
          </div>

          {/* Shipper Contact Details */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white/15 backdrop-blur-xs p-3.5 rounded-lg gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white text-[#ee4d2d] flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                <FiUserCheck size={22} />
              </div>
              <div>
                <p className="text-xs text-white/80">Nhân viên giao hàng (Shipper)</p>
                <h4 className="font-bold text-sm text-white">Nguyễn Văn An</h4>
                <p className="text-xs text-white/90">Trạm SPX Express Quận 1</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="tel:0987654321"
                className="bg-white text-[#ee4d2d] hover:bg-orange-50 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <FiPhoneCall size={14} />
                <span>Gọi Shipper (0987.654.321)</span>
              </a>
              <button
                onClick={() => alert("Đang kết nối chat với shipper...")}
                className="bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <FiMessageSquare size={14} />
                <span>Nhắn tin</span>
              </button>
            </div>
          </div>
        </div>

        {/* Detailed Timeline list */}
        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 text-base flex items-center gap-2">
            <FiClock className="text-[#ee4d2d]" size={18} />
            Lịch Sử Vận Chuyển Chi Tiết
          </h3>

          <div className="relative pl-6 border-l-2 border-orange-200 space-y-6 ml-3 py-2">
            {timeline.map((step, idx) => {
              const isFirst = idx === 0;
              return (
                <div key={idx} className="relative group">
                  {/* Timeline dot */}
                  <div
                    className={`absolute -left-[31px] top-0 w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors ${
                      isFirst || step.active
                        ? "bg-[#ee4d2d] text-white shadow-md ring-4 ring-orange-100"
                        : step.completed
                        ? "bg-emerald-500 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {step.icon}
                  </div>

                  {/* Event content box */}
                  <div
                    className={`p-4 rounded-xl border transition-all ${
                      isFirst
                        ? "bg-orange-50/60 border-orange-200 shadow-2xs"
                        : "bg-white border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <h4
                        className={`font-bold text-sm ${
                          isFirst ? "text-[#ee4d2d]" : "text-gray-800"
                        }`}
                      >
                        {step.title}
                      </h4>
                      <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                        <FiClock size={12} />
                        {step.time}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed mb-2">{step.desc}</p>
                    <div className="flex items-center gap-1 text-[11px] text-gray-400">
                      <FiMapPin size={12} />
                      <span>{step.location}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Products Snippet */}
        {data?.cart && data.cart.length > 0 && (
          <div className="border-t border-gray-100 pt-5 space-y-3">
            <h4 className="font-bold text-gray-800 text-sm">Sản phẩm trong đơn hàng</h4>
            <div className="space-y-2">
              {data.cart.map((item, i) => (
                <div key={i} className="flex items-center gap-3 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <img
                    src={getAvatarUrl(item?.images && item.images[0])}
                    alt={item.name}
                    className="w-14 h-14 object-cover rounded-lg border border-gray-200"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-gray-800 truncate">{item.name}</h5>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Số lượng: <strong>x{item.qty}</strong>
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#ee4d2d]">
                    {getOrderItemPrice(item).toLocaleString("vi-VN")} ₫
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;