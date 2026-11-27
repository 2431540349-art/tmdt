import React, { useEffect, useState } from "react";
import { backend_url, getErrorMessage, server } from "../../server";
import { useDispatch, useSelector } from "react-redux";
import {
  loadUser,
  updateUserInformation,
  updatUserAddress,
  deleteUserAddress,
} from "../../redux/actions/user";
import {
  AiOutlineCamera,
  AiOutlineDelete,
  AiOutlineSearch,
  AiOutlineSetting,
  AiOutlineShoppingCart,
  AiOutlineMessage,
  AiOutlineClockCircle,
  AiOutlineCheckCircle,
  AiFillStar,
  AiOutlineStar,
} from "../../Assests/phosphorIcons";
import {
  FiTruck,
  FiBox,
  FiCreditCard,
  FiGift,
  FiSmartphone,
  FiCoffee,
  FiChevronRight,
  FiStar,
  FiDollarSign,
  FiTag,
  FiAward,
  FiMail,
  FiShoppingBag,
  FiMapPin,
  FiPlusCircle,
} from "../../Assests/phosphorIcons";
import { Link } from "react-router-dom";
import { RxCross1 } from "../../Assests/phosphorIcons";
import { toast } from "react-toastify";
import axios from "axios";
import { getAllOrdersOfUser } from "../../redux/actions/order";
import { getAllProducts } from "../../redux/actions/product";
import { getAllEvents } from "../../redux/actions/event";
import { addTocart } from "../../redux/actions/cart";
import {
  getOrderItemOriginalPrice,
  getOrderItemPrice,
} from "../../utils/orderPrice";
import UserInboxContent from "./UserInboxContent";
import TrackOrder from "./TrackOrder";

const getAvatarUrl = (avatar) => {
  if (!avatar) return "https://via.placeholder.com/150";
  if (typeof avatar === "string") {
    if (
      avatar.startsWith("http://") ||
      avatar.startsWith("https://") ||
      avatar.startsWith("data:")
    ) {
      return avatar;
    }
    return `${backend_url}${avatar}`;
  }
  return "https://via.placeholder.com/150";
};

