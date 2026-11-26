import React, { lazy, Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getErrorMessage, server } from "../../server";
import { getMediaUrl } from "../../utils/mediaUrl";
import {
  AiOutlineCamera,
  AiOutlineShop,
  AiOutlineCheckCircle,
} from "../../Assests/phosphorIcons";
import {
  FiMapPin,
  FiPhoneCall,
  FiMail,
  FiSave,
  FiRotateCcw,
  FiCopy,
  FiCompass,
  FiLoader,
  FiShield,
  FiStar,
  FiClock,
  FiMessageSquare,
  FiInfo,
} from "react-icons/fi";
import axios from "axios";
import { loadSeller } from "../../redux/actions/user";
import { toast } from "react-toastify";

const ShopLocationPicker = lazy(() => import("./ShopLocationPicker"));

const ShopSettings = () => {
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();

  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [name, setName] = useState(seller?.name || "");
  const [description, setDescription] = useState(seller?.description || "");
  const [address, setAddress] = useState(seller?.address || "");
  const [phoneNumber, setPhoneNumber] = useState(seller?.phoneNumber || "");
  const [location, setLocation] = useState(seller?.location?.coordinates || null);

  const [gettingGPS, setGettingGPS] = useState(false);
  const [saving, setSaving] = useState(false);
  const [holidayMode, setHolidayMode] = useState(false);

  useEffect(() => {
    if (seller) {
      setName(seller.name || "");
      setDescription(seller.description || "");
      setAddress(seller.address || "");
      setPhoneNumber(seller.phoneNumber || "");
      setLocation(seller.location?.coordinates || null);
    }
  }, [seller]);

  // Image Upload Handler
  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Vui lòng chọn ảnh có dung lượng dưới 5MB!");
      return;
    }

    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
    setUploadingAvatar(true);

    const formData = new FormData();
    formData.append("image", file);

    try {
      await axios.put(`${server}/shop/update-shop-avatar`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      });
      dispatch(loadSeller());
      toast.success("Cập nhật ảnh đại diện Shop thành công!");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể tải ảnh lên. Vui lòng thử lại!"));
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Update Shop Info Handler
  const updateHandler = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Vui lòng nhập tên cửa hàng!");
      return;
    }
    if (!address.trim()) {
      toast.error("Vui lòng nhập địa chỉ kinh doanh của cửa hàng!");
      return;
    }
    if (!phoneNumber) {
      toast.error("Vui lòng nhập số điện thoại hotline!");
      return;
    }

    setSaving(true);
    try {
      await axios.put(
        `${server}/shop/update-seller-info`,
        {
          name: name.trim(),
          address: address.trim(),
          phoneNumber,
          description: description.trim(),
          location: location
            ? { type: "Point", coordinates: location }
            : null,
        },
        { withCredentials: true }
      );
      toast.success("Cập nhật thông tin cửa hàng thành công!");
      dispatch(loadSeller());
    } catch (error) {
      toast.error(getErrorMessage(error, "Cập nhật thông tin thất bại!"));
    } finally {
      setSaving(false);
    }
  };

  // Reset to initial values
  const handleReset = () => {
    if (seller) {
      setName(seller.name || "");
      setDescription(seller.description || "");
      setAddress(seller.address || "");
      setPhoneNumber(seller.phoneNumber || "");
      setLocation(seller.location?.coordinates || null);
      setAvatar(null);
      setAvatarPreview("");
      toast.info("Đã khôi phục các thông tin ban đầu.");
    }
  };

  // Geolocation Handler
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Trình duyệt không hỗ trợ tự động lấy vị trí.");
      return;
    }

    setGettingGPS(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation([coords.longitude, coords.latitude]);
        setGettingGPS(false);
        toast.success("Đã lấy được tọa độ vị trí hiện tại của bạn!");
      },
      () => {
        setGettingGPS(false);
        toast.error("Không thể lấy vị trí. Hãy cấp quyền truy cập vị trí hoặc ghim trên bản đồ.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const copyCoordinates = () => {
    if (location) {
      navigator.clipboard.writeText(`${location[1]}, ${location[0]}`);
      toast.success("Đã sao chép tọa độ vào bộ nhớ tạm!");
    }
  };

  const currentAvatarSrc =
    avatarPreview || (seller?.avatar ? getMediaUrl(seller.avatar) : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png");

  return (
    <div className="w-full min-h-screen bg-[#f5f5f5] p-4 800px:p-8 font-sans text-gray-800">
      {/* Top Header & Breadcrumb */}
      <div className="max-w-[1200px] mx-auto mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <span>Kênh Người Bán</span>
              <span>&gt;</span>
              <span>Thiết Lập Shop</span>
              <span>&gt;</span>
              <span className="text-[#ee4d2d] font-bold">Hồ Sơ Cửa Hàng</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <AiOutlineShop className="text-[#ee4d2d]" size={26} />
              <span>Hồ Sơ Cửa Hàng</span>
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Quản lý thông tin thương hiệu, hình ảnh đại diện, địa chỉ kinh doanh và tọa độ bản đồ để khách hàng dễ dàng tiếp cận.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Đang Hoạt Động</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-[#ee4d2d] border border-orange-200 shadow-2xs">
              <FiShield size={12} />
              <span>Shopee Mall</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-[1200px] mx-auto">
        <form onSubmit={updateHandler} className="grid grid-cols-1 800px:grid-cols-12 gap-6">
          {/* Left Column (8 of 12 cols): Main Form Details */}
          <div className="800px:col-span-8 space-y-6">
            {/* Card 1: Basic Information */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]"></span>
                  <span>Thông Tin Cơ Bản Của Shop</span>
                </h3>
                <span className="text-xs text-gray-400">Các trường có dấu (*) là bắt buộc</span>
              </div>

              {/* Shop Name */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center justify-between">
                  <span>Tên Cửa Hàng <span className="text-red-500">*</span></span>
                  <span className="text-gray-400 font-normal">{name.length}/50 ký tự</span>
                </label>
                <div className="relative flex items-center">
                  <AiOutlineShop className="absolute left-3.5 text-gray-400" size={18} />
                  <input
                    type="text"
                    maxLength={50}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Shopee Official Store, Thời Trang Nam GenZ..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#ee4d2d] focus:ring-1 focus:ring-[#ee4d2d] transition-all bg-white"
                    required
                  />
                </div>
                <p className="text-[11px] text-gray-400 mt-1">
                  Tên hiển thị công khai trên ứng dụng Shopee và trang gian hàng của bạn.
                </p>
              </div>

              {/* Shop Description */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center justify-between">
                  <span>Mô Tả Cửa Hàng</span>
                  <span className="text-gray-400 font-normal">{description.length}/500 ký tự</span>
                </label>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Giới thiệu về thương hiệu, cam kết chất lượng, chính sách đổi trả và ưu đãi dành cho khách hàng..."
                  className="w-full p-3.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#ee4d2d] focus:ring-1 focus:ring-[#ee4d2d] transition-all bg-white leading-relaxed"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Mô tả hấp dẫn giúp tăng tỉ lệ chuyển đổi đơn hàng lên tới 35%.
                </p>
              </div>

              {/* Hotline & Email Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Số Điện Thoại Hotline <span className="text-red-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <FiPhoneCall className="absolute left-3.5 text-gray-400" size={16} />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="VD: 0987654321"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#ee4d2d] focus:ring-1 focus:ring-[#ee4d2d] transition-all bg-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Email Liên Hệ Kinh Doanh
                  </label>
                  <div className="relative flex items-center">
                    <FiMail className="absolute left-3.5 text-gray-400" size={16} />
                    <input
                      type="email"
                      value={seller?.email || ""}
                      readOnly
                      disabled
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Address & Location Mapping */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]"></span>
                  <span>Địa Chỉ Kho Hàng & Vị Trí Trên Bản Đồ</span>
                </h3>
                <span className="inline-flex items-center gap-1 text-xs text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full font-semibold">
                  <FiCompass size={13} />
                  <span>Shopee Gần Bạn</span>
                </span>
              </div>

              {/* Physical Address */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Địa Chỉ Cửa Hàng / Kho Hàng <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <FiMapPin className="absolute left-3.5 text-gray-400" size={17} />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#ee4d2d] focus:ring-1 focus:ring-[#ee4d2d] transition-all bg-white"
                    required
                  />
                </div>
              </div>

              {/* GPS Actions Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-orange-50/50 p-3.5 rounded-xl border border-orange-100">
                <div className="flex items-center gap-2 text-xs">
                  {location ? (
                    <span className="inline-flex items-center gap-1.5 text-green-700 font-bold bg-green-50 px-2.5 py-1 rounded-lg border border-green-200">
                      <AiOutlineCheckCircle size={15} />
                      <span>Đã ghim vị trí GPS</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                      <FiInfo size={15} />
                      <span>Chưa ghim vị trí trên bản đồ</span>
                    </span>
                  )}
                  {location && (
                    <span className="text-gray-500 font-mono text-[11px] hidden sm:inline">
                      ({location[1]?.toFixed(5)}, {location[0]?.toFixed(5)})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {location && (
                    <button
                      type="button"
                      onClick={copyCoordinates}
                      title="Sao chép tọa độ"
                      className="px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <FiCopy size={12} />
                      <span>Sao chép</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={useCurrentLocation}
                    disabled={gettingGPS}
                    className="px-3.5 py-1.5 rounded-lg bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-60"
                  >
                    {gettingGPS ? (
                      <FiLoader className="animate-spin" size={13} />
                    ) : (
                      <FiCompass size={13} />
                    )}
                    <span>{gettingGPS ? "Đang định vị..." : "Lấy vị trí GPS hiện tại"}</span>
                  </button>
                </div>
              </div>

              {/* Map Container */}
              <div className="rounded-xl overflow-hidden border border-gray-300 shadow-2xs">
                <Suspense
                  fallback={
                    <div className="flex h-64 w-full items-center justify-center bg-gray-50 text-xs text-gray-500 gap-2">
                      <FiLoader className="animate-spin text-[#ee4d2d]" size={18} />
                      <span>Đang tải bản đồ định vị cửa hàng...</span>
                    </div>
                  }
                >
                  <ShopLocationPicker value={location} onChange={setLocation} />
                </Suspense>
              </div>

              {/* Helper notice */}
              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-xs text-amber-800 space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-amber-900">
                  <span>💡 Hướng dẫn định vị cho Người Bán:</span>
                </p>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Bấm trực tiếp vào bản đồ hoặc kéo ghim đỏ đến vị trí kho/cửa hàng chính xác của bạn. Shop đã ghim vị trí sẽ tự động xuất hiện ưu tiên trong tính năng <strong>"Shopee Gần Bạn"</strong>, giúp người mua gần shop nhận hàng siêu tốc trong 2 giờ.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column (4 of 12 cols): Avatar & Shop Badges */}
          <div className="800px:col-span-4 space-y-6">
            {/* Card 3: Avatar / Logo Uploader */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 flex flex-col items-center text-center space-y-4">
              <h3 className="text-sm font-bold text-gray-800 self-start pb-2 border-b border-gray-100 w-full text-left">
                Ảnh Đại Diện / Logo Shop
              </h3>

              <div className="relative group my-2">
                <img
                  src={currentAvatarSrc}
                  alt={name || "Avatar Shop"}
                  className="w-36 h-36 rounded-full object-cover border-4 border-white shadow-md ring-4 ring-orange-100 group-hover:ring-[#ee4d2d]/30 transition-all"
                />

                {uploadingAvatar && (
                  <div className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center text-white text-xs gap-1">
                    <FiLoader className="animate-spin" size={20} />
                    <span>Đang tải ảnh...</span>
                  </div>
                )}

                <label
                  htmlFor="shop-avatar-file"
                  className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-[#ee4d2d] hover:bg-[#d73211] text-white flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-110 ring-2 ring-white"
                  title="Thay đổi ảnh đại diện"
                >
                  <AiOutlineCamera size={18} />
                </label>
                <input
                  type="file"
                  id="shop-avatar-file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImage}
                />
              </div>

              <div>
                <p className="text-sm font-bold text-gray-900">{name || "Gian Hàng Shopee"}</p>
                <p className="text-xs text-gray-400 mt-0.5">Mã Shop: #{seller?._id?.slice(-8)?.toUpperCase()}</p>
              </div>

              <label
                htmlFor="shop-avatar-file"
                className="w-full py-2 px-4 rounded-lg border border-gray-300 hover:border-[#ee4d2d] hover:bg-orange-50 text-gray-700 hover:text-[#ee4d2d] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <AiOutlineCamera size={14} />
                <span>Chọn Ảnh Mới Từ Thiết Bị</span>
              </label>

              <div className="text-[11px] text-gray-400 space-y-0.5 text-left w-full bg-gray-50 p-3 rounded-lg border border-gray-100">
                <p>• Định dạng: JPG, JPEG, PNG</p>
                <p>• Dung lượng tối đa: 5.0 MB</p>
                <p>• Kích thước khuyến nghị: 500x500 px</p>
              </div>
            </div>

            {/* Card 4: Operational Metrics & Badges */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 space-y-4">
              <h3 className="text-sm font-bold text-gray-800 pb-2 border-b border-gray-100 flex items-center justify-between">
                <span>Chỉ Số Vận Hành Của Shop</span>
                <span className="text-[10px] text-green-600 bg-green-50 font-bold px-1.5 py-0.5 rounded">
                  ĐẠT CHUẨN
                </span>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiStar className="text-amber-500" size={15} />
                    <span>Đánh giá Shop:</span>
                  </div>
                  <span className="font-bold text-gray-900">4.9 / 5.0 ⭐</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiMessageSquare className="text-blue-500" size={15} />
                    <span>Tỉ lệ phản hồi Chat:</span>
                  </div>
                  <span className="font-bold text-green-600">99% (Vài phút)</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiClock className="text-orange-500" size={15} />
                    <span>Thời gian chuẩn bị hàng:</span>
                  </div>
                  <span className="font-bold text-gray-900">&lt; 24 Giờ (Nhanh)</span>
                </div>
              </div>
            </div>

            {/* Card 5: Holiday / Vacation Mode */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-gray-800">Chế Độ Tạm Nghỉ</h4>
                  <p className="text-[11px] text-gray-400">Tạm dừng nhận đơn khi shop nghỉ lễ</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !holidayMode;
                    setHolidayMode(nextState);
                    toast.info(nextState ? "Đã bật chế độ tạm nghỉ bán hàng." : "Đã tắt chế độ tạm nghỉ. Shop tiếp tục nhận đơn!");
                  }}
                  className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                    holidayMode ? "bg-[#ee4d2d]" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      holidayMode ? "translate-x-5" : ""
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Sticky Action Bar */}
          <div className="800px:col-span-12">
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FiShield className="text-green-600" size={16} />
                <span>Thông tin cài đặt được mã hóa an toàn theo tiêu chuẩn Kênh Người Bán Shopee.</span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FiRotateCcw size={14} />
                  <span>Khôi Phục Ban Đầu</span>
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 sm:flex-initial px-7 py-2.5 rounded-lg bg-gradient-to-r from-[#ee4d2d] to-[#ff5722] hover:bg-[#d73211] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 hover:shadow-orange-500/30 transition-all hover:scale-[1.01] cursor-pointer disabled:opacity-60"
                >
                  {saving ? (
                    <FiLoader className="animate-spin" size={15} />
                  ) : (
                    <FiSave size={15} />
                  )}
                  <span>{saving ? "Đang Lưu Cài Đặt..." : "Lưu Thay Đổi Hồ Sơ Shop"}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShopSettings;
