import React, { useState } from "react";
import { AiOutlineEye, AiOutlineEyeInvisible } from "../../Assests/phosphorIcons";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { getErrorMessage, server, setAuthToken } from "../../server";
import { toast } from "react-toastify";
import ShopeeAuthHeader from "../Layout/ShopeeAuthHeader";
import ShopeeAuthFooter from "../Layout/ShopeeAuthFooter";
import { FaStore, FaChartLine, FaBoxOpen } from "react-icons/fa";

const ShopLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();

    await axios
      .post(
        `${server}/shop/login-shop`,
        {
          email,
          password,
        },
        { withCredentials: true }
      )
      .then((res) => {
        setAuthToken(res.data?.token);
        toast.success("Đăng nhập Kênh Người Bán thành công!");
        navigate("/dashboard");
        window.location.reload(true);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
      });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#f5f5f5] font-sans">
      {/* Shopee Auth Top Bar */}
      <ShopeeAuthHeader title="Kênh Người Bán" />

      {/* Main Red Hero Container */}
      <div className="w-full bg-[#ee4d2d] bg-gradient-to-r from-[#f53d2d] via-[#ee4d2d] to-[#ff5722] py-10 md:py-16 px-4 flex items-center justify-center flex-grow min-h-[580px]">
        <div className="max-w-[1040px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Shopee Seller Centre Graphic */}
          <div className="lg:col-span-7 hidden lg:flex flex-col items-center justify-center text-white text-center pr-6">
            <div className="w-36 h-36 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border-4 border-white/20 shadow-2xl mb-6">
              <FaStore className="text-6xl text-white drop-shadow-md" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight drop-shadow-sm">
              Shopee Kênh Người Bán
            </h1>
            <p className="text-base font-medium text-white/90 max-w-[460px] mt-3 leading-relaxed">
              Bán hàng chuyên nghiệp, quản lý đơn hàng thông minh và bứt phá doanh thu cùng hàng triệu người mua toàn quốc!
            </p>

            {/* Highlights */}
            <div className="grid grid-cols-3 gap-4 mt-8 w-full max-w-[480px] text-xs text-white/90">
              <div className="bg-white/10 p-3 rounded border border-white/10 flex flex-col items-center gap-1.5">
                <FaChartLine className="text-lg text-yellow-300" />
                <span className="font-bold">Doanh Thu Cao</span>
              </div>
              <div className="bg-white/10 p-3 rounded border border-white/10 flex flex-col items-center gap-1.5">
                <FaBoxOpen className="text-lg text-yellow-300" />
                <span className="font-bold">Đơn Hàng Tốc Độ</span>
              </div>
              <div className="bg-white/10 p-3 rounded border border-white/10 flex flex-col items-center gap-1.5">
                <FaStore className="text-lg text-yellow-300" />
                <span className="font-bold">Quản Lý Dễ Dàng</span>
              </div>
            </div>
          </div>

          {/* Right Column: White Seller Login Card */}
          <div className="lg:col-span-5 w-full">
            <div className="bg-white rounded-sm shadow-2xl p-6 sm:p-8 w-full max-w-[400px] mx-auto relative overflow-hidden">
              
              {/* Badge Header */}
              <div className="inline-block bg-orange-100 text-[#ee4d2d] text-xs font-bold px-2.5 py-1 rounded-full mb-3">
                Shopee Seller Centre
              </div>

              {/* Title */}
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                Đăng nhập Kênh Người Bán
              </h2>

              <form className="space-y-4" onSubmit={handleSubmit}>
                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Email tài khoản Shop
                  </label>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    placeholder="Email người bán đăng ký"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-3 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <input
                      type={visible ? "text" : "password"}
                      name="password"
                      autoComplete="current-password"
                      required
                      placeholder="Mật khẩu Shop"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-3 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition pr-10"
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

                {/* Remember & Forgot */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-600 font-normal">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-[#ee4d2d] border-gray-300 rounded focus:ring-0 accent-[#ee4d2d]"
                    />
                    <span>Duy trì đăng nhập</span>
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-[#0055aa] hover:underline font-medium"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#ee4d2d] hover:bg-[#f05333] active:bg-[#e03c1c] text-white py-3 rounded-sm text-sm font-bold uppercase tracking-wider shadow-sm transition duration-200"
                  >
                    ĐĂNG NHẬP KÊNH NGƯỜI BÁN
                  </button>
                </div>

                {/* Terms Disclaimer */}
                <p className="text-[11px] text-gray-400 text-center mt-4 leading-tight">
                  Bằng việc đăng nhập, bạn đồng ý với Shopee Kênh Người Bán về{" "}
                  <a href="https://shopee.vn/legaldoc/termsOfService" target="_blank" rel="noopener noreferrer" className="text-[#ee4d2d] hover:underline">
                    Điều khoản quy định người bán
                  </a>
                </p>

                {/* Bottom Navigation Links */}
                <div className="text-center pt-4 text-xs text-gray-500 border-t border-gray-100 mt-4 space-y-2">
                  <div>
                    <span>Bạn chưa có Shop?</span>{" "}
                    <Link
                      to="/shop-create"
                      className="text-[#ee4d2d] font-bold hover:underline"
                    >
                      Đăng ký trở thành Người Bán ngay
                    </Link>
                  </div>
                  <div>
                    <span>Bạn muốn mua hàng?</span>{" "}
                    <Link
                      to="/login"
                      className="text-gray-700 font-bold hover:underline"
                    >
                      Đăng nhập tài khoản Người Mua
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

export default ShopLogin;
