const ErrorHandler = require("./ErrorHandler");

const addressCache = new Map();
let geocodeQueue = Promise.resolve();
let lastRequestAt = 0;
const MIN_REQUEST_INTERVAL_MS = 1100;

const geocodeAddress = async (address) => {
  const cacheKey = address.trim().toLocaleLowerCase("vi");
  if (addressCache.has(cacheKey)) return addressCache.get(cacheKey);

  const request = geocodeQueue.then(async () => {
    if (addressCache.has(cacheKey)) return addressCache.get(cacheKey);

    const waitMs = Math.max(
      0,
      MIN_REQUEST_INTERVAL_MS - (Date.now() - lastRequestAt)
    );
    if (waitMs) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      lastRequestAt = Date.now();
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("q", address);
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("limit", "1");
      url.searchParams.set("countrycodes", "vn");

      const response = await fetch(url, {
        headers: {
          "User-Agent":
            process.env.NOMINATIM_USER_AGENT ||
            "MultiVendorEShop/1.0 (shop location search)",
          "Accept-Language": "vi",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new ErrorHandler(
          `Dịch vụ tìm địa chỉ tạm thời gặp lỗi (HTTP ${response.status}).`,
          502
        );
      }

      const results = await response.json();
      if (!Array.isArray(results) || results.length === 0) {
        throw new ErrorHandler(
          "Không tìm thấy địa chỉ này. Hãy thử nhập tỉnh/thành hoặc địa chỉ rõ hơn.",
          404
        );
      }

      const latitude = Number(results[0].lat);
      const longitude = Number(results[0].lon);
      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        throw new ErrorHandler(
          "Dịch vụ địa chỉ trả về tọa độ không hợp lệ.",
          502
        );
      }

      const location = {
        latitude,
        longitude,
        displayName: String(results[0].display_name || address).slice(0, 300),
      };
      addressCache.set(cacheKey, location);
      if (addressCache.size > 500) {
        addressCache.delete(addressCache.keys().next().value);
      }
      return location;
    } catch (error) {
      if (error instanceof ErrorHandler) throw error;
      if (error.name === "AbortError") {
        throw new ErrorHandler(
          "Tìm địa chỉ mất quá nhiều thời gian. Vui lòng thử lại.",
          504
        );
      }
      throw new ErrorHandler(
        "Không thể kết nối dịch vụ tìm địa chỉ. Vui lòng thử lại.",
        503
      );
    } finally {
      clearTimeout(timeout);
    }
  });

  geocodeQueue = request.catch(() => undefined);
  return request;
};

module.exports = { geocodeAddress };
