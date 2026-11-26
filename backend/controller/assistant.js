const express = require("express");
const Product = require("../model/product");
const Event = require("../model/event");
const Shop = require("../model/shop");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { rankProductCandidates } = require("../utils/productRecommendation");
const {
  buildGenerateContentRequest,
  parseGenerateContentResponse,
} = require("../utils/geminiAssistant");
const { requestGeminiContent } = require("../utils/geminiApi");
const { geocodeAddress } = require("../utils/nominatimGeocoder");
const {
  buildNearbyShopsRequest,
  parseNearbyShopsResponse,
} = require("../utils/nearbyShopAssistant");

const router = express.Router();
const requestBuckets = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const MAX_ACTIVE_EVENTS = 400;
const MAX_PRODUCTS = 500;
const MAX_CANDIDATES = 36;

const limitRequests = (req, res, next) => {
  const now = Date.now();
  const clientId = req.ip || req.socket.remoteAddress || "unknown";
  let bucket = requestBuckets.get(clientId);

  if (!bucket || now - bucket.startedAt >= RATE_LIMIT_WINDOW_MS) {
    bucket = { startedAt: now, count: 0 };
    requestBuckets.set(clientId, bucket);
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return next(
      new ErrorHandler("Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.", 429)
    );
  }
  bucket.count += 1;

  if (requestBuckets.size > 2000) {
    for (const [key, value] of requestBuckets) {
      if (now - value.startedAt >= RATE_LIMIT_WINDOW_MS) {
        requestBuckets.delete(key);
      }
    }
    if (requestBuckets.size > 2000) {
      const oldestClient = requestBuckets.keys().next().value;
      requestBuckets.delete(oldestClient);
    }
  }

  next();
};

const sanitizeHistory = (history) => {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (message) =>
        message &&
        message.role === "user" &&
        typeof message.content === "string"
    )
    .slice(-4)
    .map((message) => message.content.trim().slice(0, 300))
    .filter(Boolean);
};

const askGemini = async (query, history, candidates) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new ErrorHandler(
      "Chưa cấu hình GEMINI_API_KEY trong backend/config/.env.",
      503
    );
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const configuredTimeout = Number(process.env.GEMINI_TIMEOUT_MS || 60000);
  const timeoutMs = Number.isFinite(configuredTimeout)
    ? Math.max(5000, Math.min(configuredTimeout, 120000))
    : 60000;
  const payload = await requestGeminiContent({
    apiKey,
    model,
    requestBody: buildGenerateContentRequest(query, history, candidates),
    timeoutMs,
  });
  return parseGenerateContentResponse(payload, candidates);
};

router.post(
  "/recommend-products",
  limitRequests,
  catchAsyncErrors(async (req, res, next) => {
    const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (!query || query.length > 500) {
      return next(
        new ErrorHandler("Câu hỏi phải có từ 1 đến 500 ký tự.", 400)
      );
    }

    const history = sanitizeHistory(req.body.history);
    const searchQuery = [...history, query].join(" ");
    const now = new Date();
    const activeEvents = await Event.find({
      status: "Active",
      eventStatus: "Running",
      start_Date: { $lte: now },
      Finish_Date: { $gte: now },
      stock: { $gt: 0 },
    })
      .select(
        "productId eventName customName addPrefixToName discountPrice stock bannerImages start_Date Finish_Date eventStatus status createdAt"
      )
      .sort({ createdAt: -1 })
      .limit(MAX_ACTIVE_EVENTS)
      .lean();

    const eventProductIds = [
      ...new Set(activeEvents.map((event) => String(event.productId))),
    ];
    const productFilter = {
      type: { $ne: "event" },
      status: "Active",
      $or: [
        { stock: { $gt: 0 } },
        ...(eventProductIds.length > 0
          ? [{ _id: { $in: eventProductIds } }]
          : []),
      ],
    };
    const products = await Product.find(productFilter)
      .select(
        "name description category tags originalPrice discountPrice stock images brand highlights specifications attributes ratings sold_out status type createdAt"
      )
      .sort({ sold_out: -1, ratings: -1, createdAt: -1 })
      .limit(MAX_PRODUCTS)
      .lean();

    const candidates = rankProductCandidates(
      products,
      activeEvents,
      searchQuery,
      { now: now.getTime(), limit: MAX_CANDIDATES }
    );

    if (candidates.length === 0) {
      return res.status(200).json({
        success: true,
        answer: "Hiện chưa tìm thấy sản phẩm còn hàng phù hợp với yêu cầu của bạn.",
        recommendations: [],
      });
    }

    const result = await askGemini(query, history, candidates);
    res.status(200).json({ success: true, ...result });
  })
);

