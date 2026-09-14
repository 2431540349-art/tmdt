import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../../styles/styles";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
  AiOutlineShoppingCart,
  AiOutlineShareAlt,
  AiOutlineThunderbolt,
  AiOutlineClockCircle,
  AiOutlineCheckCircle,
  AiOutlineGift,
  FiShield,
  FiTruck,
  FiRefreshCw,
  BsShieldCheck,
  IoIosArrowForward,
  IoIosArrowDown,
  IoLocationOutline,
} from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { getAllProductsShop } from "../../redux/actions/product";
import { backend_url, getErrorMessage, server } from "../../server";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../redux/actions/wishlist";
import { addTocart } from "../../redux/actions/cart";
import { toast } from "react-toastify";
import Ratings from "./Ratings";
import axios from "axios";

const ProductDetails = ({ data }) => {
  const { products } = useSelector((state) => state.products);
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const [count, setCount] = useState(1);
  const [click, setClick] = useState(false);
  const [select, setSelect] = useState(0);
  const [activeTab, setActiveTab] = useState(1); // 1: Thông số & Mô tả, 2: Đánh giá, 3: Người bán
  const [servicePackage, setServicePackage] = useState(1); // 1: Gói 1, 2: Gói 2
  const [selectedGift, setSelectedGift] = useState(0); // 0, 1, 2
  const [openAccordions, setOpenAccordions] = useState({
    overview: true,
    display: true,
    audio: false,
    connectivity: false,
    shipping: false,
  });

  const navigate = useNavigate();

  const getImageUrl = (img) => {
    if (!img) return "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
    if (
      img.startsWith("http://") ||
      img.startsWith("https://") ||
      img.startsWith("data:")
    ) {
      return img;
    }
    return `${backend_url}${img}`;
  };

  useEffect(() => {
    dispatch(getAllProductsShop(data && data?.shop._id));
    if (wishlist && wishlist.find((i) => i._id === data?._id)) {
      setClick(true);
    } else {
      setClick(false);
    }
  }, [data, wishlist]);

  const toggleAccordion = (key) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const removeFromWishlistHandler = (data) => {
    setClick(!click);
    dispatch(removeFromWishlist(data));
  };

  const addToWishlistHandler = (data) => {
    setClick(!click);
    dispatch(addToWishlist(data));
  };

  const addToCartHandler = (id) => {
    const isItemExists = cart && cart.find((i) => i._id === id);

    if (isItemExists) {
      toast.error("Sản phẩm đã có trong giỏ hàng!");
    } else {
      if (data.stock < 1) {
        toast.error("Sản phẩm hiện đã hết hàng!");
      } else {
        const cartData = { ...data, qty: count };
        dispatch(addTocart(cartData));
        toast.success("Thêm vào giỏ hàng thành công!");
      }
    }
  };

  const handleBuyNow = () => {
    if (data.stock < 1) {
      toast.error("Sản phẩm hiện đã hết hàng!");
      return;
    }
    const cartData = { ...data, qty: count };
    dispatch(addTocart(cartData));
    navigate("/checkout");
  };

  const incrementCount = () => {
    if (count < data.stock) {
      setCount(count + 1);
    } else {
      toast.warning("Đã đạt số lượng tồn kho tối đa!");
    }
  };

  const decrementCount = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };

  const totalReviewsLength =
    products &&
    products.reduce((acc, product) => acc + product.reviews.length, 0);

  const totalRatings =
    products &&
    products.reduce(
      (acc, product) =>
        acc + product.reviews.reduce((sum, review) => sum + review.rating, 0),
      0
    );

  const avg = totalRatings / totalReviewsLength || 0;
  const averageRating = avg.toFixed(1);

  const handleMessageSubmit = async () => {
    if (isAuthenticated) {
      const groupTitle = data._id + user._id;
      const userId = user._id;
      const sellerId = data.shop._id;
      await axios
        .post(`${server}/conversation/create-new-conversation`, {
          groupTitle,
          userId,
          sellerId,
        })
        .then((res) => {
          navigate(`/inbox?${res.data.conversation._id}`);
        })
        .catch((error) => {
          toast.error(getErrorMessage(error));
        });
    } else {
      toast.error("Vui lòng đăng nhập để nhắn tin với người bán");
    }
  };

  if (!data) return null;

  const currentPrice =
    servicePackage === 1
      ? data.discountPrice
      : Math.round(data.discountPrice * 1.08);

  const discountPercent =
    data.originalPrice && data.originalPrice > currentPrice
      ? Math.round(
          ((data.originalPrice - currentPrice) / data.originalPrice) * 100
        )
      : null;

  // Split highlights by newline or construct fallbacks
  const highlightList =
    data.highlights && data.highlights.trim()
      ? data.highlights
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line.length > 0)
      : [
          "Màn hình hiển thị sắc nét, hình ảnh chân thực chuẩn 4K HDR.",
          "Thiết kế viền siêu mỏng hiện đại, nâng tầm không gian sống.",
          "Tích hợp chip xử lý AI thông minh nâng cấp chất lượng hình ảnh & âm thanh.",
          "Âm thanh vòm sống động mang tới trải nghiệm giải trí tuyệt vời.",
          "Bảo hành chính hãng uy tín, hỗ trợ 1 đổi 1 trong 30 ngày.",
        ];

  // Other products for "Sản phẩm thường mua cùng"
  const relatedProducts = products ? products.filter((p) => p._id !== data._id).slice(0, 4) : [];

  return (
    <div className="bg-[#f5f5f5] min-h-screen py-4 font-sans text-gray-800">
      <div className={`${styles.section} w-[95%] 800px:w-[88%]`}>
        {/* Top Header Banner Promo */}
        <div className="bg-gradient-to-r from-red-600 via-[#ee4d2d] to-orange-500 text-white px-4 py-2.5 rounded-xl shadow-md mb-4 flex items-center justify-between text-xs sm:text-sm font-bold animate-pulse">
          <div className="flex items-center gap-2">
            <span className="bg-yellow-400 text-red-700 px-2 py-0.5 rounded text-[11px] font-black uppercase">
              MÙA SALE LỚN
            </span>
            <span>⚡ XOÁY LỐC SALE - Áp dụng giảm tới 50% & Mã giảm 1.000.000đ khi thanh toán</span>
          </div>
          <span className="hidden sm:inline-block bg-white/20 px-3 py-1 rounded-full text-xs">MUA NGAY</span>
        </div>

        {/* Breadcrumb Trail */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 bg-white p-3 rounded-xl shadow-xs">
          <Link to="/" className="hover:text-[#ee4d2d]">Trang chủ</Link>
          <IoIosArrowForward size={10} />
          <Link to={`/products?category=${data.category}`} className="hover:text-[#ee4d2d] truncate">
            {data.category || "Danh mục"}
          </Link>
          <IoIosArrowForward size={10} />
          <span className="text-gray-800 font-medium truncate max-w-[280px]">{data.name}</span>
        </div>

        {/* Product Title Header Card */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-xs mb-5">
          <div className="flex flex-col 800px:flex-row 800px:items-center justify-between gap-3">
            <h1 className="text-xl 800px:text-2xl font-bold text-gray-900 leading-snug">
              {data.name}
            </h1>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("Đã sao chép liên kết sản phẩm!");
                }}
                className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-[#ee4d2d] bg-gray-50 px-3.5 py-1.5 rounded-full border border-gray-200 cursor-pointer transition-colors"
              >
                <AiOutlineShareAlt size={16} />
                <span>Chia sẻ</span>
              </button>

              <button
                onClick={() =>
                  click ? removeFromWishlistHandler(data) : addToWishlistHandler(data)
                }
                className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-red-500 bg-gray-50 px-3.5 py-1.5 rounded-full border border-gray-200 cursor-pointer transition-colors"
              >
                {click ? (
                  <AiFillHeart size={16} color="red" />
                ) : (
                  <AiOutlineHeart size={16} />
                )}
                <span>{click ? "Đã thích" : "Yêu thích"}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-3 text-xs text-gray-600 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[#ee4d2d] underline text-sm">
                {data.ratings || averageRating || 5.0}
              </span>
              <Ratings rating={data.ratings || 5} />
            </div>
            <div className="h-3 w-[1px] bg-gray-300"></div>
            <div>
              <span className="font-semibold text-gray-800">{data.reviews ? data.reviews.length : 0}</span> Đánh giá
            </div>
            <div className="h-3 w-[1px] bg-gray-300"></div>
            <div>
              <span className="font-semibold text-gray-800">{data?.sold_out || 128}</span> Đã bán
            </div>
            <div className="h-3 w-[1px] bg-gray-300"></div>
            <span className="bg-orange-50 text-[#ee4d2d] font-semibold px-2.5 py-0.5 rounded-md border border-[#ee4d2d]/20">
              {data.category}
            </span>
          </div>
        </div>

        {/* Main 2-Column Section */}
        <div className="grid grid-cols-1 1000px:grid-cols-12 gap-5">
          {/* LEFT COLUMN (7-8 cols): Gallery + Commitments + Specs Accordions + Reviews */}
          <div className="1000px:col-span-7 1200px:col-span-8 space-y-5">
            {/* Gallery Main Display */}
            <div className="bg-white p-5 rounded-xl shadow-xs border border-gray-100">
              <div className="relative w-full h-[380px] 800px:h-[450px] bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center border border-gray-100 group">
                <img
                  src={getImageUrl(data.images && data.images[select])}
                  alt={data.name}
                  className="max-h-full max-w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                  }}
                />

                {/* Sale Ribbon Badge */}
                {discountPercent && (
                  <div className="absolute top-3 left-3 bg-gradient-to-r from-[#ee4d2d] to-orange-500 text-white font-bold text-xs px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                    <AiOutlineThunderbolt size={14} />
                    <span>GIẢM {discountPercent}%</span>
                  </div>
                )}
              </div>

              {/* Thumbnails Row */}
              <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-2">
                {data.images &&
                  data.images.map((img, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelect(idx)}
                      className={`w-20 h-20 rounded-lg border-2 cursor-pointer p-1 bg-white overflow-hidden transition-all shrink-0 ${
                        select === idx
                          ? "border-[#ee4d2d] shadow-sm scale-95"
                          : "border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={getImageUrl(img)}
                        alt=""
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                        }}
                      />
                    </div>
                  ))}
              </div>
            </div>

            {/* Shopee & Shop Commitments Box */}
            <div className="bg-white p-5 rounded-xl shadow-xs border border-gray-100">
              <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                <BsShieldCheck className="text-[#ee4d2d]" size={18} />
                <span>Cam kết chính hãng & Dịch vụ uy tín Shopee</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-orange-50/50 border border-orange-100">
                  <FiShield className="text-[#ee4d2d] shrink-0 mt-0.5" size={18} />
                  <div>
                    <p className="font-bold text-gray-800">Bảo hành {data.warranty || "12-24 tháng"}</p>
                    <p className="text-gray-500 mt-0.5">Cam kết chính hãng 100%, có tem bảo hành</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-orange-50/50 border border-orange-100">
                  <FiRefreshCw className="text-[#ee4d2d] shrink-0 mt-0.5" size={18} />
                  <div>
                    <p className="font-bold text-gray-800">1 Đổi 1 trong 30 ngày</p>
                    <p className="text-gray-500 mt-0.5">Đổi mới miễn phí nếu có lỗi từ nhà sản xuất</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-orange-50/50 border border-orange-100">
                  <FiTruck className="text-[#ee4d2d] shrink-0 mt-0.5" size={18} />
                  <div>
                    <p className="font-bold text-gray-800">Giao hàng hỏa tốc</p>
                    <p className="text-gray-500 mt-0.5">Giao siêu tốc 2H trong nội thành</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-orange-50/50 border border-orange-100">
                  <AiOutlineCheckCircle className="text-[#ee4d2d] shrink-0 mt-0.5" size={18} />
                  <div>
                    <p className="font-bold text-gray-800">Lắp đặt miễn phí tận nơi</p>
                    <p className="text-gray-500 mt-0.5">Đội ngũ kỹ thuật hỗ trợ chuyên nghiệp</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Highlights Section */}
            <div className="bg-white p-5 rounded-xl shadow-xs border border-gray-100">
              <h3 className="font-bold text-gray-800 text-sm mb-3">Đặc điểm nổi bật sản phẩm</h3>
              <ul className="space-y-2 text-xs text-gray-700">
                {highlightList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ee4d2d] shrink-0 mt-1.5"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Specs & Accordion Sections */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-800 text-base">Thông số kỹ thuật & Chi tiết sản phẩm</h3>
                <span className="text-xs text-gray-500">Nhấp vào danh mục để mở rộng</span>
              </div>

              <div className="divide-y divide-gray-100 text-xs">
                {/* Accordion 1: Tổng quan */}
                <div>
                  <button
                    onClick={() => toggleAccordion("overview")}
                    className="w-full p-4 flex items-center justify-between font-bold text-gray-800 hover:bg-gray-50 transition-colors"
                  >
                    <span>1. Tổng quan sản phẩm & Xuất xứ</span>
                    {openAccordions.overview ? <IoIosArrowDown /> : <IoIosArrowForward />}
                  </button>

                  {openAccordions.overview && (
                    <div className="p-4 pt-0">
                      <div className="border border-gray-200 rounded-lg overflow-hidden divide-y divide-gray-200">
                        <div className="grid grid-cols-3 p-3 bg-gray-50">
                          <span className="font-semibold text-gray-600">Loại / Danh mục</span>
                          <span className="col-span-2 font-medium text-gray-800">{data.category}</span>
                        </div>
                        <div className="grid grid-cols-3 p-3 bg-white">
                          <span className="font-semibold text-gray-600">Thương hiệu</span>
                          <span className="col-span-2 font-bold text-[#ee4d2d]">{data.brand || data.shop?.name || "Chính hãng"}</span>
                        </div>
                        <div className="grid grid-cols-3 p-3 bg-gray-50">
                          <span className="font-semibold text-gray-600">Thời gian bảo hành</span>
                          <span className="col-span-2 font-medium text-gray-800">{data.warranty || "12-24 Tháng chính hãng"}</span>
                        </div>
                        <div className="grid grid-cols-3 p-3 bg-white">
                          <span className="font-semibold text-gray-600">Xuất xứ / Nơi sản xuất</span>
                          <span className="col-span-2 font-medium text-gray-800">{data.origin || "Việt Nam / Chính hãng"}</span>
                        </div>
                        <div className="grid grid-cols-3 p-3 bg-gray-50">
                          <span className="font-semibold text-gray-600">Tình trạng kho hàng</span>
                          <span className="col-span-2 font-semibold text-green-600">Sẵn hàng ({data.stock} sản phẩm)</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Accordion 2: Mô tả chi tiết */}
                <div>
                  <button
                    onClick={() => toggleAccordion("display")}
                    className="w-full p-4 flex items-center justify-between font-bold text-gray-800 hover:bg-gray-50 transition-colors"
                  >
                    <span>2. Mô tả sản phẩm chi tiết</span>
                    {openAccordions.display ? <IoIosArrowDown /> : <IoIosArrowForward />}
                  </button>

                  {openAccordions.display && (
                    <div className="p-4 pt-0">
                      <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-lg border border-gray-200">
                        {data.description}
                      </p>
                    </div>
                  )}
                </div>

                {/* Accordion 3: Cổng kết nối & Tiện ích */}
                <div>
                  <button
                    onClick={() => toggleAccordion("connectivity")}
                    className="w-full p-4 flex items-center justify-between font-bold text-gray-800 hover:bg-gray-50 transition-colors"
                  >
                    <span>3. Cổng kết nối & Tiện ích thông minh</span>
                    {openAccordions.connectivity ? <IoIosArrowDown /> : <IoIosArrowForward />}
                  </button>

                  {openAccordions.connectivity && (
                    <div className="p-4 pt-0">
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 space-y-2">
                        <p><strong>Kết nối không dây:</strong> Wi-Fi 5GHz, Bluetooth 5.2</p>
                        <p><strong>Cổng kết nối:</strong> HDMI x4, USB x2, LAN, Optical Audio</p>
                        <p><strong>Tính năng thông minh:</strong> Điều khiển giọng nói Tiếng Việt, Trình duyệt web, Chiếu màn hình điện thoại</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Customer Rating & Reviews */}
            <div className="bg-white p-5 rounded-xl shadow-xs border border-gray-100">
              <h3 className="font-bold text-gray-800 text-sm mb-4">Đánh giá sản phẩm từ người mua</h3>

              <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-orange-50/60 rounded-xl border border-orange-100 mb-6">
                <div className="text-center">
                  <div className="text-4xl font-extrabold text-[#ee4d2d]">
                    {data.ratings || averageRating || 5.0}
                  </div>
                  <div className="flex justify-center my-1">
                    <Ratings rating={data.ratings || 5} />
                  </div>
                  <p className="text-xs text-gray-500">Trên 5 sao</p>
                </div>

                <div className="flex-1 w-full space-y-1.5 text-xs">
                  {[5, 4, 3, 2, 1].map((star) => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="w-10 font-medium text-gray-600">{star} sao</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#ee4d2d] rounded-full"
                          style={{ width: star === 5 ? "90%" : star === 4 ? "8%" : "2%" }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review List */}
              <div className="space-y-4">
                {data.reviews && data.reviews.length > 0 ? (
                  data.reviews.map((item, idx) => (
                    <div key={idx} className="border-b border-gray-100 pb-4 flex gap-3">
                      <img
                        src={getImageUrl(item.user?.avatar)}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover border border-gray-200 shrink-0"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
                        }}
                      />
                      <div>
                        <p className="text-xs font-bold text-gray-800">{item.user?.name || "Khách hàng Shopee"}</p>
                        <div className="my-0.5">
                          <Ratings rating={item.rating || 5} />
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{item.comment}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-xs text-gray-500">
                    Chưa có đánh giá nào cho sản phẩm này. Hãy mua ngay để trải nghiệm!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols - Sticky Sidebar): Price, Service Packages, Gifts, Actions, Hotline */}
          <div className="1000px:col-span-5 1200px:col-span-4 space-y-5">
            <div className="sticky top-20 space-y-5">
              {/* Promo Vouchers Header */}
              <div className="bg-white p-3.5 rounded-xl border border-orange-200 shadow-xs space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-orange-50 font-semibold text-[#ee4d2d]">
                  <span>🎟️ Mã giảm 500.000đ</span>
                  <span className="text-[11px] text-gray-500 font-normal">Áp dụng đơn từ 7 triệu</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-orange-50 font-semibold text-[#ee4d2d]">
                  <span>🎟️ Mã giảm 1.000.000đ</span>
                  <span className="text-[11px] text-gray-500 font-normal">Áp dụng đơn từ 15 triệu</span>
                </div>
              </div>

              {/* Flash Sale Countdown Bar */}
              <div className="bg-gradient-to-r from-[#ee4d2d] to-[#d73211] text-white p-3.5 rounded-xl shadow-md flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AiOutlineThunderbolt size={22} className="animate-pulse" />
                  <div>
                    <h4 className="font-extrabold text-xs uppercase tracking-wide">GIÁ SIÊU RẺ SHOPEE</h4>
                    <p className="text-[11px] text-white/90">Còn 9/10 suất giá tốt</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[11px] bg-black/20 px-2.5 py-1 rounded-lg">
                  <AiOutlineClockCircle size={14} />
                  <span className="font-mono font-bold">01 : 55 : 59</span>
                </div>
              </div>

              {/* Pricing & Service Packages Options */}
              <div className="bg-white p-5 rounded-xl shadow-xs border border-gray-100 space-y-4">
                {/* Price Display */}
                <div className="bg-orange-50/60 p-4 rounded-xl border border-orange-100">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-3xl font-extrabold text-[#ee4d2d]">
                      {currentPrice ? Number(currentPrice).toLocaleString("vi-VN") : 0} ₫
                    </span>
                    {data.originalPrice && (
                      <span className="text-sm text-gray-400 line-through">
                        {Number(data.originalPrice).toLocaleString("vi-VN")} ₫
                      </span>
                    )}
                    {discountPercent && (
                      <span className="bg-[#ee4d2d] text-white text-[11px] font-bold px-2 py-0.5 rounded">
                        -{discountPercent}%
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">Giá đã bao gồm VAT & Bảo hành chính hãng</p>
                </div>

                {/* Service Package Variants Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-800 mb-2">Chọn Gói Dịch Vụ / Bảo Hành</label>
                  <div className="space-y-2 text-xs">
                    <div
                      onClick={() => setServicePackage(1)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        servicePackage === 1
                          ? "border-[#ee4d2d] bg-orange-50/70 font-semibold shadow-xs"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div>
                        <p className="text-gray-800 font-bold">Gói Dịch Vụ 1 (Bảo hành 24 tháng)</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">Bảo hành nhà sản xuất tiêu chuẩn</p>
                      </div>
                      <span className="text-[#ee4d2d] font-bold">{data.discountPrice ? Number(data.discountPrice).toLocaleString("vi-VN") : 0} ₫</span>
                    </div>

                    <div
                      onClick={() => setServicePackage(2)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        servicePackage === 2
                          ? "border-[#ee4d2d] bg-orange-50/70 font-semibold shadow-xs"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div>
                        <p className="text-gray-800 font-bold">Gói Dịch Vụ 2 (Bảo hành 1 đổi 1 tại nhà)</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">Hỗ trợ kỹ thuật tận nơi 24/7</p>
                      </div>
                      <span className="text-[#ee4d2d] font-bold">{data.discountPrice ? Math.round(data.discountPrice * 1.08).toLocaleString("vi-VN") : 0} ₫</span>
                    </div>
                  </div>
                </div>

                {/* Promotional Gift Selection List */}
                <div>
                  <label className="block text-xs font-bold text-gray-800 mb-2 flex items-center gap-1 text-[#ee4d2d]">
                    <AiOutlineGift size={16} />
                    <span>Khuyến mãi Quà Tặng (Chọn 1 trong 3)</span>
                  </label>
                  <div className="space-y-1.5 text-xs">
                    {[
                      "🎁 Nồi chiên không dầu Kangaroo 5L trị giá 850.000đ",
                      "🎁 Bàn ủi hơi nước Rapido trị giá 450.000đ",
                      "🎁 Phiếu mua hàng đồ gia dụng trị giá 500.000đ",
                    ].map((gift, idx) => (
                      <label
                        key={idx}
                        className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                          selectedGift === idx
                            ? "border-[#ee4d2d] bg-orange-50 text-gray-900 font-semibold"
                            : "border-gray-200 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="gift"
                          checked={selectedGift === idx}
                          onChange={() => setSelectedGift(idx)}
                          className="accent-[#ee4d2d]"
                        />
                        <span className="text-[11px]">{gift}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Delivery Location Picker */}
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-700 flex items-center gap-1">
                      <IoLocationOutline size={16} className="text-[#ee4d2d]" />
                      <span>Giao hàng tới:</span>
                    </span>
                    <span className="text-[#ee4d2d] font-bold underline cursor-pointer">Đổi địa chỉ</span>
                  </div>
                  <p className="text-gray-600 pl-5 font-medium">TP. Hồ Chí Minh (Giao trong 2 giờ)</p>
                </div>

                {/* Quantity Control */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-2">Số lượng đặt mua</label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                      <button
                        onClick={decrementCount}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition-colors cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-4 py-1.5 text-sm font-bold text-gray-800 min-w-[40px] text-center bg-white">
                        {count}
                      </span>
                      <button
                        onClick={incrementCount}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      (Còn <span className="font-bold text-gray-800">{data.stock}</span> sản phẩm)
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 space-y-2">
                  <button
                    onClick={() => addToCartHandler(data._id)}
                    className="w-full py-3 bg-orange-50 hover:bg-orange-100 text-[#ee4d2d] border border-[#ee4d2d] font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                  >
                    <AiOutlineShoppingCart size={20} />
                    <span>Thêm Vào Giỏ Hàng</span>
                  </button>

                  <button
                    onClick={handleBuyNow}
                    className="w-full py-3.5 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md transform hover:-translate-y-0.5"
                  >
                    <span>MUA NGAY (Giao tận nơi)</span>
                  </button>

                  <button
                    onClick={handleBuyNow}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>TRẢ GÓP 0% (Duyệt hồ sơ nhanh)</span>
                  </button>
                </div>

                {/* Support Hotline Call Box */}
                <div className="p-3 rounded-xl bg-orange-50 border border-orange-100 text-xs text-center space-y-0.5">
                  <p className="text-gray-600 font-semibold">Gọi mua ngay (8:00 - 21:30):</p>
                  <p className="text-base font-extrabold text-[#ee4d2d]">📞 1900 232 461</p>
                  <p className="text-[11px] text-gray-500">Tư vấn miễn phí & hỗ trợ đặt hàng nhanh</p>
                </div>
              </div>

              {/* Recently Viewed Products Side Widget */}
              {relatedProducts.length > 0 && (
                <div className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 space-y-3 text-xs">
                  <h4 className="font-bold text-gray-800 pb-2 border-b border-gray-100">Sản phẩm gợi ý khác</h4>
                  <div className="space-y-3">
                    {relatedProducts.map((item) => (
                      <Link
                        key={item._id}
                        to={`/product/${item._id}`}
                        className="flex items-center gap-3 group"
                      >
                        <img
                          src={getImageUrl(item.images && item.images[0])}
                          alt=""
                          className="w-12 h-12 object-contain rounded border border-gray-200 p-0.5 shrink-0"
                          onError={(e) => {
                            e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-800 truncate group-hover:text-[#ee4d2d] transition-colors">
                            {item.name}
                          </p>
                          <p className="font-bold text-[#ee4d2d] mt-0.5">{item.discountPrice ? Number(item.discountPrice).toLocaleString("vi-VN") : 0} ₫</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Frequently Bought Together / Suggested Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-8 bg-white p-6 rounded-xl shadow-xs border border-gray-100">
            <h3 className="font-bold text-gray-800 text-base mb-4">Sản phẩm thường mua cùng</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.map((item) => (
                <Link
                  key={item._id}
                  to={`/product/${item._id}`}
                  className="bg-gray-50 rounded-xl p-3 border border-gray-100 hover:shadow-md transition-shadow group flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full h-36 bg-white rounded-lg overflow-hidden flex items-center justify-center p-2 border border-gray-100 mb-2">
                      <img
                        src={getImageUrl(item.images && item.images[0])}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                        }}
                      />
                    </div>
                    <h4 className="font-bold text-xs text-gray-800 line-clamp-2 group-hover:text-[#ee4d2d] transition-colors">
                      {item.name}
                    </h4>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-200/60 flex items-center justify-between">
                    <span className="font-bold text-[#ee4d2d] text-sm">{item.discountPrice ? Number(item.discountPrice).toLocaleString("vi-VN") : 0} ₫</span>
                    <span className="text-[10px] text-gray-500 bg-white px-2 py-0.5 rounded border border-gray-200">
                      Xem ngay
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
