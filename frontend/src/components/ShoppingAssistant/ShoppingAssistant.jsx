import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import {
  FiLoader,
  FiMessageCircle,
  FiMinus,
  FiSend,
  FiX,
  FiTrash2,
  FiArrowRight,
  FiTag,
} from "react-icons/fi";
import { RiRobotLine, RiMagicLine } from "react-icons/ri";
import { AiFillStar, AiOutlineFire } from "react-icons/ai";
import { getErrorMessage, server } from "../../server";

const initialMessages = [
  {
    role: "assistant",
    content:
      "Xin chào! Mình là Trợ lý Mua Sắm Shopee AI 🛍️\nMình có thể giúp bạn tìm kiếm sản phẩm theo nhu cầu, so sánh giá, tìm deal sale hời nhất theo ngân sách của bạn. Bạn muốn mua gì hôm nay?",
    recommendations: [],
  },
];

const SUGGESTED_PROMPTS = [
  { label: "🔥 Top deal giảm sâu hôm nay", query: "Gợi ý cho tôi các deal giảm giá sâu và bán chạy nhất hôm nay" },
  { label: "📱 Điện thoại tầm trung ngon", query: "Tìm điện thoại chính hãng chất lượng tốt trong tầm giá phổ biến" },
  { label: "👗 Thời trang nam/nữ hot trend", query: "Gợi ý các mẫu quần áo thời trang phong cách đang bán chạy" },
  { label: "💻 Laptop học tập & văn phòng", query: "Tư vấn laptop văn phòng mỏng nhẹ, pin trâu, giá hợp lý" },
  { label: "🎧 Tai nghe không dây pin trâu", query: "Tìm tai nghe bluetooth pin tốt, âm thanh hay" },
];

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price || 0);

