import React, { useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import {
  FiCompass,
  FiLoader,
  FiMapPin,
  FiSend,
  FiX,
  FiPhoneCall,
  FiNavigation,
  FiSearch,
  FiCheckCircle,
} from "react-icons/fi";
import { AiOutlineShop } from "react-icons/ai";
import { getErrorMessage, server } from "../../server";
import { getMediaUrl } from "../../utils/mediaUrl";

const formatDistance = (meters) =>
  meters < 1000
    ? `${Math.round(meters)} m`
    : `${(meters / 1000).toFixed(1)} km`;

const RADIUS_OPTIONS = [5, 10, 25, 50, 100];

const NearbyShopsAssistant = () => {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [query, setQuery] = useState("");
  const [radiusKm, setRadiusKm] = useState(25);
  const [coordinates, setCoordinates] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const isSellerPage =
    pathname.startsWith("/dashboard") ||
    pathname === "/settings" ||
    pathname === "/shop-create" ||
    pathname === "/shop-login" ||
    (pathname.startsWith("/shop/") && !pathname.startsWith("/shop/preview/"));
  const isAdminPage =
    pathname.startsWith("/admin") || pathname.startsWith("/admin-");

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Trình duyệt không hỗ trợ tự động định vị vị trí.");
      return;
    }

    setGettingLocation(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords: current }) => {
        setCoordinates({
          latitude: current.latitude,
          longitude: current.longitude,
        });
        setAddress("");
        setGettingLocation(false);
      },
      () => {
        setGettingLocation(false);
        setError(
          "Không lấy được vị trí GPS. Hãy cấp quyền truy cập vị trí trên trình duyệt hoặc nhập địa chỉ vào ô bên dưới."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const searchNearbyShops = async (event) => {
    event.preventDefault();
    if (!coordinates && !address.trim()) {
      setError("Vui lòng bật định vị GPS hoặc nhập địa chỉ/khu vực để tìm kiếm shop gần nhất.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        `${server}/assistant/nearby-shops`,
        {
          query: query.trim(),
          address: coordinates ? undefined : address.trim(),
          latitude: coordinates?.latitude,
          longitude: coordinates?.longitude,
          radiusKm,
        },
        { timeout: 70000 }
      );
      setResult(data);
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Không thể tìm shop lúc này. Vui lòng thử lại sau giây lát."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  if (isSellerPage || isAdminPage) return null;

  return (
    <>
      {isOpen && (
        <section
          aria-label="Trợ lý AI tìm shop gần bạn Shopee"
          className="fixed bottom-24 left-4 z-[1000] flex h-[min(700px,calc(100vh-7.5rem))] w-[min(430px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-orange-200/60 bg-white shadow-2xl transition-all animate-fadeIn sm:left-6"
        >
          {/* Shopee-Themed Header */}
          <header className="flex items-center justify-between bg-gradient-to-r from-[#ee4d2d] via-[#f04d2d] to-[#ff5722] px-4 py-3.5 text-white shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs ring-2 ring-white/40">
                <FiCompass size={22} className="text-white animate-spin-slow" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-bold tracking-tight text-white">
                    Shopee Gần Bạn 📍
                  </h2>
                  <span className="rounded bg-yellow-400 px-1.5 py-0.2 text-[10px] font-black uppercase text-gray-900">
                    GIAO 2H
                  </span>
                </div>
                <p className="text-[11px] text-orange-100">
                  Tìm kiếm shop xung quanh • Tối ưu vận chuyển
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng tìm shop gần bạn"
              title="Đóng"
              className="rounded-full p-1.5 text-white/80 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
            >
              <FiX size={20} />
            </button>
          </header>

          {/* Form & Results Container */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-[#f8f9fa] p-4">
            {/* Search Form Card */}
            <form
              onSubmit={searchNearbyShops}
              className="space-y-3 rounded-xl border border-orange-100 bg-white p-3.5 shadow-xs"
            >
              {/* GPS Button */}
              <button
                type="button"
                onClick={useCurrentLocation}
                disabled={gettingLocation || loading}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  coordinates
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-orange-300 bg-orange-50/70 text-[#ee4d2d] hover:bg-orange-100"
                } disabled:opacity-60`}
              >
                {gettingLocation ? (
                  <FiLoader className="animate-spin" size={16} />
                ) : coordinates ? (
                  <FiCheckCircle size={16} className="text-green-600" />
                ) : (
                  <FiMapPin size={16} />
                )}
                <span>
                  {gettingLocation
                    ? "Đang xác định tọa độ GPS..."
                    : coordinates
                    ? "Đã xác định vị trí của bạn"
                    : "Dùng vị trí GPS hiện tại của tôi"}
                </span>
              </button>

              <div className="relative flex items-center justify-center text-[11px] text-gray-400">
                <span className="h-px w-full bg-gray-200"></span>
                <span className="absolute bg-white px-2">hoặc nhập địa chỉ</span>
              </div>

              {/* Address Input */}
              <div className="relative">
                <input
                  value={address}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    setCoordinates(null);
                  }}
                  maxLength={250}
                  placeholder="Ví dụ: Quận 1, TP. Hồ Chí Minh hoặc Ba Đình, Hà Nội"
                  aria-label="Địa chỉ tìm shop"
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-xs text-gray-800 placeholder-gray-400 focus:border-[#ee4d2d] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ee4d2d]"
                />
              </div>

              {/* Query Input */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Nhu cầu mua sắm (tùy chọn):
                </label>
                <div className="relative flex items-center">
                  <FiSearch className="absolute left-3 text-gray-400" size={14} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    maxLength={300}
                    placeholder="VD: Quần áo, iPhone, Máy tính, Trà sữa..."
                    aria-label="Nhu cầu tìm shop"
                    className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-8 pr-3 py-2 text-xs text-gray-800 placeholder-gray-400 focus:border-[#ee4d2d] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ee4d2d]"
                  />
                </div>
              </div>

              {/* Radius Chips */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                  Bán kính tìm kiếm:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {RADIUS_OPTIONS.map((distance) => (
                    <button
                      key={distance}
                      type="button"
                      onClick={() => setRadiusKm(distance)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        radiusKm === distance
                          ? "border-[#ee4d2d] bg-orange-50 text-[#ee4d2d] ring-1 ring-[#ee4d2d]"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {distance} km
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || gettingLocation}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ee4d2d] to-[#ff5722] py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 hover:shadow-orange-500/30 transition-all hover:scale-[1.01] disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <FiLoader className="animate-spin" size={15} />
                    <span>Shopee AI đang quét các shop lân cận...</span>
                  </>
                ) : (
                  <>
                    <FiSend size={15} />
                    <span>Tìm Shop Gần Nhất Ngay</span>
                  </>
                )}
              </button>
            </form>

            {/* Error Message */}
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 font-medium"
              >
                ⚠️ {error}
              </p>
            )}

            {/* Results Section */}
            {result && (
              <div aria-live="polite" className="space-y-3">
                {/* AI Answer Summary Card */}
                {result.answer && (
                  <div className="rounded-xl border border-orange-100 bg-orange-50/50 p-3 text-xs text-gray-800 leading-relaxed shadow-2xs">
                    <p className="font-semibold text-[#ee4d2d] mb-1 flex items-center gap-1">
                      <FiCompass size={14} />
                      <span>Kết quả phân tích từ AI:</span>
                    </p>
                    <p className="whitespace-pre-wrap">{result.answer}</p>
                  </div>
                )}

                {/* Nearby Shops List */}
                {result.shops?.length > 0 ? (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider pl-1">
                      Các cửa hàng phù hợp nhất gần bạn ({result.shops.length}):
                    </p>

                    {result.shops.map((shop) => {
                      const [longitude, latitude] =
                        shop.location?.coordinates || [];
                      const directionsUrl =
                        Number.isFinite(latitude) && Number.isFinite(longitude)
                          ? `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
                          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              shop.address || shop.name
                            )}`;

                      return (
                        <article
                          key={shop._id}
                          className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs hover:border-[#ee4d2d] transition-all group"
                        >
                          <div className="flex gap-3">
                            <img
                              src={getMediaUrl(shop.avatar)}
                              alt={shop.name}
                              className="h-14 w-14 shrink-0 rounded-full border border-gray-200 object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="bg-[#ee4d2d] text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                                  Yêu Thích
                                </span>
                                <Link
                                  to={`/shop/preview/${shop._id}`}
                                  onClick={() => setIsOpen(false)}
                                  className="font-bold text-xs text-gray-900 group-hover:text-[#ee4d2d] transition-colors truncate"
                                >
                                  {shop.name}
                                </Link>
                              </div>

                              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                                <span className="inline-flex items-center gap-1 rounded bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-[#ee4d2d]">
                                  🚗 Cách {formatDistance(shop.distanceMeters)}
                                </span>
                                <span className="text-[10px] text-green-600 font-semibold bg-green-50 px-1.5 py-0.5 rounded">
                                  ⚡ Giao hỏa tốc
                                </span>
                              </div>

                              <p className="mt-1.5 line-clamp-2 text-[11px] text-gray-500 flex items-start gap-1">
                                <FiMapPin className="shrink-0 text-gray-400 mt-0.5" size={12} />
                                <span>{shop.address}</span>
                              </p>
                            </div>
                          </div>

                          {shop.reason && (
                            <div className="mt-2.5 rounded bg-gray-50 p-2 text-[11px] text-gray-600 border border-gray-100">
                              💡 <span className="font-medium text-gray-800">{shop.reason}</span>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-2.5">
                            <Link
                              to={`/shop/preview/${shop._id}`}
                              onClick={() => setIsOpen(false)}
                              className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-[#ee4d2d] hover:bg-[#d73211] text-white py-1.5 text-xs font-bold transition-colors cursor-pointer"
                            >
                              <AiOutlineShop size={14} />
                              <span>Ghé Shop</span>
                            </Link>

                            <a
                              href={directionsUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 px-3 py-1.5 text-xs font-semibold transition-colors"
                            >
                              <FiNavigation size={13} className="text-[#ee4d2d]" />
                              <span>Chỉ đường</span>
                            </a>

                            {shop.phoneNumber && (
                              <a
                                href={`tel:${shop.phoneNumber}`}
                                title={`Gọi ngay ${shop.phoneNumber}`}
                                className="flex items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 p-2 text-xs transition-colors"
                              >
                                <FiPhoneCall size={13} className="text-green-600" />
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500 space-y-1.5">
                    <AiOutlineShop className="mx-auto text-gray-300" size={36} />
                    <p className="font-semibold text-gray-700">
                      Không tìm thấy shop nào trong bán kính {radiusKm} km
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Hãy thử mở rộng bán kính tìm kiếm (50km - 100km) hoặc nhập khu vực khác.
                    </p>
                  </div>
                )}

                <p className="text-center text-[10px] text-gray-400">
                  Dữ liệu bản đồ & tọa độ © OpenStreetMap & Shopee AI
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Floating Shopee Nearby Shops Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Đóng AI tìm shop gần bạn" : "Mở AI tìm shop gần bạn"}
        className="fixed bottom-6 left-6 z-[999] flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ee4d2d] via-[#f04d2d] to-[#ff5722] p-3 sm:px-4 sm:py-3.5 text-white shadow-xl shadow-orange-500/25 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/40 cursor-pointer group"
      >
        {isOpen ? (
          <FiX size={24} />
        ) : (
          <>
            <div className="relative flex items-center justify-center">
              <FiCompass size={22} className="group-hover:rotate-45 transition-transform" />
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400"></span>
              </span>
            </div>
            <span className="hidden sm:inline-block text-xs font-bold tracking-tight">
              Shop Gần Bạn 📍
            </span>
          </>
        )}
      </button>
    </>
  );
};

export default NearbyShopsAssistant;
