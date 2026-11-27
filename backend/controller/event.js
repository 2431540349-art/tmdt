const express = require("express");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { upload } = require("../multer");
const Shop = require("../model/shop");
const Product = require("../model/product");
const Event = require("../model/event");
const Review = require("../model/review");
const Order = require("../model/order");
const OrderItem = require("../model/orderItem");
const ErrorHandler = require("../utils/ErrorHandler");
const { isSeller, isAdmin, isAuthenticated } = require("../middleware/auth");
const { deleteImages, uploadImages } = require("../utils/cloudinaryStorage");
const {
  attachEventReviews,
  updateAverageRating,
} = require("../utils/reviewService");

const router = express.Router();
const shopFields = "name avatar email description address phoneNumber role createdAt";

const populateEventProduct = (query, options = {}) =>
  query.populate({
    path: "productId",
    select: "-reviews",
    populate: { path: "shopId", select: shopFields },
    ...options,
  });

const toEventResponse = (eventDocument, populatedProduct) => {
  const event = eventDocument.toObject
    ? eventDocument.toObject()
    : eventDocument;
  const product = populatedProduct || event.productId;
  if (!product || !product._id) return null;

  const productData = product.toObject ? product.toObject() : product;
  const shop =
    productData.shopId &&
    productData.shopId._id &&
    typeof productData.shopId.name === "string"
      ? productData.shopId
      : undefined;
  const shopId = shop ? shop._id : event.shopId || productData.shopId;
  delete productData.shop;

  return {
    ...productData,
    _id: event._id,
    productId: productData._id,
    type: "event",
    name:
      event.customName ||
      (event.addPrefixToName
        ? `[${event.eventName}] ${productData.name}`
        : productData.name),
    originalPrice: productData.originalPrice ?? productData.discountPrice,
    discountPrice: event.discountPrice,
    stock: event.stock,
    sold_out: event.sold_out || 0,
    images: [
      ...new Set([
        ...(event.bannerImages || []),
        ...(productData.images || []),
      ]),
    ],
    eventName: event.eventName,
    eventDescription: event.description,
    start_Date: event.start_Date,
    Finish_Date: event.Finish_Date,
    customName: event.customName,
    addPrefixToName: event.addPrefixToName !== false,
    bannerImages: event.bannerImages || [],
    eventStatus: event.eventStatus || "Running",
    status: event.eventStatus || "Running",
    shopId,
    ...(shop ? { shop } : {}),
    reviews: event.reviews || [],
    ratings: event.ratings,
    createdAt: event.createdAt,
  };
};

router.post(
  "/create-event",
  isSeller,
  upload.array("images", 10),
  catchAsyncErrors(async (req, res, next) => {
    const shop = await Shop.findById(req.seller._id);
    if (!shop) {
      return next(new ErrorHandler("Shop Id is invalid!", 400));
    }

    const {
      productId,
      eventName,
      name,
      description,
      customName,
      addPrefixToName,
      discountPrice,
      stock,
      start_Date,
      Finish_Date,
    } = req.body;
    const startDate = new Date(start_Date);
    const finishDate = new Date(Finish_Date);
    if (
      !productId ||
      !(eventName || name) ||
      !discountPrice ||
      stock === undefined ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(finishDate.getTime()) ||
      finishDate <= startDate
    ) {
      return next(
        new ErrorHandler(
          "Event name, product, prices, stock, and valid dates are required",
          400
        )
      );
    }

    const product = await Product.findOne({
      _id: productId,
      shopId: shop._id,
      type: "normal",
    }).populate({ path: "shopId", select: shopFields });
    if (!product) {
      return next(new ErrorHandler("Product not found in this shop", 404));
    }

    const images = await uploadImages(
      req.files || [],
      `events/${shop._id}`
    );
    let event;
    try {
      event = await Event.create({
        eventName: eventName || name,
        description,
        productId: product._id,
        customName: customName || undefined,
        addPrefixToName:
          addPrefixToName !== false && addPrefixToName !== "false",
        discountPrice,
        stock,
        start_Date: startDate,
        Finish_Date: finishDate,
        eventStatus: "Running",
        status: "Active",
        shopId: shop._id,
        bannerImages: images,
      });
    } catch (error) {
      try {
        await deleteImages(images);
      } catch (cleanupError) {
        console.error("Cloudinary event image cleanup failed:", cleanupError.message);
      }
      throw error;
    }

    const responseEvent = toEventResponse(event, product);
    res.status(201).json({
      success: true,
      event: responseEvent,
      product: responseEvent,
    });
  })
);

