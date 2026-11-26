import React, { useState } from "react";
import { AiOutlineEye, AiOutlineEyeInvisible } from "../../Assests/phosphorIcons";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { getErrorMessage, server } from "../../server";
import { toast } from "react-toastify";
import { RxAvatar } from "../../Assests/phosphorIcons";
import ShopeeAuthHeader from "../Layout/ShopeeAuthHeader";
import ShopeeAuthFooter from "../Layout/ShopeeAuthFooter";
import { FaStore, FaHandshake, FaBullhorn } from "react-icons/fa";

const ShopCreate = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [shopImage, setShopImage] = useState(null);
  const [taxCode, setTaxCode] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!avatar) {
      toast.error("Vui lòng tải lên logo / ảnh đại diện cho Cửa hàng!");
      return;
    }
    if (!shopImage) {
      toast.error("Vui lòng tải lên hình ảnh cửa hàng để admin xác minh!");
      return;
    }

    const config = { headers: { "Content-Type": "multipart/form-data" } };
    const newForm = new FormData();
    newForm.append("file", avatar);
    newForm.append("shopImage", shopImage);
    newForm.append("name", name);
    newForm.append("email", email);
    newForm.append("password", password);
    newForm.append("address", address);
    newForm.append("phoneNumber", phoneNumber);
    newForm.append("taxCode", taxCode);

    axios
      .post(`${server}/shop/create-shop`, newForm, config)
      .then((res) => {
        toast.success(res.data.message);
        setName("");
        setEmail("");
        setPassword("");
        setAvatar(null);
        setShopImage(null);
        setTaxCode("");
        setAddress("");
        setPhoneNumber("");

        setTimeout(() => {
          navigate("/shop-login");
        }, 2500);
      })
      .catch((error) => {
        toast.error(getErrorMessage(error));
      });
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    setAvatar(file);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#f5f5f5] font-sans">
      {/* Shopee Auth Top Bar */}
      <ShopeeAuthHeader title="Trở thành Người bán Shopee" />

      {/* Main Red Hero Container */}
      <div className="w-full bg-[#ee4d2d] bg-gradient-to-r from-[#f53d2d] via-[#ee4d2d] to-[#ff5722] py-10 md:py-16 px-4 flex items-center justify-center flex-grow min-h-[620px]">
        <div className="max-w-[1060px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Shopee Seller Registration Branding */}
          <div className="lg:col-span-6 hidden lg:flex flex-col items-center justify-center text-white text-center pr-6">
            <div className="w-36 h-36 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border-4 border-white/20 shadow-2xl mb-6">
              <FaStore className="text-6xl text-white drop-shadow-md" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight drop-shadow-sm">
              Đăng Ký Cửa Hàng Bán Hàng
            </h1>
            <p className="text-base font-medium text-white/90 max-w-[440px] mt-3 leading-relaxed">
              Mở gian hàng Shopee hoàn toàn miễn phí, tiếp cận triệu khách hàng và tận hưởng siêu nhiều ưu đãi vận chuyển!
            </p>

            {/* Highlights */}
            <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-[420px] text-xs text-white/90">
              <div className="bg-white/10 p-3 rounded border border-white/10 flex items-center gap-3">
                <FaHandshake className="text-xl text-yellow-300 shrink-0" />
                <div className="text-left">
                  <div className="font-bold">Đồng Hành 24/7</div>
                  <div className="text-[10px] text-white/80">Hỗ trợ chăm sóc gian hàng</div>
                </div>
              </div>
              <div className="bg-white/10 p-3 rounded border border-white/10 flex items-center gap-3">
                <FaBullhorn className="text-xl text-yellow-300 shrink-0" />
                <div className="text-left">
                  <div className="font-bold">Quảng Bá Miễn Phí</div>
                  <div className="text-[10px] text-white/80">Voucher & Flash Sale sàn</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: White Seller Signup Card */}
          <div className="lg:col-span-6 w-full">
            <div className="bg-white rounded-sm shadow-2xl p-6 sm:p-8 w-full max-w-[480px] mx-auto relative overflow-hidden">
              
              {/* Badge Header */}
              <div className="inline-block bg-orange-100 text-[#ee4d2d] text-xs font-bold px-2.5 py-1 rounded-full mb-3">
                Đăng ký Người bán mới
              </div>

              {/* Title */}
              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Đăng ký Cửa hàng Shopee
              </h2>

              <form className="space-y-3" onSubmit={handleSubmit}>
                {/* Shop Name */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tên cửa hàng / Shop Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="VD: Shop Thời Trang Shopee"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                  />
                </div>

                {/* Phone & Email (2-col on desktop) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Số điện thoại *
                    </label>
                    <input
                      type="number"
                      name="phone-number"
                      required
                      placeholder="0987654321"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Địa chỉ email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      placeholder="shop@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                    />
                  </div>
                </div>

                {/* Shop address */}
                <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Địa chỉ lấy hàng *
                    </label>
                    <input
                      type="text"
                      name="address"
                      required
                      placeholder="Số nhà, Đường, Quận/Huyện, TP"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                    />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Mã số thuế *
                  </label>
                  <input
                    type="text"
                    name="taxCode"
                    required
                    maxLength={30}
                    value={taxCode}
                    onChange={(e) => setTaxCode(e.target.value)}
                    placeholder="Nhập mã số thuế của hộ kinh doanh/doanh nghiệp"
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Mật khẩu *
                  </label>
                  <div className="relative">
                    <input
                      type={visible ? "text" : "password"}
                      name="password"
                      autoComplete="new-password"
                      required
                      placeholder="Mật khẩu bảo mật"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setVisible(!visible)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                    >
                      {visible ? (
                        <AiOutlineEye size={18} />
                      ) : (
                        <AiOutlineEyeInvisible size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Avatar / Logo File Upload */}
                <div className="pt-1">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Logo / Ảnh đại diện Cửa hàng *
                  </label>
                  <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-sm border border-dashed border-gray-300">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 border border-gray-300 flex items-center justify-center shrink-0">
                      {avatar ? (
                        <img
                          src={URL.createObjectURL(avatar)}
                          alt="Shop Logo"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <RxAvatar className="h-6 w-6 text-gray-400" />
                      )}
                    </div>
                    <label
                      htmlFor="file-input"
                      className="flex-1 cursor-pointer bg-white border border-gray-300 hover:bg-gray-100 px-3 py-1.5 rounded text-xs font-medium text-gray-700 text-center shadow-2xs transition"
                    >
                      <span>{avatar ? avatar.name : "Tải tệp logo Shop (.jpg, .png)"}</span>
                      <input
                        type="file"
                        name="avatar"
                        id="file-input"
                        accept=".jpg,.jpeg,.png"
                        onChange={handleFileInputChange}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-1">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Hình ảnh cửa hàng để xác minh *
                  </label>
                  <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-sm border border-dashed border-gray-300">
                    <div className="w-16 h-12 rounded overflow-hidden bg-gray-200 border border-gray-300 flex items-center justify-center shrink-0">
                      {shopImage ? (
                        <img
                          src={URL.createObjectURL(shopImage)}
                          alt="Ảnh cửa hàng"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FaStore className="text-gray-400" />
                      )}
                    </div>
                    <label
                      htmlFor="shop-image-input"
                      className="flex-1 cursor-pointer bg-white border border-gray-300 hover:bg-gray-100 px-3 py-1.5 rounded text-xs font-medium text-gray-700 text-center shadow-2xs transition"
                    >
                      <span>
                        {shopImage
                          ? shopImage.name
                          : "Tải ảnh mặt tiền hoặc không gian cửa hàng"}
                      </span>
                      <input
                        type="file"
                        name="shopImage"
                        id="shop-image-input"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={(e) => setShopImage(e.target.files[0] || null)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Ảnh sẽ được lưu trên Cloudinary và chỉ dùng cho quá trình xét duyệt.
                  </p>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#ee4d2d] hover:bg-[#f05333] active:bg-[#e03c1c] text-white py-3 rounded-sm text-sm font-bold uppercase tracking-wider shadow-sm transition duration-200"
                  >
                    ĐĂNG KÝ CỬA HÀNG Miễn Phí
                  </button>
                </div>

                {/* Terms Disclaimer */}
                <p className="text-[11px] text-gray-400 text-center mt-3 leading-tight">
                  Bằng việc hoàn tất đăng ký, bạn đồng ý với Shopee Kênh Người Bán về{" "}
                  <a href="https://shopee.vn/legaldoc/termsOfService" target="_blank" rel="noopener noreferrer" className="text-[#ee4d2d] hover:underline">
                    Điều khoản người bán Shopee
                  </a>
                </p>

                {/* Bottom Navigation Links */}
                <div className="text-center pt-3 text-xs text-gray-500 border-t border-gray-100 mt-3 space-y-1.5">
                  <div>
                    <span>Đã có tài khoản Cửa hàng?</span>{" "}
                    <Link
                      to="/shop-login"
                      className="text-[#ee4d2d] font-bold hover:underline"
                    >
                      Đăng nhập Kênh Người Bán
                    </Link>
                  </div>
                  <div>
                    <span>Bạn muốn mua sắm?</span>{" "}
                    <Link
                      to="/sign-up"
                      className="text-gray-700 font-bold hover:underline"
                    >
                      Đăng ký tài khoản Người Mua
                    </Link>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Shopee Auth Footer */}
      <ShopeeAuthFooter />
    </div>
  );
};

export default ShopCreate;
