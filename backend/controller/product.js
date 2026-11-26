const express = require("express");
const { isSeller, isAuthenticated, isAdmin } = require("../middleware/auth");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const router = express.Router();
const Product = require("../model/product");
const Category = require("../model/category");
const Order = require("../model/order");
const Shop = require("../model/shop");
const { upload } = require("../multer");
const ErrorHandler = require("../utils/ErrorHandler");
const { deleteImages, uploadImages } = require("../utils/cloudinaryStorage");

const shopFields = "name avatar email description address phoneNumber role createdAt";

const populateShop = (query) =>
  query.populate({ path: "shopId", select: shopFields });

const toProductResponse = (document) => {
  const product = document.toObject ? document.toObject() : document;
  const shop =
    product.shopId &&
    product.shopId._id &&
    typeof product.shopId.name === "string"
      ? product.shopId
      : undefined;
  const shopId = shop ? shop._id : product.shopId;

  delete product.shop;
  return {
    ...product,
    shopId,
    ...(shop ? { shop } : {}),
  };
};

// create product
router.post(
  "/create-product",
  upload.array("images", 10),
  catchAsyncErrors(async (req, res, next) => {
    let uploadedImages = [];
    try {
      const shopId = req.body.shopId;
      const shop = await Shop.findById(shopId);
      if (!shop) {
        return next(new ErrorHandler("Shop Id is invalid!", 400));
      } else {
        const files = req.files || [];
        let imageUrls = [];

        const productData = { ...req.body, type: "normal" };

        if (productData.attributes) {
          if (typeof productData.attributes === "string") {
            try {
              productData.attributes = JSON.parse(productData.attributes);
            } catch (e) {
              productData.attributes = [];
            }
          }
        }
        if (productData.categoryId) {
          const category = await Category.findById(productData.categoryId);
          if (!category || category.status !== "Active") {
            return next(new ErrorHandler("Category is invalid or inactive", 400));
          }
          productData.category = category.name;
        } else if (productData.category) {
          const category = await Category.findOne({
            name: productData.category,
            status: "Active",
          });
          if (category) productData.categoryId = category._id;
        }
        if (productData.images) {
          const bodyImgs = Array.isArray(productData.images)
            ? productData.images
            : [productData.images];
          bodyImgs.forEach((img) => {
            if (typeof img === "string" && img.trim() !== "") {
              imageUrls.push(img.trim());
            }
          });
        }

        uploadedImages = await uploadImages(files, `products/${shop._id}`);
        productData.images = [...uploadedImages, ...imageUrls];
        delete productData.shop;

        const product = await Product.create(productData);
        const populatedProduct = await populateShop(
          Product.findById(product._id)
        );

        res.status(201).json({
          success: true,
          product: toProductResponse(populatedProduct),
        });
      }
    } catch (error) {
      try {
        await deleteImages(uploadedImages);
      } catch (cleanupError) {
        console.error("Cloudinary product image cleanup failed:", cleanupError.message);
      }
      return next(new ErrorHandler(error.message || error, 400));
    }
  })
);