router.post(
  "/create-event-from-products",
  isSeller,
  upload.array("images", 10),
  catchAsyncErrors(async (req, res, next) => {
    const shop = await Shop.findById(req.seller._id);
    if (!shop) {
      return next(new ErrorHandler("Shop không tồn tại!", 400));
    }

    let {
      eventName,
      description,
      start_Date,
      Finish_Date,
      addPrefixToName,
      items,
    } = req.body;

    if (typeof items === "string") {
      try {
        items = JSON.parse(items);
      } catch (err) {
        return next(new ErrorHandler("Dữ liệu sản phẩm không hợp lệ!", 400));
      }
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return next(
        new ErrorHandler("Vui lòng gắn ít nhất một sản phẩm vào sự kiện sale!", 400)
      );
    }

    const startDate = new Date(start_Date);
    const finishDate = new Date(Finish_Date);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(finishDate.getTime()) ||
      finishDate <= startDate
    ) {
      return next(
        new ErrorHandler(
          "Thời gian diễn ra sự kiện không hợp lệ! Ngày kết thúc phải sau ngày bắt đầu.",
          400
        )
      );
    }

    let bannerImages = [];
    if (req.files && req.files.length > 0) {
      bannerImages = await uploadImages(req.files, `events/${shop._id}`);
    }

    const createdEvents = [];

    for (const item of items) {
      const originalProduct = await Product.findOne({
        _id: item.productId,
        shopId: shop._id,
        type: "normal",
      }).populate({ path: "shopId", select: shopFields });

      if (!originalProduct) {
        continue;
      }

      const discountPriceVal = Number(item.discountPrice);

      if (!discountPriceVal || discountPriceVal <= 0) {
        continue;
      }

      const stockVal =
        item.stock !== undefined && item.stock !== null && item.stock !== ""
          ? Number(item.stock)
          : originalProduct.stock;

      const event = await Event.create({
        eventName: eventName?.trim() || "Chương trình Flash Sale",
        description: description?.trim() || "",
        start_Date: startDate,
        Finish_Date: finishDate,
        eventStatus: "Running",
        productId: originalProduct._id,
        customName: item.customName?.trim() || undefined,
        addPrefixToName: addPrefixToName !== false && addPrefixToName !== "false",
        discountPrice: discountPriceVal,
        stock: stockVal,
        sold_out: 0,
        bannerImages,
        shopId: shop._id,
        status: "Active",
      });

      createdEvents.push(toEventResponse(event, originalProduct));
    }

    if (createdEvents.length === 0) {
      try {
        await deleteImages(bannerImages);
      } catch (error) {
        console.error("Cloudinary event image cleanup failed:", error.message);
      }
      return next(
        new ErrorHandler(
          "Không thể tạo sự kiện! Vui lòng kiểm tra lại sản phẩm và giá khuyến mãi.",
          400
        )
      );
    }

    res.status(201).json({
      success: true,
      events: createdEvents,
      event: createdEvents[0],
      message: `Tạo sự kiện sale thành công cho ${createdEvents.length} sản phẩm!`,
    });
  })
);

router.get(
  "/get-all-events",
  catchAsyncErrors(async (_req, res) => {
    const populatedEvents = await populateEventProduct(
      Event.find({
        status: "Active",
        eventStatus: "Running",
      }).sort({ createdAt: -1 }),
      { match: { status: "Active" } }
    );
    const eventsWithReviews = await attachEventReviews(populatedEvents);
    res.status(200).json({
      success: true,
      events: eventsWithReviews
        .map((event) => toEventResponse(event))
        .filter(Boolean),
    });
  })
);

router.get(
  "/get-all-events/:id",
  catchAsyncErrors(async (req, res) => {
    const events = await populateEventProduct(
      Event.find({
        shopId: req.params.id,
      }).sort({ createdAt: -1 })
    );
    const eventsWithReviews = await attachEventReviews(events);
    res.status(200).json({
      success: true,
      events: eventsWithReviews
        .map((event) => toEventResponse(event))
        .filter(Boolean),
    });
  })
);

router.delete(
  "/delete-shop-event/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      shopId: req.seller._id,
    });
    if (!event) {
      return next(new ErrorHandler("Event not found with this id!", 404));
    }
    try {
      const bannerImages = event.bannerImages || [];
      const imagesStillUsed = await Event.distinct("bannerImages", {
        bannerImages: { $in: bannerImages },
      });
      await deleteImages(
        bannerImages.filter((image) => !imagesStillUsed.includes(image))
      );
    } catch (error) {
      console.error("Cloudinary event image cleanup failed:", error.message);
    }
    res.status(200).json({ success: true, message: "Event Deleted successfully!" });
  })
);

router.get(
  "/admin-all-events",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (_req, res) => {
    const events = await populateEventProduct(
      Event.find().sort({ createdAt: -1 })
    );
    const eventsWithReviews = await attachEventReviews(events);
    res.status(200).json({
      success: true,
      events: eventsWithReviews
        .map((event) => toEventResponse(event))
        .filter(Boolean),
    });
  })
);

router.put(
  "/create-new-review-event",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { rating, comment, productId, orderId } = req.body;
    const event = await Event.findById(productId);
    if (!event) {
      return next(new ErrorHandler("Event not found", 404));
    }
    if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
      return next(new ErrorHandler("Rating must be between 1 and 5.", 400));
    }
    const [ownedOrder, purchasedItem] = await Promise.all([
      Order.exists({ _id: orderId, "user._id": req.user._id }),
      OrderItem.exists({
        orderId,
        itemId: productId,
        itemType: "Event",
      }),
    ]);
    const legacyPurchase = ownedOrder
      ? await Order.exists({
          _id: orderId,
          "user._id": req.user._id,
          "cart._id": productId,
        })
      : false;
    if (!ownedOrder || (!purchasedItem && !legacyPurchase)) {
      return next(new ErrorHandler("Purchased event not found in order.", 404));
    }

    const existingReview = await Review.findOne({
      userId: req.user._id,
      eventId: event._id,
    }).select("_id");
    if (existingReview) {
      return next(new ErrorHandler("Bạn đã đánh giá sự kiện này rồi.", 409));
    }

    const reviewedItem = purchasedItem
      ? await OrderItem.findOne({
          orderId,
          itemId: productId,
          itemType: "Event",
          isReviewed: true,
        }).select("_id")
      : null;
    if (reviewedItem) {
      return next(new ErrorHandler("Sản phẩm trong đơn hàng đã được đánh giá.", 409));
    }

    const review = await Review.findOneAndUpdate(
      { userId: req.user._id, eventId: event._id },
      {
        $set: {
          userId: req.user._id,
          user: {
            _id: req.user._id,
            name: req.user.name,
            avatar: req.user.avatar,
          },
          eventId: event._id,
          rating: Number(rating),
          comment: String(comment || "").slice(0, 2000),
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    await updateAverageRating(Event, event._id, "eventId");

    const orderItem = await OrderItem.findOneAndUpdate(
      { orderId, itemId: productId, itemType: "Event" },
      { $set: { isReviewed: true } },
      { new: true }
    );
    if (!orderItem) {
      const legacyOrder = await Order.findOneAndUpdate(
        {
          _id: orderId,
          "user._id": req.user._id,
          "cart._id": productId,
        },
        { $set: { "cart.$[item].isReviewed": true } },
        { arrayFilters: [{ "item._id": productId }], new: true }
      );
      if (!legacyOrder) {
        return next(new ErrorHandler("Purchased event not found in order.", 404));
      }
    }

    res.status(200).json({
      success: true,
      message: "Reviewed successfully!",
      review,
      isReviewed: true,
    });
  })
);

module.exports = router;
