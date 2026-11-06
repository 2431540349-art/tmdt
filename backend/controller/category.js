const express = require("express");
const Category = require("../model/category");
const { isAuthenticated, isAdmin } = require("../middleware/auth");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");
const { upload } = require("../multer");
const { uploadImage } = require("../utils/cloudinaryStorage");

const router = express.Router();

const createSlug = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

router.get(
  "/",
  catchAsyncErrors(async (req, res) => {
    const categories = await Category.find({ status: "Active" }).sort({ name: 1 });
    res.status(200).json({ success: true, categories });
  })
);

router.get(
  "/manage",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (_req, res) => {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({ success: true, categories });
  })
);

router.post(
  "/upload-image",
  isAuthenticated,
  isAdmin("Admin"),
  upload.single("image"),
  catchAsyncErrors(async (req, res, next) => {
    if (!req.file) {
      return next(new ErrorHandler("Please upload a category image", 400));
    }
    const image = await uploadImage(req.file, "categories");
    res.status(201).json({ success: true, image });
  })
);

router.post(
  "/",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const { name, description = "", image = "" } = req.body;
    if (!name || !name.trim()) {
      return next(new ErrorHandler("Category name is required", 400));
    }

    const slug = createSlug(name);
    if (!slug) {
      return next(new ErrorHandler("Category name must contain letters or numbers", 400));
    }
    const existing = await Category.findOne({ slug });
    if (existing) {
      return next(new ErrorHandler("Category already exists", 409));
    }

    const category = await Category.create({ name, slug, description, image });
    res.status(201).json({ success: true, category });
  })
);

router.put(
  "/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new ErrorHandler("Category not found", 404));
    }

    const { name, description, image, status } = req.body;
    if (name !== undefined) {
      if (!name.trim()) {
        return next(new ErrorHandler("Category name cannot be empty", 400));
      }
      const slug = createSlug(name);
      if (!slug) {
        return next(new ErrorHandler("Category name must contain letters or numbers", 400));
      }
      const duplicate = await Category.findOne({
        slug,
        _id: { $ne: category._id },
      });
      if (duplicate) {
        return next(new ErrorHandler("Category already exists", 409));
      }
      category.name = name.trim();
      category.slug = slug;
    }
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (status !== undefined) {
      if (!["Active", "Hidden", "Disabled"].includes(status)) {
        return next(new ErrorHandler("Invalid category status", 400));
      }
      category.status = status;
    }

    await category.save();
    res.status(200).json({ success: true, category });
  })
);

module.exports = router;