// get all products of a shop
router.get(
  "/get-all-products-shop/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await populateShop(
        Product.find({
          shopId: req.params.id,
          type: "normal",
        })
      );

      res.status(201).json({
        success: true,
        products: products.map(toProductResponse),
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);

// edit product of a shop
router.put(
  "/update-product/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const productId = req.params.id;
      const product = await Product.findOne({
        _id: productId,
        type: "normal",
      });

      if (!product) {
        return next(new ErrorHandler("Product not found with this id!", 404));
      }

      const {
        name,
        description,
        category,
        categoryId,
        tags,
        originalPrice,
        discountPrice,
        stock,
        brand,
        warranty,
        origin,
        highlights,
        images,
        attributes,
      } = req.body;

      if (name) product.name = name;
      if (description) product.description = description;
      if (category) product.category = category;
      if (category && categoryId === undefined) {
        const selectedCategory = await Category.findOne({
          name: category,
          status: "Active",
        });
        product.categoryId = selectedCategory ? selectedCategory._id : null;
      }
      if (categoryId !== undefined) {
        if (!categoryId) {
          product.categoryId = undefined;
        } else {
          const selectedCategory = await Category.findById(categoryId);
          if (!selectedCategory || selectedCategory.status !== "Active") {
            return next(new ErrorHandler("Category is invalid or inactive", 400));
          }
          product.categoryId = selectedCategory._id;
          product.category = selectedCategory.name;
        }
      }
      if (tags !== undefined) product.tags = tags;
      if (originalPrice !== undefined) product.originalPrice = originalPrice;
      if (discountPrice !== undefined) product.discountPrice = discountPrice;
      if (stock !== undefined) product.stock = stock;
      if (brand !== undefined) product.brand = brand;
      if (warranty !== undefined) product.warranty = warranty;
      if (origin !== undefined) product.origin = origin;
      if (highlights !== undefined) product.highlights = highlights;
      if (images) product.images = images;
      if (attributes !== undefined) {
        if (typeof attributes === "string") {
          try {
            product.attributes = JSON.parse(attributes);
          } catch (e) {
            product.attributes = [];
          }
        } else {
          product.attributes = attributes;
        }
      }

      await product.save();
      await product.populate({ path: "shopId", select: shopFields });

      res.status(200).json({
        success: true,
        message: "Product updated successfully!",
        product: toProductResponse(product),
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);

// update product status (Active, Hidden, Disabled) - replaces delete
router.put(
  "/update-product-status/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const productId = req.params.id;
      const { status } = req.body;

      if (!["Active", "Hidden", "Disabled"].includes(status)) {
        return next(new ErrorHandler("Trạng thái không hợp lệ!", 400));
      }

      const product = await Product.findOneAndUpdate(
        { _id: productId, type: "normal" },
        { status },
        { new: true }
      ).populate({ path: "shopId", select: shopFields });

      if (!product) {
        return next(new ErrorHandler("Không tìm thấy sản phẩm!", 404));
      }

      res.status(200).json({
        success: true,
        message: `Đã cập nhật trạng thái sản phẩm thành: ${
          status === "Hidden"
            ? "Ẩn"
            : status === "Disabled"
            ? "Vô hiệu hóa"
            : "Hoạt động"
        }`,
        product: toProductResponse(product),
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);

// delete product of a shop (soft delete / status disable fallback)
router.delete(
  "/delete-shop-product/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const productId = req.params.id;

      // Soft delete by setting status to Disabled
      const product = await Product.findOneAndUpdate(
        { _id: productId, type: "normal" },
        { status: "Disabled" },
        { new: true }
      );

      if (!product) {
        return next(new ErrorHandler("Product not found with this id!", 500));
      }

      res.status(201).json({
        success: true,
        message: "Sản phẩm đã được vô hiệu hóa!",
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);

// get all products
router.get(
  "/get-all-products",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await populateShop(
        Product.find({
          type: "normal",
          status: "Active",
        }).sort({ createdAt: -1 })
      );

      res.status(201).json({
        success: true,
        products: products.map(toProductResponse),
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);

// review for a product
router.put(
  "/create-new-review",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { user, rating, comment, productId, orderId } = req.body;

      const product = await Product.findOne({ _id: productId, type: "normal" });
      if (!product) {
        return next(new ErrorHandler("Product not found!", 404));
      }

      const review = {
        user,
        rating,
        comment,
        productId,
      };

      const isReviewed = product.reviews.find(
        (rev) => rev.user._id === req.user._id
      );

      if (isReviewed) {
        product.reviews.forEach((rev) => {
          if (rev.user._id === req.user._id) {
            (rev.rating = rating), (rev.comment = comment), (rev.user = user);
          }
        });
      } else {
        product.reviews.push(review);
      }

      let avg = 0;

      product.reviews.forEach((rev) => {
        avg += rev.rating;
      });

      product.ratings = avg / product.reviews.length;

      await product.save({ validateBeforeSave: false });

      await Order.findByIdAndUpdate(
        orderId,
        { $set: { "cart.$[elem].isReviewed": true } },
        { arrayFilters: [{ "elem._id": productId }], new: true }
      );

      res.status(200).json({
        success: true,
        message: "Reviwed succesfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  })
);

// all products --- for admin
router.get(
  "/admin-all-products",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await populateShop(
        Product.find({ type: "normal" }).sort({
          createdAt: -1,
        })
      );
      res.status(201).json({
        success: true,
        products: products.map(toProductResponse),
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
