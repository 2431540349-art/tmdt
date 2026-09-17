import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "../Assests/phosphorIcons";
import { getErrorMessage, server } from "../server";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState("email");

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resetToken, setResetToken] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const otpRefs = useRef([]);

  // Đếm ngược thời gian gửi lại OTP
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  // Định dạng thời gian
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Hiển thị lỗi
  const showError = (error) => {
    toast.error(getErrorMessage(error));
  };

  // Kiểm tra email
  const validateEmail = () => {
    if (!email.trim()) {
      toast.error("Vui lòng nhập email");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      toast.error("Email không hợp lệ");
      return false;
    }

    return true;
  };

  // Focus vào ô OTP
  const focusOtpInput = (index) => {
    setTimeout(() => {
      otpRefs.current[index]?.focus();
    }, 0);
  };

  // Gửi OTP lần đầu
  const handleSendOtp = async () => {
    if (!validateEmail()) return;

    try {
      setLoading(true);

      await axios.post(`${server}/user/forgot-password`, {
        email: email.trim(),
      });

      toast.success("Mã OTP đã được gửi đến Gmail");

      setStep("otp");
      setCountdown(180);
      setOtp(["", "", "", "", "", ""]);

      focusOtpInput(0);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  // Gửi lại OTP
  const handleResendOtp = async () => {
    if (countdown > 0 || loading) return;

    if (!validateEmail()) return;

    try {
      setLoading(true);

      await axios.post(`${server}/user/forgot-password`, {
        email: email.trim(),
      });

      toast.success("Mã OTP mới đã được gửi");

      setOtp(["", "", "", "", "", ""]);
      setCountdown(180);

      focusOtpInput(0);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  // Xử lý nhập OTP
  const handleOtpChange = (value, index) => {
    const numberValue = value.replace(/\D/g, "");

    if (!numberValue) {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      return;
    }

    const newOtp = [...otp];

    // Phân bổ số bắt đầu từ ô hiện tại
    numberValue
      .slice(0, 6 - index)
      .split("")
      .forEach((number, i) => {
        newOtp[index + i] = number;
      });

    setOtp(newOtp);

    // Chuyển đến ô tiếp theo
    const nextIndex = Math.min(
      index + numberValue.length,
      5
    );

    focusOtpInput(nextIndex);
  };

  // Xử lý phím bàn phím
  const handleOtpKeyDown = (event, index) => {
    if (event.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);

        focusOtpInput(index - 1);
      }

      event.preventDefault();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusOtpInput(index - 1);
      return;
    }

    if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      focusOtpInput(index + 1);
      return;
    }

    if (event.key === "Delete") {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
    }
  };

  // Xử lý dán OTP
  const handleOtpPaste = (event, index) => {
    event.preventDefault();

    const pastedText = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6 - index);

    if (!pastedText) return;

    const newOtp = [...otp];

    pastedText.split("").forEach((number, i) => {
      newOtp[index + i] = number;
    });

    setOtp(newOtp);

    const nextIndex = Math.min(
      index + pastedText.length,
      5
    );

    focusOtpInput(nextIndex);
  };

  // Xử lý khi trình duyệt tự động điền OTP
  const handleOtpInput = (event, index) => {
    const value = event.target.value;

    if (value.length > 1) {
      handleOtpChange(value, index);
    }
  };

  // Xác nhận OTP
  const handleVerifyOtp = async (event) => {
    event.preventDefault();

    const otpValue = otp.join("");

    if (otpValue.length !== 6) {
      toast.error("Vui lòng nhập đủ 6 số OTP");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${server}/user/verify-forgot-otp`,
        {
          email: email.trim(),
          otp: otpValue,
        }
      );

      if (!response.data.resetToken) {
        toast.error("Không nhận được mã xác thực");
        return;
      }

      setResetToken(response.data.resetToken);
      setStep("password");

      toast.success("Xác minh OTP thành công");
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  // Đặt lại mật khẩu
  const handleResetPassword = async (event) => {
    event.preventDefault();

    if (!password || !confirmPassword) {
      toast.error("Vui lòng nhập đầy đủ mật khẩu");
      return;
    }

    if (password.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      setLoading(true);

      await axios.post(`${server}/user/reset-password`, {
        resetToken,
        password,
        confirmPassword,
      });

      toast.success("Đổi mật khẩu thành công");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  // Quay lại bước nhập email
  const handleBackToEmail = () => {
    setStep("email");
    setOtp(["", "", "", "", "", ""]);
    setCountdown(0);
    setResetToken("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-10">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">

        {/* Tiêu đề */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            Quên mật khẩu
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {step === "email" &&
              "Nhập email để nhận mã OTP khôi phục mật khẩu"}

            {step === "otp" &&
              "Nhập mã OTP 6 số được gửi đến Gmail của bạn"}

            {step === "password" &&
              "Tạo mật khẩu mới cho tài khoản của bạn"}
          </p>
        </div>

        {/* Thanh tiến trình */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
              step === "email"
                ? "bg-orange-600 text-white"
                : "bg-green-500 text-white"
            }`}
          >
            1
          </div>

          <div className="h-1 w-12 bg-gray-300"></div>

          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
              step === "otp"
                ? "bg-orange-600 text-white"
                : step === "password"
                ? "bg-green-500 text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            2
          </div>

          <div className="h-1 w-12 bg-gray-300"></div>

          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
              step === "password"
                ? "bg-orange-600 text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            3
          </div>
        </div>

        {/* BƯỚC 1: NHẬP EMAIL */}
        {step === "email" && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSendOtp();
            }}
          >
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email
            </label>

            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              className="mb-5 w-full rounded-md border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang gửi OTP..." : "Gửi mã OTP"}
            </button>

            <div className="mt-5 text-center">
              <Link
                to="/login"
                className="text-sm text-orange-600 hover:underline"
              >
                Quay lại đăng nhập
              </Link>
            </div>
          </form>
        )}

        {/* BƯỚC 2: NHẬP OTP */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtp}>
            <div className="mb-5 text-center">
              <p className="text-sm text-gray-600">
                Mã OTP đã được gửi đến:
              </p>

              <p className="mt-1 font-semibold text-gray-800">
                {email}
              </p>
            </div>

            {/* 6 ô OTP */}
            <div className="mb-6 flex justify-center gap-2">
              {otp.map((value, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    otpRefs.current[index] = element;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]*"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={value}
                  onChange={(event) =>
                    handleOtpChange(event.target.value, index)
                  }
                  onInput={(event) =>
                    handleOtpInput(event, index)
                  }
                  onKeyDown={(event) =>
                    handleOtpKeyDown(event, index)
                  }
                  onPaste={(event) =>
                    handleOtpPaste(event, index)
                  }
                  className="h-12 w-11 rounded-md border border-gray-300 text-center text-xl font-bold outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang xác minh..." : "Xác nhận OTP"}
            </button>

            <div className="mt-5 text-center">
              {countdown > 0 ? (
                <p className="text-sm text-gray-500">
                  Gửi lại mã sau{" "}
                  <span className="font-semibold text-orange-600">
                    {formatTime(countdown)}
                  </span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-sm font-medium text-orange-600 hover:underline disabled:opacity-50"
                >
                  Gửi lại mã OTP
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleBackToEmail}
              className="mt-4 w-full text-sm text-gray-500 hover:text-orange-600"
            >
              Thay đổi email
            </button>
          </form>
        )}

        {/* BƯỚC 3: NHẬP MẬT KHẨU MỚI */}
        {step === "password" && (
          <form onSubmit={handleResetPassword}>
            {/* Mật khẩu mới */}
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Mật khẩu mới
            </label>

            <div className="relative mb-5">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Nhập mật khẩu mới"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                className="w-full rounded-md border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-orange-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showPassword ? (
                  <AiOutlineEyeInvisible size={22} />
                ) : (
                  <AiOutlineEye size={22} />
                )}
              </button>
            </div>

            {/* Xác nhận mật khẩu */}
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Xác nhận mật khẩu
            </label>

            <div className="relative mb-6">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                className="w-full rounded-md border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-orange-500"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showConfirmPassword ? (
                  <AiOutlineEyeInvisible size={22} />
                ) : (
                  <AiOutlineEye size={22} />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang cập nhật..." : "Đổi mật khẩu"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