router.post(
  "/nearby-shops",
  limitRequests,
  catchAsyncErrors(async (req, res, next) => {
    const query =
      typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (query.length > 300) {
      return next(
        new ErrorHandler("Nội dung tìm kiếm tối đa 300 ký tự.", 400)
      );
    }

    const hasCoordinates =
      req.body?.latitude !== undefined &&
      req.body.latitude !== null &&
      req.body?.longitude !== undefined &&
      req.body.longitude !== null &&
      Number.isFinite(Number(req.body.latitude)) &&
      Number.isFinite(Number(req.body.longitude));
    let latitude = hasCoordinates ? Number(req.body.latitude) : NaN;
    let longitude = hasCoordinates ? Number(req.body.longitude) : NaN;
    if (!hasCoordinates) {
      const address =
        typeof req.body?.address === "string" ? req.body.address.trim() : "";
      if (!address || address.length > 250) {
        return next(
          new ErrorHandler(
            "Hãy cho phép vị trí hoặc nhập địa chỉ/tỉnh thành để tìm shop.",
            400
          )
        );
      }

      const geocoded = await geocodeAddress(address);
      latitude = geocoded.latitude;
      longitude = geocoded.longitude;
    }

    if (
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return next(new ErrorHandler("Tọa độ vị trí không hợp lệ.", 400));
    }

    const radiusInput = Number(req.body?.radiusKm || 50);
    const radiusKm = Number.isFinite(radiusInput)
      ? Math.min(Math.max(radiusInput, 1), 200)
      : 50;
    const shops = await Shop.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          key: "location",
          distanceField: "distanceMeters",
          spherical: true,
          maxDistance: radiusKm * 1000,
          query: {
            role: "Seller",
            $or: [
              { approvalStatus: "Approved" },
              { approvalStatus: { $exists: false } },
            ],
          },
        },
      },
      { $limit: 10 },
      {
        $project: {
          name: 1,
          description: 1,
          address: 1,
          avatar: 1,
          phoneNumber: 1,
          location: 1,
          distanceMeters: 1,
        },
      },
    ]);

    if (shops.length === 0) {
      return res.status(200).json({
        success: true,
        aiAvailable: true,
        answer:
          "Chưa tìm thấy shop đã ghim vị trí trong phạm vi này. Bạn có thể tăng bán kính tìm kiếm hoặc thử khu vực khác.",
        shops: [],
        radiusKm,
      });
    }

    const baseResponse = {
      success: true,
      radiusKm,
      shops: shops.map((shop) => ({
        ...shop,
        reason: "Cửa hàng nằm trong nhóm gần vị trí bạn tìm.",
      })),
    };

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(200).json({
        ...baseResponse,
        aiAvailable: false,
        answer:
          "Đã tìm thấy các shop gần bạn. AI chưa khả dụng vì backend chưa cấu hình GEMINI_API_KEY.",
      });
    }

    try {
      const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
      const configuredTimeout = Number(process.env.GEMINI_TIMEOUT_MS || 60000);
      const timeoutMs = Number.isFinite(configuredTimeout)
        ? Math.max(5000, Math.min(configuredTimeout, 120000))
        : 60000;
      const payload = await requestGeminiContent({
        apiKey,
        model,
        requestBody: buildNearbyShopsRequest(query, shops),
        timeoutMs,
      });
      const result = parseNearbyShopsResponse(payload, shops);
      return res.status(200).json({
        ...baseResponse,
        aiAvailable: true,
        answer: result.answer,
        shops: result.shops,
      });
    } catch (error) {
      if (!(error instanceof ErrorHandler)) throw error;
      return res.status(200).json({
        ...baseResponse,
        aiAvailable: false,
        answer: `Đã tìm thấy các shop gần bạn, nhưng AI chưa thể tư vấn: ${error.message}`,
      });
    }
  })
);

module.exports = router;
