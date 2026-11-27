import React, { useEffect, useRef, useState } from "react";
import { AiOutlineEye, AiOutlineEyeInvisible } from "../../Assests/phosphorIcons";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { getErrorMessage, server, setAuthToken } from "../../server";
import { toast } from "react-toastify";
import { FaFacebook, FaQrcode } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FiPhone } from "react-icons/fi";
import ShopeeAuthHeader from "../Layout/ShopeeAuthHeader";
import ShopeeAuthFooter from "../Layout/ShopeeAuthFooter";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginMethod, setLoginMethod] = useState("account"); // 'account' | 'qr' | 'sms'
  const [phoneNumber, setPhoneNumber] = useState("");

  const googleButtonRef = useRef(null);

  useEffect(() => {
  if (window.google) {
    window.google.accounts.id.initialize({
      client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
      callback: async (response) => {
  try {
    await axios.post(
      `${server}/user/google-login`,
      { credential: response.credential },
      { withCredentials: true }
    ).then((res) => setAuthToken(res.data?.token));

    toast.success("Đăng nhập Google thành công!");
    navigate("/");
    window.location.reload(true);
  } catch (error) {
    toast.error(getErrorMessage(error));
  }
},
    });

  }
}, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    await axios
      .post(
        `${server}/user/login-user`,
        {
          email,
          password,
        },
        { withCredentials: true }
      )
      .then((res) => {
        setAuthToken(res.data?.token);
        toast.success("Đăng nhập thành công!");
        navigate("/");
        window.location.reload(true);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
      });
  };

  const handleSocialLogin = (provider) => {
    toast.info(`Tính năng đăng nhập bằng ${provider} đang được kết nối!`);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#f5f5f5] font-sans">
      {/* Shopee Auth Top Bar */}
      <ShopeeAuthHeader title="Đăng nhập" />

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

          {/* Right Column: White Login Card */}
          <div className="lg:col-span-5 w-full">
            <div className="bg-white rounded-sm shadow-2xl p-6 sm:p-8 w-full max-w-[400px] mx-auto relative overflow-hidden">
              
              {/* QR Code Toggle Badge at Top Right */}
              <div className="absolute top-5 right-5 flex items-center gap-1.5 z-10">
                <div className="bg-[#fff9e6] border border-[#ffe9b3] text-[#ee4d2d] text-[11px] font-semibold px-2 py-1 rounded shadow-xs animate-pulse">
                  {loginMethod === "qr" ? "Đăng nhập với mật khẩu" : "Đăng nhập với mã QR"}
                </div>
                <button
                  type="button"
                  onClick={() => setLoginMethod(loginMethod === "qr" ? "account" : "qr")}
                  className="w-10 h-10 bg-orange-50 hover:bg-orange-100 text-[#ee4d2d] rounded flex items-center justify-center transition"
                  title="Chuyển đổi phương thức đăng nhập"
                >
                  <FaQrcode size={22} />
                </button>
              </div>

              {/* Title */}
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                {loginMethod === "qr" ? "Đăng nhập với mã QR" : "Đăng nhập"}
              </h2>

              {/* QR Code View */}
              {loginMethod === "qr" ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <div className="p-3 bg-white border-2 border-[#ee4d2d] rounded-lg shadow-inner mb-4">
                    <FaQrcode size={160} className="text-gray-800" />
                  </div>
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    Quét mã QR bằng ứng dụng Shopee
                  </p>
                  <p className="text-xs text-gray-500 max-w-[260px]">
                    Mở ứng dụng Shopee trên điện thoại của bạn và nhấn biểu tượng quét mã để hoàn tất đăng nhập.
                  </p>
                  <button
                    onClick={() => setLoginMethod("account")}
                    className="mt-6 text-xs text-[#ee4d2d] font-bold hover:underline"
                  >
                    Quay lại đăng nhập với tài khoản
                  </button>
                </div>
              ) : (
                /* Account Form View */
                <form className="space-y-4" onSubmit={handleSubmit}>
                  {/* Email / Username / Phone */}
                  <div>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      placeholder="Email/Số điện thoại/Tên đăng nhập"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-3 border border-gray-300 rounded-sm text-sm placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 transition"
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <div className="relative">
                      <input
                        type={visible ? "text" : "password"}
                        name="password"
                        autoComplete="current-password"
                        required
                        placeholder="Mật khẩu"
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

                  {/* Options: Remember Me & Forgot Password */}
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

                  {/* Primary Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-[#ee4d2d] hover:bg-[#f05333] active:bg-[#e03c1c] text-white py-3 rounded-sm text-sm font-bold uppercase tracking-wider shadow-sm transition duration-200"
                    >
                      ĐĂNG NHẬP
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="flex items-center my-4">
                    <div className="flex-1 border-t border-gray-200"></div>
                    <span className="px-3 text-xs text-gray-400 font-medium uppercase">
                      HOẶC
                    </span>
                    <div className="flex-1 border-t border-gray-200"></div>
                  </div>

                  {/* Social Login Options */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSocialLogin("Facebook")}
                      className="flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2.5 px-3 rounded-sm text-xs font-medium text-gray-700 transition"
                    >
                      <FaFacebook className="text-[#1877f2] text-lg" />
                      <span>Facebook</span>
                    </button>
                    <button
                    type="button"
                    onClick={() => window.google.accounts.id.prompt()}
                    className="flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2.5 px-3 rounded-sm text-xs font-medium text-gray-700 transition"
                  >
                    <FcGoogle className="text-lg" />
                    <span>Google</span>
                  </button>   
                  </div>

                  {/* Phone / SMS Login Option */}
                  <button
                    type="button"
                    onClick={() => handleSocialLogin("Số điện thoại / SMS")}
                    className="w-full flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2.5 px-3 rounded-sm text-xs font-medium text-gray-700 transition mt-2"
                  >
                    <FiPhone className="text-emerald-600 text-sm" />
                    <span>Đăng nhập bằng SMS / Số điện thoại</span>
                  </button>

                  {/* Seller Banner Link / Button */}
                  <Link
                    to="/shop-create"
                    className="w-full flex items-center justify-center gap-2 bg-orange-50 border border-[#ee4d2d] text-[#ee4d2d] hover:bg-[#ee4d2d] hover:text-white py-2.5 px-3 rounded-sm text-xs font-bold transition duration-200 mt-2.5 shadow-2xs"
                  >
                    <span>🏪 Trở thành Người Bán Shopee (Đăng ký Shop)</span>
                  </Link>

                  {/* Disclaimer Terms */}
                  <p className="text-[11px] text-gray-400 text-center mt-4 leading-tight">
                    Bằng việc đăng nhập, bạn đã đồng ý với Shopee về{" "}
                    <a href="https://shopee.vn/legaldoc/termsOfService" target="_blank" rel="noopener noreferrer" className="text-[#ee4d2d] hover:underline">
                      Điều khoản dịch vụ
                    </a>{" "}
                    &{" "}
                    <a href="https://shopee.vn/legaldoc/privacy" target="_blank" rel="noopener noreferrer" className="text-[#ee4d2d] hover:underline">
                      Chính sách bảo mật
                    </a>
                  </p>

                  {/* Bottom Link to Register */}
                  <div className="text-center pt-3 text-sm text-gray-400 border-t border-gray-100 mt-4 space-y-1.5">
                    <div>
                      <span>Bạn mới biết đến Shopee?</span>{" "}
                      <Link
                        to="/sign-up"
                        className="text-[#ee4d2d] font-bold hover:underline"
                      >
                        Đăng ký người mua
                      </Link>
                    </div>
                    <div className="text-xs">
                      <span>Bạn đã có Shop?</span>{" "}
                      <Link
                        to="/shop-login"
                        className="text-[#ee4d2d] font-bold hover:underline"
                      >
                        Đăng nhập Kênh Người Bán
                      </Link>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Shopee Auth Footer */}
      <ShopeeAuthFooter />
    </div>
  );
};

export default Login;