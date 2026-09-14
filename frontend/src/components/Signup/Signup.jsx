import React, { useState } from "react";
import { AiOutlineEye, AiOutlineEyeInvisible } from "../../Assests/phosphorIcons";
import { Link, useNavigate } from "react-router-dom";
import { RxAvatar } from "../../Assests/phosphorIcons";
import axios from "axios";
import { getErrorMessage, server } from "../../server";
import { toast } from "react-toastify";
import { FaFacebook } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FiPhone } from "react-icons/fi";
import ShopeeAuthHeader from "../Layout/ShopeeAuthHeader";
import ShopeeAuthFooter from "../Layout/ShopeeAuthFooter";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const navigate = useNavigate();

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    setAvatar(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!avatar) {
      toast.error("Vui lòng tải lên hình ảnh đại diện của bạn!");
      return;
    }

    const config = { headers: { "Content-Type": "multipart/form-data" } };
    const newForm = new FormData();
    newForm.append("file", avatar);
    newForm.append("name", name);
    newForm.append("email", email);
    newForm.append("password", password);

    axios
      .post(`${server}/user/create-user`, newForm, config)
      .then((res) => {
        toast.success(res.data.message);
        setName("");
        setEmail("");
        setPassword("");
        setAvatar(null);
        navigate("/login");
      })
      .catch((error) => {
        toast.error(getErrorMessage(error));
      });
  };

  const handleSocialSignup = (provider) => {
    toast.info(`Tính năng đăng ký bằng ${provider} đang được hỗ trợ!`);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#f5f5f5] font-sans">
      {/* Shopee Auth Top Bar */}
      <ShopeeAuthHeader title="Đăng ký" />

      {/* Main Red Hero Container */}
      <div className="w-full bg-[#ee4d2d] bg-gradient-to-r from-[#f53d2d] via-[#ee4d2d] to-[#ff5722] py-10 md:py-16 px-4 flex items-center justify-center flex-grow min-h-[580px]">
        <div className="max-w-[1040px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Shopee Branding Graphic */}
          <div className="lg:col-span-7 hidden lg:flex flex-col items-center justify-center text-white text-center pr-6">
            <div className="w-36 h-36 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border-4 border-white/20 shadow-2xl mb-6">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-20 h-20 text-white drop-shadow-md"
              >
                <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h6v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
              </svg>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-sm">
              Shopee
            </h1>
            <p className="text-base md:text-lg font-medium text-white/90 max-w-[440px] mt-3 leading-relaxed">
              Nền tảng thương mại điện tử yêu thích ở Đông Nam Á & Đài Loan
            </p>
          </div>

          {/* Right Column: White Signup Card */}
          <div className="lg:col-span-5 w-full">
            <div className="bg-white rounded-sm shadow-2xl p-6 sm:p-8 w-full max-w-[420px] mx-auto relative overflow-hidden">
              
              {/* Title */}
              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Đăng ký
              </h2>

              <form className="space-y-3.5" onSubmit={handleSubmit}>
                {/* Full Name */}
                <div>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    placeholder="Họ và tên"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                  />
                </div>

                {/* Email address */}
                <div>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    placeholder="Địa chỉ email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                  />
                </div>

                {/* Password */}
                <div>
                  <div className="relative">
                    <input
                      type={visible ? "text" : "password"}
                      name="password"
                      autoComplete="new-password"
                      required
                      placeholder="Mật khẩu"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setVisible(!visible)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                    >
                      {visible ? (
                        <AiOutlineEye size={20} />
                      ) : (
                        <AiOutlineEyeInvisible size={20} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Avatar Picker */}
                <div className="pt-1">
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Hình ảnh đại diện
                  </label>
                  <div className="flex items-center gap-4 bg-gray-50 p-2.5 rounded-sm border border-dashed border-gray-300">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 border border-gray-300 flex items-center justify-center shrink-0">
                      {avatar ? (
                        <img
                          src={URL.createObjectURL(avatar)}
                          alt="avatar"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <RxAvatar className="h-8 w-8 text-gray-400" />
                      )}
                    </div>
                    <label
                      htmlFor="file-input"
                      className="flex-1 cursor-pointer bg-white border border-gray-300 hover:bg-gray-100 px-3 py-1.5 rounded text-xs font-medium text-gray-700 text-center shadow-2xs transition"
                    >
                      <span>{avatar ? avatar.name : "Tải lên tệp ảnh"}</span>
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

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#ee4d2d] hover:bg-[#f05333] active:bg-[#e03c1c] text-white py-3 rounded-sm text-sm font-bold uppercase tracking-wider shadow-sm transition duration-200"
                  >
                    ĐĂNG KÝ
                  </button>
                </div>

                {/* Divider */}
                <div className="flex items-center my-3">
                  <div className="flex-1 border-t border-gray-200"></div>
                  <span className="px-3 text-xs text-gray-400 font-medium uppercase">
                    HOẶC
                  </span>
                  <div className="flex-1 border-t border-gray-200"></div>
                </div>

                {/* Social Signup Options */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSocialSignup("Facebook")}
                    className="flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2 px-3 rounded-sm text-xs font-medium text-gray-700 transition"
                  >
                    <FaFacebook className="text-[#1877f2] text-lg" />
                    <span>Facebook</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialSignup("Google")}
                    className="flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2 px-3 rounded-sm text-xs font-medium text-gray-700 transition"
                  >
                    <FcGoogle className="text-lg" />
                    <span>Google</span>
                  </button>
                </div>

                {/* Phone / SMS Signup Option */}
                <button
                  type="button"
                  onClick={() => handleSocialSignup("Số điện thoại")}
                  className="w-full flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2 px-3 rounded-sm text-xs font-medium text-gray-700 transition mt-2"
                >
                  <FiPhone className="text-emerald-600 text-sm" />
                  <span>Đăng ký bằng Số điện thoại</span>
                </button>

                {/* Terms Disclaimer */}
                <p className="text-[11px] text-gray-400 text-center mt-3 leading-tight">
                  Bằng việc đăng ký, bạn đã đồng ý với Shopee về{" "}
                  <a href="https://shopee.vn/legaldoc/termsOfService" target="_blank" rel="noopener noreferrer" className="text-[#ee4d2d] hover:underline">
                    Điều khoản dịch vụ
                  </a>{" "}
                  &{" "}
                  <a href="https://shopee.vn/legaldoc/privacy" target="_blank" rel="noopener noreferrer" className="text-[#ee4d2d] hover:underline">
                    Chính sách bảo mật
                  </a>
                </p>

                {/* Bottom Link to Login */}
                <div className="text-center pt-3 text-sm text-gray-400 border-t border-gray-100 mt-3">
                  <span>Bạn đã có tài khoản?</span>{" "}
                  <Link
                    to="/login"
                    className="text-[#ee4d2d] font-bold hover:underline"
                  >
                    Đăng nhập
                  </Link>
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

export default Signup;