const ShoppingAssistant = () => {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const scrollRef = useRef(null);

  const isSellerPage =
    pathname.startsWith("/dashboard") ||
    pathname === "/settings" ||
    pathname === "/shop-create" ||
    pathname === "/shop-login" ||
    (pathname.startsWith("/shop/") && !pathname.startsWith("/shop/preview/"));
  const isAdminPage =
    pathname.startsWith("/admin") || pathname.startsWith("/admin-");

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendQuery = async (queryText) => {
    const query = (queryText || input).trim();
    if (!query || loading) return;

    const history = messages
      .filter((message) => message.role === "user")
      .slice(-4)
      .map((message) => ({ role: "user", content: message.content }));
    setMessages((current) => [...current, { role: "user", content: query }]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await axios.post(
        `${server}/assistant/recommend-products`,
        { query, history },
        { timeout: 70000 }
      );
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.answer,
          recommendations: data.recommendations || [],
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: getErrorMessage(
            error,
            "Không thể kết nối trợ lý lúc này. Vui lòng thử lại sau giây lát."
          ),
          recommendations: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    sendQuery();
  };

  const resetChat = () => {
    setMessages(initialMessages);
  };

  if (isSellerPage || isAdminPage) return null;

  return (
    <>
      {isOpen && (
        <section
          aria-label="Trợ lý mua sắm AI Shopee"
          className="fixed bottom-24 right-4 z-[1000] flex h-[min(680px,calc(100vh-7.5rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-orange-200/60 bg-white shadow-2xl transition-all animate-fadeIn sm:right-6"
        >
          {/* Shopee-Branded Header */}
          <header className="flex items-center justify-between bg-gradient-to-r from-[#ee4d2d] via-[#f04d2d] to-[#ff5722] px-4 py-3.5 text-white shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs ring-2 ring-white/40">
                <RiRobotLine size={22} className="text-white animate-pulse" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-bold tracking-tight text-white">
                    Shopee AI Assistant
                  </h2>
                  <span className="rounded bg-white/20 px-1.5 py-0.2 text-[10px] font-black uppercase tracking-wider text-yellow-300">
                    AI PRO
                  </span>
                </div>
                <p className="text-[11px] text-orange-100 flex items-center gap-1">
                  <RiMagicLine size={11} className="text-yellow-300" />
                  <span>Tư vấn mua sắm & săn deal chuẩn Shopee</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={resetChat}
                  title="Làm mới cuộc trò chuyện"
                  className="rounded-full p-1.5 text-white/80 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
                >
                  <FiTrash2 size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Thu nhỏ trợ lý"
                title="Thu nhỏ"
                className="rounded-full p-1.5 text-white/80 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
              >
                <FiMinus size={18} />
              </button>
            </div>
          </header>

          {/* Chat Messages Body */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto bg-[#f8f9fa] p-3.5"
            aria-live="polite"
          >
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={
                  message.role === "user"
                    ? "ml-8 flex flex-col items-end"
                    : "mr-4 flex flex-col items-start"
                }
              >
                {message.role === "assistant" && (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 pl-1">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ee4d2d] text-white">
                      <RiRobotLine size={10} />
                    </span>
                    <span>Shopee AI</span>
                  </div>
                )}

                <div
                  className={
                    message.role === "user"
                      ? "rounded-2xl rounded-br-xs bg-gradient-to-r from-[#ee4d2d] to-[#ff5722] px-4 py-2.5 text-sm text-white shadow-md leading-relaxed"
                      : "rounded-2xl rounded-bl-xs border border-gray-100 bg-white px-4 py-3 text-sm text-gray-800 shadow-xs leading-relaxed"
                  }
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>

                  {/* Product Recommendations Cards */}
                  {message.recommendations?.length > 0 && (
                    <div className="mt-3.5 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#ee4d2d] border-b border-orange-100 pb-1.5">
                        <AiOutlineFire size={15} />
                        <span>Sản phẩm gợi ý tốt nhất cho bạn:</span>
                      </div>

                      {message.recommendations.map((product) => {
                        const discountPercent =
                          product.originalPrice > product.currentPrice
                            ? Math.round(
                                ((product.originalPrice - product.currentPrice) /
                                  product.originalPrice) *
                                  100
                              )
                            : null;

                        return (
                          <Link
                            key={product.productId}
                            to={`/product/${product.productId}`}
                            onClick={() => setIsOpen(false)}
                            className="group block rounded-xl border border-gray-200 bg-white p-2.5 text-gray-800 transition-all hover:border-[#ee4d2d] hover:shadow-md"
                          >
                            <div className="flex gap-3">
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="h-20 w-20 shrink-0 rounded-lg object-cover border border-gray-100 group-hover:scale-105 transition-transform"
                                />
                              ) : (
                                <div className="h-20 w-20 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                                  <FiTag size={20} />
                                </div>
                              )}

                              <div className="min-w-0 flex-1 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="bg-[#ee4d2d] text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                                      Mall
                                    </span>
                                    {product.eventName && (
                                      <span className="rounded bg-orange-100 px-1.5 py-0.2 text-[10px] font-bold text-[#ee4d2d]">
                                        {product.eventName}
                                      </span>
                                    )}
                                  </div>

                                  <h4 className="mt-1 line-clamp-2 text-xs font-semibold text-gray-900 group-hover:text-[#ee4d2d] transition-colors leading-snug">
                                    {product.name}
                                  </h4>
                                </div>

                                <div className="mt-1.5">
                                  <div className="flex items-baseline gap-1.5 flex-wrap">
                                    <span className="text-sm font-bold text-[#ee4d2d]">
                                      {formatPrice(product.currentPrice)}
                                    </span>
                                    {product.originalPrice > product.currentPrice && (
                                      <span className="text-[11px] text-gray-400 line-through">
                                        {formatPrice(product.originalPrice)}
                                      </span>
                                    )}
                                    {discountPercent && (
                                      <span className="rounded bg-red-50 text-red-600 font-bold text-[10px] px-1 py-0.2">
                                        -{discountPercent}%
                                      </span>
                                    )}
                                  </div>

                                  {product.reason && (
                                    <p className="mt-1 line-clamp-2 rounded bg-orange-50/70 p-1 text-[11px] text-gray-600 leading-tight">
                                      💡 <span className="font-medium text-orange-900">{product.reason}</span>
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-2 flex items-center justify-between border-t border-gray-100 pt-2 text-[11px]">
                              <span className="flex items-center gap-1 text-amber-500 font-medium">
                                <AiFillStar size={12} />
                                <span>5.0 (Đánh giá cao)</span>
                              </span>
                              <span className="flex items-center gap-1 font-bold text-[#ee4d2d] group-hover:translate-x-0.5 transition-transform">
                                <span>Xem sản phẩm</span>
                                <FiArrowRight size={12} />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Quick Suggestions Chips (Visible on initial greeting) */}
            {messages.length === 1 && (
              <div className="pt-1 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 pl-1">
                  Gợi ý câu hỏi phổ biến:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendQuery(prompt.query)}
                      className="rounded-full border border-orange-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-2xs hover:border-[#ee4d2d] hover:bg-orange-50 hover:text-[#ee4d2d] transition-all cursor-pointer text-left"
                    >
                      {prompt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="mr-4 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 text-xs text-gray-600 shadow-xs border border-gray-100">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-[#ee4d2d]">
                  <FiLoader className="animate-spin" size={14} />
                </div>
                <span>Shopee AI đang tìm kiếm và lọc sản phẩm tốt nhất...</span>
              </div>
            )}
          </div>

          {/* Shopee-Themed Input Form */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-gray-200 bg-white p-3 space-y-1.5"
          >
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={500}
                placeholder="Nhập sản phẩm hoặc nhu cầu cần tư vấn..."
                aria-label="Câu hỏi cho trợ lý mua sắm Shopee"
                className="min-w-0 flex-1 rounded-full border border-gray-300 bg-gray-50 px-4 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:border-[#ee4d2d] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ee4d2d] transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Gửi câu hỏi"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#ee4d2d] to-[#ff5722] text-white shadow-md transition-all hover:scale-105 hover:shadow-orange-500/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 cursor-pointer"
              >
                <FiSend size={15} />
              </button>
            </div>
            <div className="flex items-center justify-between px-2 text-[10px] text-gray-400">
              <span>Được bảo trợ bởi Google Gemini AI</span>
              <span>{input.length}/500</span>
            </div>
          </form>
        </section>
      )}

      {/* Floating Shopee AI Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Đóng trợ lý mua sắm Shopee" : "Mở trợ lý mua sắm Shopee"}
        className="fixed bottom-6 right-6 z-[999] flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ee4d2d] via-[#f04d2d] to-[#ff5722] p-3.5 text-white shadow-xl shadow-orange-500/30 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/50 cursor-pointer group"
      >
        {isOpen ? (
          <FiX size={24} />
        ) : (
          <>
            <div className="relative flex items-center justify-center">
              <RiRobotLine size={24} className="group-hover:animate-bounce" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-yellow-400"></span>
              </span>
            </div>
            <span className="hidden sm:inline-block text-xs font-bold tracking-tight pr-1">
              AI Tư Vấn
            </span>
          </>
        )}
      </button>
    </>
  );
};

export default ShoppingAssistant;
