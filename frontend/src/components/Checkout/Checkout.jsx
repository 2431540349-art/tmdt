import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { server, backend_url } from "../../server";
import { toast } from "react-toastify";
import {
  FiMapPin,
  FiTruck,
  FiTag,
  FiCheckCircle,
  FiEdit,
  FiChevronRight,
  FiCreditCard,
  FiInfo,
} from "../../Assests/phosphorIcons";
import { FaPaypal } from "react-icons/fa";
import { safeGetItem, safeSetItem } from "../../utils/storageHelper";

const Checkout = () => {
  const { user } = useSelector((state) => state.user);
  const { cart: reduxCart } = useSelector((state) => state.cart);
  const savedSelectedCart = safeGetItem("selectedCartItems");
  const cart = (savedSelectedCart && JSON.parse(savedSelectedCart).length > 0)
    ? JSON.parse(savedSelectedCart)
    : reduxCart;
  const navigate = useNavigate();

  // Recipient / Shipping State (Editable!)
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [address1, setAddress1] = useState("");
  const [openAddressModal, setOpenAddressModal] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [couponCodeData, setCouponCodeData] = useState(null);
  const [discountPrice, setDiscountPrice] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("COD"); // 'COD' | 'CARD' | 'PAYPAL' | 'VNPAY' | 'MOMO'
  const [showAllPaymentMethods, setShowAllPaymentMethods] = useState(false);
  const [useCoins, setUseCoins] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (user) {
      setRecipientName(user.name ? String(user.name) : "");
      setRecipientPhone(user.phoneNumber ? String(user.phoneNumber) : "");
      if (user.addresses && user.addresses.length > 0) {
        const primary = user.addresses[0];
        setAddress1(
          primary.address ||
          [primary.address1, primary.address2, primary.city].filter(Boolean).join(", ")
        );
      }
    }
  }, [user]);

  // Robust Image URL Helper (fixes broken product images 100%)
  const getImageUrl = (item) => {
    if (!item) return "https://via.placeholder.com/150";
    let img = item.images && item.images[0];
    if (!img) return "https://via.placeholder.com/150";
    if (typeof img === "object" && img !== null) {
      img = img.url || img.public_id || "";
    }
    if (typeof img === "string" && img.length > 0) {
      if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
        return img;
      }
      const cleanPath = img.replace(/^\/+/, "");
      return `${backend_url}${cleanPath}`;
    }
    return "https://via.placeholder.com/150";
  };

  // Calculations
  const subTotalPrice = cart
    ? cart.reduce((acc, item) => acc + item.qty * item.discountPrice, 0)
    : 0;

  const originalTotalPrice = cart
    ? cart.reduce((acc, item) => acc + item.qty * (item.originalPrice || item.discountPrice * 1.2), 0)
    : 0;

  const productSavings = Math.max(0, originalTotalPrice - subTotalPrice);

  const rawShippingFee = 37700;
  const shippingDiscount = 37700; // Free shipping promo
  const effectiveShipping = Math.max(0, rawShippingFee - shippingDiscount);

  const coinDiscount = useCoins
    ? Math.min(2200, Math.max(0, subTotalPrice + effectiveShipping - (discountPrice || 0)))
    : 0;

  const totalPrice = Math.max(
    0,
    subTotalPrice + effectiveShipping - (discountPrice || 0) - coinDiscount
  );

  const totalSaved = productSavings + shippingDiscount + (discountPrice || 0) + coinDiscount;

  const formatVND = (amount) => {
    return Number(amount || 0).toLocaleString("vi-VN") + " ₫";
  };

  // Coupon Submission
  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    if (!String(couponCode || "").trim()) return;

    try {
      const res = await axios.get(`${server}/coupon/get-coupon-value/${couponCode}`);
      const coupon = res.data.couponCode;

      if (coupon) {
        const couponShopId = String(coupon.shopId?._id || coupon.shopId);
        const eligibleItems = cart
          ? cart.filter((item) => {
              const itemShopId = String(item.shopId?._id || item.shopId);
              const productId = item.productId || item._id;
              return (
                itemShopId === couponShopId &&
                (!coupon.selectedProduct ||
                  String(productId) === String(coupon.selectedProduct))
              );
            })
          : [];
        if (eligibleItems.length === 0) {
          toast.error("Mã giảm giá không áp dụng cho sản phẩm trong giỏ!");
          setCouponCode("");
        } else {
          const eligiblePrice = eligibleItems.reduce(
            (acc, item) => acc + item.qty * item.discountPrice,
            0
          );
          if (coupon.minAmount && eligiblePrice < coupon.minAmount) {
            toast.error("Đơn hàng chưa đạt giá trị tối thiểu của mã giảm giá!");
            setCouponCode("");
            return;
          }
          const discountVal = Math.min(
            (eligiblePrice * coupon.value) / 100,
            coupon.maxAmount || Infinity
          );
          setDiscountPrice(discountVal);
          setCouponCodeData(coupon);
          toast.success("Áp dụng voucher thành công!");
          setCouponCode("");
        }
      } else {
        toast.error("Mã giảm giá không tồn tại!");
        setCouponCode("");
      }
    } catch (error) {
      toast.error("Mã giảm giá không hợp lệ!");
    }
  };

  // Order Submit (Submit Order Button "Đặt hàng")
  const handleOrderSubmit = async () => {
    const rName = String(recipientName || "").trim();
    const rPhone = String(recipientPhone || "").trim();
    const rAddr = String(address1 || "").trim();

    if (!rName) {
      toast.error("Vui lòng nhập tên người nhận hàng!");
      setOpenAddressModal(true);
      return;
    }
    if (!rPhone) {
      toast.error("Vui lòng nhập số điện thoại nhận hàng!");
      setOpenAddressModal(true);
      return;
    }
    if (!rAddr) {
      toast.error("Vui lòng nhập địa chỉ giao hàng chi tiết!");
      setOpenAddressModal(true);
      return;
    }

    const shippingAddress = {
      name: rName,
      phoneNumber: rPhone,
      address: rAddr,
    };

    const orderData = {
      cart,
      totalPrice,
      subTotalPrice,
      shipping: effectiveShipping,
      shippingPrice: effectiveShipping,
      couponDiscount: discountPrice || 0,
      coinDiscount,
      couponCode: couponCodeData?.name || "",
      discountPrice: (discountPrice || 0) + coinDiscount,
      shippingAddress,
      paymentMethod,
      user: {
        ...user,
        name: rName,
        phoneNumber: rPhone,
      },
    };

    safeSetItem("latestOrder", orderData);

    if (paymentMethod === "COD") {
      try {
        const config = {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        };
        const orderPayload = {
          cart,
          shippingAddress,
          user: { ...user, name: rName, phoneNumber: rPhone },
          totalPrice,
          shippingPrice: effectiveShipping,
          couponDiscount: discountPrice || 0,
          coinDiscount,
          couponCode: couponCodeData?.name || "",
          paymentInfo: { type: "Cash On Delivery" },
        };
        await axios.post(`${server}/order/create-order`, orderPayload, config);
        toast.success("Đặt hàng thành công!");
        localStorage.removeItem("selectedCartItems");
        localStorage.setItem("latestOrder", JSON.stringify([]));
        window.location.href = "/order/success";
      } catch (error) {
        toast.error(error?.response?.data?.message || "Đặt hàng thất bại!");
      }
    } else {
      navigate("/payment");
    }
  };

  return (
    <div className="w-full bg-[#f5f5f5] min-h-screen pb-28 pt-3 text-gray-800 font-sans">
      <div className="max-w-[800px] mx-auto px-2 sm:px-4 space-y-3">
        {/* Top Header Bar */}
        <div className="bg-white rounded-lg p-3 shadow-xs flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(-1)}
              className="text-gray-600 hover:text-[#ee4d2d] transition"
            >
              <span className="text-xl font-bold">←</span>
            </button>
            <h1 className="text-lg font-bold text-gray-800">Thanh toán</h1>
          </div>
          <span className="text-xs text-gray-500 font-medium">Shopee Checkout</span>
        </div>

        {/* 1. Address Section (Địa chỉ nhận hàng) */}
        <div className="bg-white rounded-lg p-4 shadow-xs border border-gray-100 relative overflow-hidden">
          <div className="h-1 bg-repeat-x bg-[linear-gradient(45deg,#ee4d2d_25%,#fff_25%,#fff_50%,#0055aa_50%,#0055aa_75%,#fff_75%)] bg-[length:32px_4px] absolute top-0 left-0 right-0" />

          <div
            className="flex items-start justify-between cursor-pointer pt-1"
            onClick={() => setOpenAddressModal(true)}
          >
            <div className="flex items-start gap-2.5 flex-1 pr-2">
              <FiMapPin className="text-[#ee4d2d] shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                  Địa chỉ nhận hàng
                </h3>
                <div className="mt-1 text-sm font-semibold text-gray-900 flex items-center gap-2 flex-wrap">
                  <span>{recipientName || "Chưa nhập tên"}</span>
                  <span className="text-gray-400">|</span>
                  <span>{recipientPhone || "Chưa nhập SĐT"}</span>
                </div>
                <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                  {address1 || "Bấm để cập nhật địa chỉ giao hàng..."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[#ee4d2d] hover:underline text-xs font-semibold shrink-0">
              <span>Thay đổi</span>
              <FiChevronRight size={16} />
            </div>
          </div>
        </div>

        {/* 2. Products / Shop Order List Section */}
        <div className="bg-white rounded-lg shadow-xs border border-gray-100 overflow-hidden">
          <div className="p-3 bg-gray-50/70 border-b border-gray-100 flex items-center gap-2">
            <span className="text-sm font-bold text-gray-800">🏪 Kênh Người Bán Shopee</span>
            <span className="bg-[#ee4d2d]/10 text-[#ee4d2d] text-[10px] font-bold px-1.5 py-0.5 rounded">
              Yêu thích+
            </span>
          </div>

          <div className="divide-y divide-gray-100 p-3">
            {cart && cart.length > 0 ? (
              cart.map((item, index) => (
                <div key={index} className="py-3 first:pt-0 last:pb-0 flex gap-3">
                  <img
                    src={getImageUrl(item)}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded border border-gray-200 shrink-0 bg-gray-50"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://via.placeholder.com/150?text=Shopee";
                    }}
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-medium text-gray-800 line-clamp-2 leading-snug">
                        {item.name}
                      </h4>
                      {Object.keys(item.selectedAttributes || {}).length > 0 ? (
                        <p className="text-[11px] text-gray-500 mt-1">
                          {Object.entries(item.selectedAttributes)
                            .map(([name, value]) => `${name}: ${value}`)
                            .join(" • ")}
                        </p>
                      ) : (
                        <p className="text-[11px] text-gray-400 mt-1">Loại: Mặc định</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-bold text-gray-900">
                        {formatVND(item.discountPrice)}
                      </span>
                      <span className="text-xs text-gray-500 font-semibold">x{item.qty}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-gray-400 py-4">Giỏ hàng trống</p>
            )}
          </div>

          <div className="p-3 bg-gray-50/40 border-t border-gray-100 flex justify-between items-center text-xs">
            <span className="text-gray-600">Tổng số tiền ({cart?.length || 0} sản phẩm):</span>
            <span className="font-bold text-[#ee4d2d] text-sm">{formatVND(subTotalPrice)}</span>
          </div>
        </div>

        {/* 3. Shipping Method Card (Phương thức vận chuyển) */}
        <div className="bg-white rounded-lg p-4 shadow-xs border border-gray-100 space-y-3">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <h3 className="text-sm font-bold text-gray-800">Phương thức vận chuyển</h3>
            <span className="text-xs text-gray-500 flex items-center cursor-pointer hover:text-[#ee4d2d]">
              Xem tất cả <FiChevronRight size={14} />
            </span>
          </div>

          <div className="border border-[#00bfa5]/40 bg-[#f4fbf9] p-3 rounded-md flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FiTruck className="text-[#00bfa5]" size={16} />
                <span className="text-xs font-bold text-gray-800">15 Thg 9 - 18 Thg 9</span>
                <span className="bg-[#00bfa5] text-white text-[10px] font-bold px-1.5 py-0.2 rounded">
                  Nhanh
                </span>
              </div>
              <p className="text-[11px] text-gray-500">Đơn vị vận chuyển uy tín Shopee Express</p>
            </div>
            <div className="text-right">
              <span className="line-through text-[11px] text-gray-400 mr-1">{formatVND(rawShippingFee)}</span>
              <span className="text-xs font-bold text-[#00bfa5]">Miễn Phí 🎟️</span>
            </div>
          </div>

          <div className="text-[11px] text-gray-500 space-y-1 pt-1">
            <p>• Nhận tối đa <span className="font-semibold text-gray-700">15.000 ₫</span> nếu đơn hàng giao trễ</p>
            <p className="flex items-center gap-1">
              • Được đồng kiểm khi nhận hàng <FiInfo className="text-gray-400" size={12} />
            </p>
          </div>
        </div>

        {/* 4. Voucher & Shopee Xu Card */}
        <div className="bg-white rounded-lg p-4 shadow-xs border border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiTag className="text-[#ee4d2d]" size={18} />
              <span className="text-sm font-bold text-gray-800">Shopee Voucher</span>
            </div>
            <span className="text-xs text-[#00bfa5] font-semibold border border-[#00bfa5] px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer">
              Miễn Phí Vận Chuyển <FiChevronRight size={14} />
            </span>
          </div>

          {/* Custom Voucher Input */}
          <form onSubmit={handleCouponSubmit} className="flex gap-2 pt-1">
            <input
              type="text"
              placeholder="Nhập mã Shopee Voucher..."
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-xs outline-none focus:border-[#ee4d2d]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-bold rounded transition"
            >
              Áp dụng
            </button>
          </form>

          {/* ShopeeVIP Banner */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-2.5 rounded-md border border-amber-200/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="bg-amber-500 text-white font-black text-[9px] px-1 py-0.5 rounded">VIP</span>
              <span className="text-gray-700">Đăng ký và <span className="font-bold text-[#ee4d2d]">tiết kiệm đến 11,6k ₫</span> ngay!</span>
            </div>
            <span className="text-[11px] font-semibold text-[#ee4d2d]">Khám phá &gt;</span>
          </div>

          {/* Shopee Xu Switch */}
          <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-amber-500 font-bold text-sm">🪙</span>
              <span className="font-semibold text-gray-700">Dùng 2.200 Shopee Xu</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={useCoins}
                onChange={() => setUseCoins(!useCoins)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#ee4d2d]"></div>
            </label>
          </div>
        </div>

        {/* 5. Payment Methods Section (Phương thức thanh toán) */}
        <div className="bg-white rounded-lg p-4 shadow-xs border border-gray-100 space-y-3">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-gray-800">Phương thức thanh toán</h3>
              <span className="bg-orange-50 text-[#ee4d2d] text-[10px] font-bold px-2 py-0.5 rounded border border-[#ee4d2d]/30">
                5 phương thức có sẵn
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAllPaymentMethods(!showAllPaymentMethods)}
              className="text-xs text-[#ee4d2d] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              {showAllPaymentMethods ? "Thu gọn ▲" : "Xem tất cả (5) >"}
            </button>
          </div>

          <div className="space-y-2">
            {/* COD */}
            <div
              className={`p-3 border rounded-md cursor-pointer flex items-center justify-between transition ${
                paymentMethod === "COD" ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"
              }`}
              onClick={() => setPaymentMethod("COD")}
            >
              <div className="flex items-center gap-2.5">
                <FiTruck className="text-[#ee4d2d]" size={18} />
                <div>
                  <span className="text-xs font-semibold text-gray-800">Thanh toán khi nhận hàng (COD)</span>
                  <p className="text-[11px] text-gray-500">Thanh toán tiền mặt cho nhân viên giao hàng</p>
                </div>
              </div>
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                paymentMethod === "COD" ? "border-[#ee4d2d] bg-[#ee4d2d]" : "border-gray-300"
              }`}>
                {paymentMethod === "COD" && <span className="text-white text-[10px] font-bold">✓</span>}
              </div>
            </div>

            {/* MoMo Wallet */}
            <div
              className={`p-3 border rounded-md cursor-pointer transition ${
                paymentMethod === "MOMO" ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"
              }`}
              onClick={() => setPaymentMethod("MOMO")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="bg-[#a50064] text-white font-black text-[10px] px-2 py-1 rounded tracking-wider uppercase shrink-0">
                    MoMo
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-800">Ví điện tử MoMo</span>
                      <span className="bg-[#a50064]/10 text-[#a50064] text-[10px] font-bold px-1.5 py-0.2 rounded">
                        QR / App MoMo
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">Quét mã QR MoMo hoặc thanh toán qua ứng dụng</p>
                  </div>
                </div>

                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  paymentMethod === "MOMO" ? "border-[#ee4d2d] bg-[#ee4d2d]" : "border-gray-300"
                }`}>
                  {paymentMethod === "MOMO" && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
              </div>
            </div>

            {/* VNPay */}
            <div
              className={`p-3 border rounded-md cursor-pointer transition ${
                paymentMethod === "VNPAY" ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"
              }`}
              onClick={() => setPaymentMethod("VNPAY")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-6 flex items-center justify-center bg-white border border-gray-100 rounded px-1 shrink-0">
                    <img
                      src="https://sandbox.vnpayment.vn/paymentv2/Images/brands/logo.svg"
                      alt="VNPAY"
                      className="h-4 object-contain"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-800">Ví VNPAY / Cổng VNPAY</span>
                      <span className="bg-[#005baa]/10 text-[#005baa] text-[10px] font-bold px-1.5 py-0.2 rounded">
                        QR / ATM / Visa
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">Thanh toán qua ứng dụng ngân hàng hoặc thẻ ATM</p>
                  </div>
                </div>

                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  paymentMethod === "VNPAY" ? "border-[#ee4d2d] bg-[#ee4d2d]" : "border-gray-300"
                }`}>
                  {paymentMethod === "VNPAY" && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
              </div>
            </div>

            {/* Extended Methods (PayPal & Stripe) rendered when expanded or selected */}
            {(showAllPaymentMethods || paymentMethod === "PAYPAL" || paymentMethod === "CARD") && (
              <>
                {/* PayPal */}
                <div
                  className={`p-3 border rounded-md cursor-pointer flex items-center justify-between transition ${
                    paymentMethod === "PAYPAL" ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"
                  }`}
                  onClick={() => setPaymentMethod("PAYPAL")}
                >
                  <div className="flex items-center gap-2.5">
                    <FaPaypal className="text-[#003087]" size={18} />
                    <div>
                      <span className="text-xs font-semibold text-gray-800">Ví điện tử PayPal</span>
                      <p className="text-[11px] text-gray-500">Thanh toán quốc tế qua tài khoản PayPal</p>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === "PAYPAL" ? "border-[#ee4d2d] bg-[#ee4d2d]" : "border-gray-300"
                  }`}>
                    {paymentMethod === "PAYPAL" && <span className="text-white text-[10px] font-bold">✓</span>}
                  </div>
                </div>

                {/* Stripe Credit Card */}
                <div
                  className={`p-3 border rounded-md cursor-pointer flex items-center justify-between transition ${
                    paymentMethod === "CARD" ? "border-[#ee4d2d] bg-[#fffcfb]" : "border-gray-200"
                  }`}
                  onClick={() => setPaymentMethod("CARD")}
                >
                  <div className="flex items-center gap-2.5">
                    <FiCreditCard className="text-blue-600" size={18} />
                    <div>
                      <span className="text-xs font-semibold text-gray-800">Thẻ Tín dụng / Thẻ Ghi nợ (Stripe)</span>
                      <p className="text-[11px] text-gray-500">Visa, Mastercard, JCB qua cổng Stripe</p>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === "CARD" ? "border-[#ee4d2d] bg-[#ee4d2d]" : "border-gray-300"
                  }`}>
                    {paymentMethod === "CARD" && <span className="text-white text-[10px] font-bold">✓</span>}
                  </div>
                </div>
              </>
            )}
          </div>

          {!showAllPaymentMethods && paymentMethod !== "PAYPAL" && paymentMethod !== "CARD" && (
            <button
              type="button"
              onClick={() => setShowAllPaymentMethods(true)}
              className="w-full py-2 bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 text-gray-600 text-xs font-semibold rounded text-center transition flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>Xem thêm 2 phương thức khác (PayPal, Thẻ Quốc Tế Stripe)</span>
              <span>↓</span>
            </button>
          )}
        </div>

        {/* 6. Invoice Summary / Payment Details Card (Chi tiết thanh toán) */}
        <div className="bg-white rounded-lg p-4 shadow-xs border border-gray-100 space-y-2.5 text-xs">
          <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">
            Chi tiết thanh toán
          </h3>

          <div className="flex justify-between text-gray-600">
            <span>Tổng tiền hàng</span>
            <span className="font-semibold text-gray-800">{formatVND(subTotalPrice)}</span>
          </div>

          <div className="flex justify-between text-gray-600">
            <span>Tổng tiền phí vận chuyển</span>
            <span className="font-semibold text-gray-800">{formatVND(rawShippingFee)}</span>
          </div>

          {productSavings > 0 && (
            <div className="flex justify-between text-[#ee4d2d]">
              <span>Ưu đãi sản phẩm</span>
              <span>- {formatVND(productSavings)}</span>
            </div>
          )}

          <div className="flex justify-between text-[#ee4d2d]">
            <span>Giảm giá phí vận chuyển</span>
            <span>- {formatVND(shippingDiscount)}</span>
          </div>

          {((discountPrice || 0) + coinDiscount) > 0 && (
            <div className="flex justify-between text-[#ee4d2d]">
              <span>Voucher & Shopee Xu</span>
              <span>- {formatVND((discountPrice || 0) + coinDiscount)}</span>
            </div>
          )}

          <div className="flex justify-between text-sm font-bold text-gray-900 border-t border-gray-100 pt-2">
            <span>Tổng thanh toán</span>
            <span className="text-[#ee4d2d] text-base">{formatVND(totalPrice)}</span>
          </div>

          <p className="text-[11px] text-gray-400 pt-2 leading-tight">
            Nhấn "Đặt hàng" đồng nghĩa với việc bạn đồng ý tuân theo{" "}
            <span className="text-blue-600 underline cursor-pointer">Điều khoản Shopee</span>
          </p>
        </div>
      </div>

      {/* 7. Sticky Bottom Checkout Bar (Thanh đặt hàng cố định) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-2xl">
        <div className="max-w-[800px] mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-600">Tổng cộng</span>
              <span className="text-lg font-bold text-[#ee4d2d]">{formatVND(totalPrice)}</span>
            </div>
            {totalSaved > 0 && (
              <p className="text-[11px] text-[#ee4d2d] font-semibold">
                Tiết kiệm {formatVND(totalSaved)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleOrderSubmit}
            className="bg-[#ee4d2d] hover:bg-[#d73211] active:scale-98 text-white px-8 py-3 rounded-sm font-bold text-sm uppercase tracking-wider shadow-md shadow-[#ee4d2d]/30 transition duration-150 cursor-pointer"
          >
            Đặt hàng
          </button>
        </div>
      </div>

      {/* 8. Address Edit Modal (Modal Cập nhật thông tin người nhận) */}
      {openAddressModal && (
        <div className="fixed inset-0 z-[99999] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-5 space-y-4 relative shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                <FiMapPin className="text-[#ee4d2d]" size={18} />
                Cập nhật địa chỉ nhận hàng
              </h3>
              <button
                type="button"
                onClick={() => setOpenAddressModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setOpenAddressModal(false);
                toast.success("Cập nhật địa chỉ nhận hàng thành công!");
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Tên người nhận <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nhập họ và tên..."
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-xs text-gray-800 outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nhập số điện thoại..."
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-xs text-gray-800 outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Địa chỉ chi tiết (Số nhà, tên đường...) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: Số 55, Đất Thánh..."
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-xs text-gray-800 outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setOpenAddressModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#ee4d2d] hover:bg-[#d73211] text-white rounded text-xs font-bold uppercase tracking-wide cursor-pointer shadow-sm"
                >
                  Lưu địa chỉ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;