const ProfileContent = ({ active = 1, setActive }) => {
  const { user, error, successMessage } = useSelector((state) => state.user);
  const [name, setName] = useState(user && user.name);
  const [email, setEmail] = useState(user && user.email);
  const [phoneNumber, setPhoneNumber] = useState(user && user.phoneNumber);
  const [password, setPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [selectedOrderTab, setSelectedOrderTab] = useState("ALL");
  const [trackOrderIdModal, setTrackOrderIdModal] = useState(null);

  const dispatch = useDispatch();

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhoneNumber(user.phoneNumber);
    }
  }, [user]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch({ type: "clearErrors" });
    }
    if (successMessage) {
      toast.success(successMessage);
      dispatch({ type: "clearMessages" });
    }
  }, [error, successMessage, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateUserInformation(name, email, phoneNumber, password));
  };

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAvatarPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append("image", file);

    await axios
      .put(`${server}/user/update-avatar`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      })
      .then(() => {
        dispatch(loadUser());
        toast.success("Cập nhật ảnh đại diện thành công!");
      })
      .catch((err) => {
        toast.error(getErrorMessage ? getErrorMessage(err) : "Lỗi cập nhật ảnh");
      });
  };

  const openOrdersTab = (tabName) => {
    setSelectedOrderTab(tabName);
    if (typeof setActive === "function") {
      setActive(2);
    }
  };

  return (
    <div className="w-full font-sans">
      {/* Profile Dashboard (Matching Image 1 Shopee "Tôi") */}
      {active === 1 && (
        <div className="space-y-4">
          {/* Header Banner - Shopee Me Header Gradient */}
          <div className="bg-gradient-to-r from-[#ee4d2d] via-[#f05333] to-[#ff5722] rounded-2xl p-5 sm:p-6 text-white shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-white/20">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={avatarPreview || getAvatarUrl(user?.avatar)}
                    alt={user?.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                  />
                  <label
                    htmlFor="userAvatarDashboard"
                    className="absolute -bottom-1 -right-1 bg-white text-[#ee4d2d] p-1 rounded-full shadow-md cursor-pointer hover:bg-orange-50 transition-colors"
                    title="Đổi ảnh đại diện"
                  >
                    <AiOutlineCamera size={14} />
                  </label>
                  <input
                    type="file"
                    id="userAvatarDashboard"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImage}
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                      {user?.name || "Tài khoản của tôi"}
                    </h2>
                    <span className="bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold px-2 py-0.5 rounded-full border border-white/30 flex items-center gap-1 cursor-pointer">
                      <span>Vàng</span>
                      <FiChevronRight size={10} />
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/90 mt-1">
                    <span>
                      <strong className="font-bold text-white">89</strong> Đang theo dõi
                    </span>
                    <span>|</span>
                    <span>
                      <strong className="font-bold text-white">1</strong> Người theo dõi
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => typeof setActive === "function" && setActive(1)}
                  className="p-2 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                  title="Cài đặt tài khoản"
                >
                  <AiOutlineSetting size={22} />
                </button>
                <Link to="/cart" className="relative p-2 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors">
                  <AiOutlineShoppingCart size={22} />
                  <span className="absolute top-0 right-0 bg-white text-[#ee4d2d] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-2xs">
                    14
                  </span>
                </Link>
                <button
                  onClick={() => typeof setActive === "function" && setActive(4)}
                  className="relative p-2 text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                  title="Tin nhắn"
                >
                  <AiOutlineMessage size={22} />
                  <span className="absolute top-0 right-0 bg-red-600 text-white text-[9px] font-bold w-2 h-2 rounded-full ring-2 ring-white"></span>
                </button>
              </div>
            </div>

            {/* VIP Promo Banner Bar */}
            <div className="mt-3 bg-white/15 backdrop-blur-xs px-3.5 py-2 rounded-xl flex items-center justify-between text-xs cursor-pointer hover:bg-white/20 transition-colors">
              <div className="flex items-center gap-2">
                <span className="bg-yellow-400 text-gray-900 text-[10px] font-black px-1.5 py-0.5 rounded uppercase">
                  VIP
                </span>
                <span className="font-medium text-white/95">
                  Nhận voucher giảm 35% cho lần đầu đăng ký thành viên
                </span>
              </div>
              <FiChevronRight size={14} className="text-white/80" />
            </div>
          </div>

          {/* Email Verification Box */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-red-50 text-red-500 rounded-xl shrink-0 mt-0.5">
                <FiMail size={22} />
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-800">Xác minh email</h4>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  Cập nhật email thường xuyên để đảm bảo bạn luôn có thể đăng nhập vào Shopee
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button className="px-3.5 py-1.5 border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 cursor-pointer">
                Đổi Email
              </button>
              <button className="px-3.5 py-1.5 bg-[#ee4d2d] text-white text-xs font-semibold rounded-lg hover:bg-[#d73211] cursor-pointer shadow-2xs">
                Xác minh ngay
              </button>
            </div>
          </div>

          {/* "Đơn mua" (My Orders) Section Card */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-800 text-base">Đơn mua</h3>
              <button
                onClick={() => openOrdersTab("ALL")}
                className="text-xs text-gray-500 hover:text-[#ee4d2d] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Xem lịch sử mua hàng</span>
                <FiChevronRight size={12} />
              </button>
            </div>

            {/* 4 Status Icon Links */}
            <div className="grid grid-cols-4 gap-2 text-center py-1">
              <button
                onClick={() => openOrdersTab("PROCESSING")}
                className="flex flex-col items-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-50 group-hover:bg-orange-50 text-gray-700 group-hover:text-[#ee4d2d] flex items-center justify-center transition-colors mb-1.5 border border-gray-100">
                  <FiCreditCard size={22} />
                </div>
                <span className="text-xs font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  Chờ xác nhận
                </span>
              </button>

              <button
                onClick={() => openOrdersTab("TRANSFERRED")}
                className="flex flex-col items-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-50 group-hover:bg-orange-50 text-gray-700 group-hover:text-[#ee4d2d] flex items-center justify-center transition-colors mb-1.5 border border-gray-100">
                  <FiBox size={22} />
                </div>
                <span className="text-xs font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  Chờ lấy hàng
                </span>
              </button>

              <button
                onClick={() => openOrdersTab("SHIPPING")}
                className="flex flex-col items-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-50 group-hover:bg-orange-50 text-gray-700 group-hover:text-[#ee4d2d] flex items-center justify-center transition-colors mb-1.5 border border-gray-100">
                  <FiTruck size={22} />
                </div>
                <span className="text-xs font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  Chờ giao hàng
                </span>
              </button>

              <button
                onClick={() => openOrdersTab("DELIVERED")}
                className="flex flex-col items-center group cursor-pointer relative"
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-50 group-hover:bg-orange-50 text-gray-700 group-hover:text-[#ee4d2d] flex items-center justify-center transition-colors mb-1.5 border border-gray-100 relative">
                  <FiStar size={22} />
                  <span className="absolute -top-1 -right-1 bg-[#ee4d2d] text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-2xs">
                    1
                  </span>
                </div>
                <span className="text-xs font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  Đánh giá
                </span>
              </button>
            </div>

            {/* Extra Sub-Services */}
            <div className="border-t border-gray-100 pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <FiSmartphone className="text-emerald-500" size={18} />
                  <span className="font-semibold text-gray-800">Đơn Nạp điện thoại & Dịch vụ</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[#ee4d2d] text-[11px] font-medium">Bạn mới giảm 50%</span>
                  <FiChevronRight size={12} className="text-gray-400" />
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <FiCoffee className="text-orange-500" size={18} />
                  <span className="font-semibold text-gray-800">Đơn ShopeeFood</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[#ee4d2d] text-[11px] font-medium">Đang có ưu đãi</span>
                  <FiChevronRight size={12} className="text-gray-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Campaign Bar: "Ngày 15 Sale Giữa Tháng" */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 space-y-3">
            <h4 className="font-bold text-gray-800 text-sm">Ngày 15 Sale Giữa Tháng</h4>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="flex flex-col items-center cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-yellow-400 text-gray-900 flex items-center justify-center font-black text-sm mb-1.5 shadow-2xs group-hover:scale-105 transition-transform">
                  15.9
                </div>
                <span className="text-[11px] font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  Trang Chính
                </span>
              </div>
              <div className="flex flex-col items-center cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-[#ee4d2d] text-white flex items-center justify-center font-black text-xs uppercase tracking-tight mb-1.5 shadow-2xs group-hover:scale-105 transition-transform">
                  VIP
                </div>
                <span className="text-[11px] font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  ShopeeVIP
                </span>
              </div>
              <div className="flex flex-col items-center cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-[10px] uppercase text-center px-1 mb-1.5 shadow-2xs group-hover:scale-105 transition-transform">
                  DEBUT
                </div>
                <span className="text-[11px] font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  Hàng Mới Về Sàn
                </span>
              </div>
              <div className="flex flex-col items-center cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-pink-500 to-rose-600 text-white flex items-center justify-center font-extrabold text-[9px] uppercase leading-tight text-center p-1 mb-1.5 shadow-2xs group-hover:scale-105 transition-transform">
                  Mặc Trend
                </div>
                <span className="text-[11px] font-medium text-gray-700 group-hover:text-[#ee4d2d]">
                  Mặc Trend Sống Chất
                </span>
              </div>
            </div>
          </div>

          {/* "Tiện ích của tôi" Card */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 space-y-3">
            <h4 className="font-bold text-gray-800 text-sm">Tiện ích của tôi</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-gray-50 rounded-xl hover:bg-orange-50/50 transition-colors cursor-pointer border border-gray-100">
                <FiDollarSign className="mx-auto text-[#ee4d2d] mb-1" size={22} />
                <h5 className="font-bold text-xs text-gray-800">Ví ShopeePay</h5>
                <p className="text-[10px] text-[#ee4d2d] mt-0.5">Nạp Điện thoại chỉ 1 Đồng</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl hover:bg-orange-50/50 transition-colors cursor-pointer border border-gray-100">
                <FiCreditCard className="mx-auto text-[#ee4d2d] mb-1" size={22} />
                <h5 className="font-bold text-xs text-gray-800">SPayLater</h5>
                <p className="text-[10px] text-[#ee4d2d] mt-0.5">Kích hoạt nhận ngay 150.000Đ</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl hover:bg-orange-50/50 transition-colors cursor-pointer border border-gray-100">
                <FiAward className="mx-auto text-yellow-500 mb-1" size={22} />
                <h5 className="font-bold text-xs text-gray-800">Shopee Xu</h5>
                <p className="text-[10px] text-[#ee4d2d] mt-0.5">Nhấn để nhận Xu mỗi ngày!</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl hover:bg-orange-50/50 transition-colors cursor-pointer border border-gray-100">
                <FiTag className="mx-auto text-orange-500 mb-1" size={22} />
                <h5 className="font-bold text-xs text-gray-800">Kho Voucher</h5>
                <p className="text-[10px] text-[#ee4d2d] mt-0.5">50+ Voucher</p>
              </div>
            </div>
          </div>

          {/* Embedded Profile Edit Form */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
            <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100">
              Thông Tin Hồ Sơ Cá Nhân
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Họ và tên</label>
                <input
                  type="text"
                  required
                  value={name || ""}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email || ""}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Số điện thoại</label>
                <input
                  type="text"
                  required
                  value={phoneNumber || ""}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mật khẩu xác nhận</label>
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu để lưu thay đổi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <button
                type="submit"
                className="bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold px-6 py-2 rounded-lg text-sm shadow-xs transition-colors cursor-pointer"
              >
                Cập Nhật Hồ Sơ
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Shopee "Đơn đã mua" Orders List (Matching Image 2) */}
      {active === 2 && (
        <ShopeeUserOrdersList
          initialTab={selectedOrderTab}
          onOpenTrackingModal={(id) => setTrackOrderIdModal(id)}
        />
      )}

      {/* Refund Orders Tab */}
      {active === 3 && <ShopeeUserOrdersList initialTab="REFUND" onOpenTrackingModal={(id) => setTrackOrderIdModal(id)} />}

      {/* User Inbox Chat */}
      {active === 4 && <UserInboxContent />}

      {/* Track Order Direct Tab */}
      {active === 5 && <TrackOrder />}

      {/* Change Password Tab */}
      {active === 6 && <ChangePassword />}

      {/* Address Book Tab */}
      {active === 7 && <Address />}

      {/* Live Order Tracking Modal */}
      {trackOrderIdModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl">
            <TrackOrder
              orderIdProp={trackOrderIdModal}
              onCloseModal={() => setTrackOrderIdModal(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Custom Shopee Orders List Component (Matching Image 2 Screen Exactly)
const ShopeeUserOrdersList = ({ initialTab = "ALL", onOpenTrackingModal }) => {
  const { user } = useSelector((state) => state.user);
  const { orders } = useSelector((state) => state.order);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState("");
  const [openReviewModal, setOpenReviewModal] = useState(false);
  const [selectedReviewItem, setSelectedReviewItem] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (user?._id) {
      dispatch(getAllOrdersOfUser(user._id));
    }
  }, [dispatch, user]);

  const tabs = [
    { id: "ALL", label: "Tất cả" },
    { id: "PROCESSING", label: "Chờ xác nhận" },
    { id: "TRANSFERRED", label: "Chờ lấy hàng" },
    { id: "SHIPPING", label: "Chờ giao hàng" },
    { id: "DELIVERED", label: "Đã giao" },
    { id: "REFUND", label: "Trả hàng/Hoàn tiền" },
    { id: "CANCELLED", label: "Đã hủy" },
  ];

  const filterOrders = () => {
    if (!orders) return [];
    let list = [...orders];

    if (activeTab === "PROCESSING") {
      list = list.filter((o) => o.status === "Processing");
    } else if (activeTab === "TRANSFERRED") {
      list = list.filter((o) => o.status === "Transferred to delivery partner");
    } else if (activeTab === "SHIPPING") {
      list = list.filter((o) => ["Shipping", "Received", "On the way"].includes(o.status));
    } else if (activeTab === "DELIVERED") {
      list = list.filter((o) => o.status === "Delivered");
    } else if (activeTab === "REFUND") {
      list = list.filter((o) => ["Processing refund", "Refund Success"].includes(o.status));
    } else if (activeTab === "CANCELLED") {
      list = list.filter((o) => o.status === "Cancelled");
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (o) =>
          o._id.toLowerCase().includes(term) ||
          (o.cart && o.cart.some((item) => item.name.toLowerCase().includes(term)))
      );
    }
    return list;
  };

  const filtered = filterOrders();

  const reviewSubmitHandler = async () => {
    if (!selectedReviewItem) return;
    try {
      const endpoint =
        selectedReviewItem.type === "event"
          ? "/event/create-new-review-event"
          : "/product/create-new-review";
      await axios.put(
        `${server}${endpoint}`,
        {
          user,
          rating,
          comment,
          productId: selectedReviewItem._id,
          orderId: selectedReviewItem.orderId,
        },
        { withCredentials: true }
      );
      toast.success("Cảm ơn bạn đã gửi đánh giá sản phẩm!");
      setOpenReviewModal(false);
      setComment("");
      dispatch(getAllOrdersOfUser(user._id));
      dispatch(getAllProducts());
      dispatch(getAllEvents());
    } catch (err) {
      toast.error(getErrorMessage(err) || "Gửi đánh giá thất bại!");
    }
  };

  const handleBuyAgain = async (item) => {
    if (await dispatch(addTocart({ ...item, qty: 1 }))) {
      toast.success(`Đã thêm "${item.name}" vào giỏ hàng!`);
    }
  };

  const getProductImg = (img) => {
    if (!img) return "https://via.placeholder.com/150";
    if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) return img;
    return `${backend_url}${img}`;
  };

  return (
    <div className="w-full space-y-4">
      {/* Search & Tabs Navigation */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
        {/* Horizontal Status Tabs Bar (Matching Image 2) */}
        <div className="flex items-center overflow-x-auto no-scrollbar border-b border-gray-100 bg-white px-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                activeTab === tab.id
                  ? "border-[#ee4d2d] text-[#ee4d2d]"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input Bar */}
        <div className="p-3 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm theo Tên Shop, ID đơn hàng hoặc Tên sản phẩm..."
              className="w-full pl-9 pr-10 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
            <button
              type="button"
              onClick={() => {}}
              title="Tìm kiếm đơn hàng"
              className="absolute left-2.5 text-gray-400 hover:text-[#ee4d2d] cursor-pointer p-0.5"
            >
              <AiOutlineSearch size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Orders List Container */}
      {!filtered || filtered.length === 0 ? (
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-12 text-center">
          <FiShoppingBag className="mx-auto text-gray-300 mb-3" size={48} />
          <h4 className="font-semibold text-gray-700 text-sm">Chưa có đơn hàng nào</h4>
          <p className="text-xs text-gray-400 mt-1 mb-4 font-normal">Các đơn hàng của bạn sẽ xuất hiện tại đây.</p>
          <Link
            to="/products"
            className="bg-[#ee4d2d] text-white text-xs font-semibold px-5 py-2.5 rounded-lg hover:bg-[#d73211] transition-colors inline-block shadow-xs"
          >
            Mua Sắm Ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const isDelivered = order.status === "Delivered";
            return (
              <div
                key={order._id}
                className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 sm:p-5 space-y-3.5 hover:shadow-md transition-shadow"
              >
                {/* Shop Name & Status Header */}
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#ee4d2d] text-white text-[10px] font-semibold px-1.5 py-0.5 rounded shadow-2xs">
                      Yêu thích
                    </span>
                    <h4 className="font-semibold text-gray-800 text-xs sm:text-sm">
                      {order.cart && order.cart[0]?.shop?.name ? order.cart[0].shop.name : "Shop Chính Hãng"}
                    </h4>
                  </div>
                  <span className="text-xs font-semibold text-[#ee4d2d] uppercase">
                    {order.status === "Delivered"
                      ? "Hoàn thành"
                      : order.status === "Processing"
                      ? "Chờ xác nhận"
                      : order.status === "Transferred to delivery partner"
                      ? "Chờ lấy hàng"
                      : order.status === "Cancelled"
                      ? "Đã hủy"
                      : "Đang giao hàng"}
                  </span>
                </div>

                {/* Items inside Order (Clickable to Product Details) */}
                <div className="space-y-3">
                  {order.cart &&
                    order.cart.map((item, idx) => (
                      <Link
                        key={idx}
                        to={`/product/${item._id}`}
                        className="flex items-start gap-3 p-1.5 hover:bg-gray-50 rounded-lg transition-colors group cursor-pointer"
                        title="Nhấp để xem chi tiết sản phẩm"
                      >
                        <img
                          src={getProductImg(item?.images && item.images[0])}
                          alt={item.name}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-gray-200 shrink-0 group-hover:scale-102 transition-transform"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-semibold text-xs sm:text-sm text-gray-800 line-clamp-2 leading-tight group-hover:text-[#ee4d2d]">
                            {item.name}
                          </h5>
                          <p className="text-[11px] text-gray-400 mt-1 font-normal">Phân loại: Mặc định</p>
                          <p className="text-xs text-gray-500 mt-0.5 font-normal">x{item.qty}</p>
                        </div>
                        <div className="text-right shrink-0">
                          {getOrderItemOriginalPrice(item) > getOrderItemPrice(item) && (
                            <span className="text-xs text-gray-400 line-through block font-normal">
                              {getOrderItemOriginalPrice(item).toLocaleString("vi-VN")} ₫
                            </span>
                          )}
                          <span className="text-xs sm:text-sm font-bold text-gray-900">
                            {getOrderItemPrice(item).toLocaleString("vi-VN")} ₫
                          </span>
                        </div>
                      </Link>
                    ))}
                </div>

                {/* Total Price Summary */}
                <div className="flex justify-end items-center border-t border-gray-100 pt-3 text-xs sm:text-sm">
                  <span className="text-gray-600 mr-2 font-normal">
                    Tổng số tiền ({order.cart ? order.cart.length : 0} sản phẩm):
                  </span>
                  <span className="text-base sm:text-lg font-bold text-[#ee4d2d]">
                    {Number(order.totalPrice || 0).toLocaleString("vi-VN")} ₫
                  </span>
                </div>

                {/* Coin Review Bonus Offer Banner */}
                {isDelivered && (
                  <div className="bg-orange-50/70 border border-orange-100 rounded-lg p-2.5 flex items-center justify-between text-xs text-gray-700 cursor-pointer hover:bg-orange-50 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-yellow-400 text-gray-900 font-black text-[10px] flex items-center justify-center shrink-0">
                        S
                      </span>
                      <span>Đánh giá sản phẩm trước 30/09 để nhận <strong className="text-[#ee4d2d]">600 Xu</strong></span>
                    </div>
                    <FiChevronRight size={14} className="text-gray-400" />
                  </div>
                )}

                {/* Action Buttons (Theo dõi, Trả hàng, Đánh giá, Mua lại) */}
                <div className="flex items-center justify-end gap-2.5 pt-2 flex-wrap">
                  <button
                    onClick={() => onOpenTrackingModal(order._id)}
                    className="px-3.5 py-2 border border-[#ee4d2d] text-[#ee4d2d] hover:bg-orange-50 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <FiTruck size={14} />
                    <span>Theo dõi đơn hàng</span>
                  </button>

                  {isDelivered &&
                    order.cart?.some((item) => !item.isReviewed) && (
                    <button
                      onClick={() => {
                        setSelectedReviewItem({
                          ...order.cart.find((item) => !item.isReviewed),
                          orderId: order._id,
                        });
                        setOpenReviewModal(true);
                      }}
                      className="px-4 py-2 bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
                    >
                      Đánh giá
                    </button>
                  )}

                  {order.cart && order.cart[0] && (
                    <button
                      onClick={() => handleBuyAgain(order.cart[0])}
                      className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Mua lại
                    </button>
                  )}

                  <Link
                    to={`/user/order/${order._id}`}
                    className="px-3.5 py-2 border border-gray-200 text-gray-600 hover:bg-gray-100 text-xs font-medium rounded-lg transition-colors"
                  >
                    Chi tiết
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {openReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-800">Đánh Giá Sản Phẩm</h3>
              <button
                onClick={() => setOpenReviewModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
              >
                <RxCross1 size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-gray-50 p-2.5 rounded-xl">
                <img
                  src={getProductImg(selectedReviewItem?.images && selectedReviewItem.images[0])}
                  alt={selectedReviewItem?.name}
                  className="w-12 h-12 object-cover rounded-lg border"
                />
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-xs text-gray-800 truncate">{selectedReviewItem?.name}</h5>
                  <p className="text-[11px] text-[#ee4d2d] font-bold mt-0.5">
                    {getOrderItemPrice(selectedReviewItem).toLocaleString("vi-VN")} ₫
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Chất lượng sản phẩm (Chọn số sao)
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer hover:scale-110 transition-transform"
                    >
                      {rating >= star ? (
                        <AiFillStar size={26} className="text-yellow-400" />
                      ) : (
                        <AiOutlineStar size={26} className="text-gray-300" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Viết nhận xét của bạn
                </label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Hãy chia sẻ nhận xét của bạn về chất lượng sản phẩm, thái độ phục vụ của shop và thời gian giao hàng..."
                  className="w-full p-3 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenReviewModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={reviewSubmitHandler}
                  className="px-5 py-2 text-xs font-bold text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded-lg shadow-2xs"
                >
                  Hoàn Tất Đánh Giá
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Change Password Sub-Component
const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const passwordChangeHandler = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu mới không trùng khớp!");
      return;
    }

    try {
      await axios.put(
        `${server}/user/update-user-password`,
        { oldPassword, newPassword, confirmPassword },
        { withCredentials: true }
      );
      toast.success("Đổi mật khẩu thành công!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(getErrorMessage(error) || "Đổi mật khẩu thất bại!");
    }
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
      <h3 className="font-bold text-gray-800 text-lg border-b border-gray-100 pb-3">Đổi Mật Khẩu</h3>
      <form onSubmit={passwordChangeHandler} className="space-y-4 max-w-md">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Mật khẩu cũ</label>
          <input
            type="password"
            required
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Mật khẩu mới</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Xác nhận mật khẩu mới</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
          />
        </div>
        <button
          type="submit"
          className="bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold px-6 py-2 rounded-lg text-sm shadow-xs transition-colors cursor-pointer"
        >
          Cập Nhật Mật Khẩu
        </button>
      </form>
    </div>
  );
};

// Address Book Sub-Component
const Address = () => {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [addressType, setAddressType] = useState("Nhà Riêng");
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!address.trim()) {
      toast.error("Vui lòng nhập địa chỉ!");
      return;
    }
    dispatch(updatUserAddress(address, addressType));
    setOpen(false);
    setAddress("");
    toast.success("Thêm địa chỉ thành công!");
  };

  const handleDelete = (item) => {
    dispatch(deleteUserAddress(item._id));
    toast.success("Đã xóa địa chỉ!");
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="font-bold text-gray-800 text-lg">Địa Chỉ Của Tôi</h3>
        <button
          onClick={() => setOpen(true)}
          className="bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
        >
          <FiPlusCircle size={16} />
          <span>Thêm Địa Chỉ Mới</span>
        </button>
      </div>

      {user?.addresses && user.addresses.length > 0 ? (
        <div className="space-y-3">
          {user.addresses.map((item, idx) => (
            <div key={idx} className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-sm text-gray-800">{user.name}</span>
                  <span className="text-xs text-gray-400">|</span>
                  <span className="text-xs font-mono text-gray-600">{user.phoneNumber}</span>
                  <span className="bg-orange-100 text-[#ee4d2d] text-[10px] font-bold px-2 py-0.5 rounded border border-orange-200">
                    {item.addressType || "Mặc định"}
                  </span>
                </div>
                <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                  <FiMapPin size={14} className="text-gray-400" />
                  <span>{item.address || [item.address1, item.address2, item.city].filter(Boolean).join(", ")}</span>
                </p>
              </div>
              <button
                onClick={() => handleDelete(item)}
                className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                title="Xóa địa chỉ"
              >
                <AiOutlineDelete size={18} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 py-6 text-center">Chưa có địa chỉ nào được lưu.</p>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-800">Thêm Địa Chỉ Mới</h3>
              <button onClick={() => setOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <RxCross1 size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Địa chỉ chi tiết</label>
                <input
                  type="text"
                  required
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Loại địa chỉ</label>
                <select
                  value={addressType}
                  onChange={(e) => setAddressType(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d] bg-white"
                >
                  <option value="Nhà Riêng">Nhà Riêng</option>
                  <option value="Văn Phòng">Văn Phòng / Cơ Quan</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded-lg shadow-2xs"
                >
                  Lưu Địa Chỉ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileContent;