const express = require("express");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { upload } = require("../multer");
const Shop = require("../model/shop");
const Product = require("../model/product");
const Category = require("../model/category");
const Order = require("../model/order");
const ErrorHandler = require("../utils/ErrorHandler");
const { isSeller, isAdmin, isAuthenticated } = require("../middleware/auth");
const { deleteImages, uploadImages } = require("../utils/cloudinaryStorage");

const router = express.Router();

const toEventResponse = (product) => {
  const event = product.toObject ? product.toObject() : product;
  return {
    ...event,
    start_Date: event.eventDetails?.start_Date,
    Finish_Date: event.eventDetails?.Finish_Date,
    status: event.eventDetails?.status || "Running",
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

    const { name, description, categoryId, category, start_Date, Finish_Date } =
      req.body;
    const startDate = new Date(start_Date);
    const finishDate = new Date(Finish_Date);
    if (
      !name ||
      !description ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(finishDate.getTime()) ||
      finishDate <= startDate
    ) {
      return next(new ErrorHandler("Event name, description, and valid dates are required", 400));
    }

    let categoryDoc;
    if (categoryId) {
      categoryDoc = await Category.findOne({
        _id: categoryId,
        status: "Active",
      });
      if (!categoryDoc) {
        return next(new ErrorHandler("Category is invalid or inactive", 400));
      }
    } else if (category) {
      categoryDoc = await Category.findOne({ name: category, status: "Active" });
    }
    if (!categoryDoc && !category) {
      return next(new ErrorHandler("Category is required", 400));
    }

    const images = await uploadImages(
      req.files || [],
      `events/${shop._id}`
    );
    let product;
    try {
      product = await Product.create({
        ...req.body,
        type: "event",
        category: categoryDoc?.name || category,
        categoryId: categoryDoc?._id,
        eventDetails: {
          start_Date: startDate,
          Finish_Date: finishDate,
          status: "Running",
        },
        images,
        shopId: shop._id,
        shop,
      });
    } catch (error) {
      try {
        await deleteImages(images);
      } catch (cleanupError) {
        console.error("Cloudinary event image cleanup failed:", cleanupError.message);
      }
      throw error;
    }

    const event = toEventResponse(product);
    res.status(201).json({ success: true, event, product });
  })
);

router.get(
  "/get-all-events",
  catchAsyncErrors(async (_req, res) => {
    const products = await Product.find({
      type: "event",
      status: "Active",
      "eventDetails.status": "Running",
    }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, events: products.map(toEventResponse) });
  })
);

router.get(
  "/get-all-events/:id",
  catchAsyncErrors(async (req, res) => {
    const products = await Product.find({
      type: "event",
      shopId: req.params.id,
    }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, events: products.map(toEventResponse) });
  })
);

router.delete(
  "/delete-shop-event/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    const event = await Product.findOneAndDelete({
      _id: req.params.id,
      type: "event",
      shopId: req.seller._id,
    });
    if (!event) {
      return next(new ErrorHandler("Event not found with this id!", 404));
    }
    try {
      await deleteImages(event.images || []);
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
    const products = await Product.find({ type: "event" }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, events: products.map(toEventResponse) });
  })
);

router.put(
  "/create-new-review-event",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { user, rating, comment, productId, orderId } = req.body;
    const product = await Product.findOne({ _id: productId, type: "event" });
    if (!product) {
      return next(new ErrorHandler("Event product not found", 404));
    }

    const existingReview = product.reviews.find(
      (review) => String(review.user?._id) === String(req.user._id)
    );
    if (existingReview) {
      existingReview.rating = rating;
      existingReview.comment = comment;
      existingReview.user = user;
    } else {
      product.reviews.push({ user, rating, comment, productId });
    }

    product.ratings =
      product.reviews.reduce((sum, review) => sum + review.rating, 0) /
      product.reviews.length;
    await product.save({ validateBeforeSave: false });

    await Order.findByIdAndUpdate(
      orderId,
      { $set: { "cart.$[item].isReviewed": true } },
      { arrayFilters: [{ "item._id": productId }], new: true }
    );

    res.status(200).json({ success: true, message: "Reviewed successfully!" });
  })
);

module.exports = router;
