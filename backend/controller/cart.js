const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../model/cart");
const Event = require("../model/event");
const Product = require("../model/product");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { isAuthenticated } = require("../middleware/auth");
const {
  normalizeSelectedAttributes,
  selectedAttributesMatchProduct,
} = require("../utils/productAttributes");

const router = express.Router();
const shopFields = "name avatar email description address phoneNumber role createdAt";

const toPlain = (document) =>
  document && typeof document.toObject === "function"
    ? document.toObject()
    : document;

const eventIsPurchasable = (event, now = Date.now()) =>
  event.status === "Active" &&
  event.eventStatus === "Running" &&
  new Date(event.start_Date).getTime() <= now &&
  new Date(event.Finish_Date).getTime() >= now;

const resolveCartItems = async (cart) => {
  const productIds = cart.items
    .filter((item) => item.itemType === "Product")
    .map((item) => item.itemId);
  const eventIds = cart.items
    .filter((item) => item.itemType === "Event")
    .map((item) => item.itemId);

  const [products, events] = await Promise.all([
    Product.find({ _id: { $in: productIds } })
      .populate({ path: "shopId", select: shopFields })
      .lean(),
    Event.find({ _id: { $in: eventIds } })
      .populate({
        path: "productId",
        select: "-reviews",
        populate: { path: "shopId", select: shopFields },
      })
      .lean(),
  ]);

  const productsById = new Map(
    products.map((product) => [String(product._id), product])
  );
  const eventsById = new Map(events.map((event) => [String(event._id), event]));
  const now = Date.now();

  return cart.items.flatMap((item) => {
    let data;
    if (item.itemType === "Event") {
      const event = eventsById.get(String(item.itemId));
      if (!event || !event.productId || !event.productId._id) return [];
      const product = toPlain(event.productId);
      const shop = product.shopId;
      data = {
        ...product,
        _id: event._id,
        productId: product._id,
        type: "event",
        name:
          event.customName ||
          (event.addPrefixToName
            ? `[${event.eventName}] ${product.name}`
            : product.name),
        originalPrice: product.originalPrice ?? product.discountPrice,
        discountPrice: event.discountPrice,
        stock: eventIsPurchasable(event, now) ? event.stock : 0,
        images: [
          ...new Set([
            ...(event.bannerImages || []),
            ...(product.images || []),
          ]),
        ],
        eventName: event.eventName,
        shopId: shop?._id || event.shopId,
        ...(shop ? { shop } : {}),
      };
    } else {
      data = productsById.get(String(item.itemId));
      if (!data) return [];
      data = { ...data, type: "normal" };
    }

    return [
      {
        ...data,
        selectedAttributes: item.selectedAttributes || {},
        cartItemId: `${item.itemType}:${item.itemId}:${JSON.stringify(
          normalizeSelectedAttributes(item.selectedAttributes || {})
        )}`,
        qty: item.quantity,
      },
    ];
  });
};

const findPurchasableItem = async (itemType, itemId) => {
  const now = new Date();
  if (itemType === "Product") {
    const product = await Product.findOne({
      _id: itemId,
      status: "Active",
      type: "normal",
    });
    if (!product || product.stock < 1) return null;
    return { stock: product.stock, product };
  }
  if (itemType === "Event") {
    const event = await Event.findOne({
      _id: itemId,
      status: "Active",
      eventStatus: "Running",
      start_Date: { $lte: now },
      Finish_Date: { $gte: now },
      stock: { $gt: 0 },
    });
    if (!event) return null;
    return { stock: event.stock, product: await Product.findById(event.productId) };
  }
  return null;
};

router.get(
  "/",
  isAuthenticated,
  catchAsyncErrors(async (req, res) => {
    const cart = await Cart.findOneAndUpdate(
      { userId: req.user._id },
      { $setOnInsert: { userId: req.user._id, items: [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const items = await resolveCartItems(cart);
    res.status(200).json({ success: true, items });
  })
);

router.put(
  "/items",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { itemId, itemType, quantity } = req.body;
    const selectedAttributes = normalizeSelectedAttributes(
      req.body.selectedAttributes || {}
    );
    if (
      !mongoose.isValidObjectId(itemId) ||
      !["Product", "Event"].includes(itemType) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      selectedAttributes === null
    ) {
      return next(new ErrorHandler("Thông tin sản phẩm trong giỏ không hợp lệ.", 400));
    }

    const item = await findPurchasableItem(itemType, itemId);
    if (!item) {
      return next(
        new ErrorHandler("Sản phẩm không còn bán hoặc sự kiện đã kết thúc.", 404)
      );
    }
    if (!selectedAttributesMatchProduct(selectedAttributes, item.product)) {
      return next(new ErrorHandler("Phân loại sản phẩm không hợp lệ.", 400));
    }
    if (quantity > item.stock) {
      return next(
        new ErrorHandler("Số lượng trong giỏ vượt quá tồn kho hiện tại.", 400)
      );
    }

    const cart = await Cart.findOneAndUpdate(
      { userId: req.user._id },
      { $setOnInsert: { userId: req.user._id, items: [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const existing = cart.items.find(
      (cartItem) =>
        cartItem.itemType === itemType &&
        String(cartItem.itemId) === String(itemId) &&
        JSON.stringify(
          normalizeSelectedAttributes(cartItem.selectedAttributes || {})
        ) === JSON.stringify(selectedAttributes)
    );
    if (existing) {
      existing.quantity = quantity;
    } else {
      cart.items.push({ itemId, itemType, quantity, selectedAttributes });
    }
    await cart.save();

    res.status(200).json({
      success: true,
      items: await resolveCartItems(cart),
    });
  })
);

router.delete(
  "/items/:itemType/:itemId",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { itemType, itemId } = req.params;
    let requestedAttributes = {};
    if (req.query.selectedAttributes) {
      try {
        requestedAttributes = JSON.parse(req.query.selectedAttributes);
      } catch {
        return next(new ErrorHandler("Phân loại sản phẩm không hợp lệ.", 400));
      }
    }
    const selectedAttributes =
      normalizeSelectedAttributes(requestedAttributes);
    if (
      !mongoose.isValidObjectId(itemId) ||
      !["Product", "Event"].includes(itemType) ||
      selectedAttributes === null
    ) {
      return next(new ErrorHandler("Sản phẩm trong giỏ không hợp lệ.", 400));
    }

    const cart = await Cart.findOne({
      userId: req.user._id,
    });
    if (cart) {
      cart.items = cart.items.filter(
        (item) =>
          item.itemType !== itemType ||
          String(item.itemId) !== String(itemId) ||
          JSON.stringify(
            normalizeSelectedAttributes(item.selectedAttributes || {})
          ) !== JSON.stringify(selectedAttributes)
      );
      await cart.save();
    }
    const updatedCart =
      cart ||
      (await Cart.findOneAndUpdate(
        { userId: req.user._id },
        { $setOnInsert: { userId: req.user._id, items: [] } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      ));
    res.status(200).json({
      success: true,
      items: await resolveCartItems(updatedCart),
    });
  })
);

router.delete(
  "/",
  isAuthenticated,
  catchAsyncErrors(async (req, res) => {
    const ids = Array.isArray(req.body?.itemIds)
      ? req.body.itemIds.filter(mongoose.isValidObjectId)
      : [];
    if (ids.length > 0) {
      await Cart.updateOne(
        { userId: req.user._id },
        { $pull: { items: { itemId: { $in: ids } } } }
      );
    } else {
      await Cart.updateOne(
        { userId: req.user._id },
        { $set: { items: [] } },
        { upsert: true }
      );
    }
    const cart = await Cart.findOne({ userId: req.user._id });
    res.status(200).json({
      success: true,
      items: cart ? await resolveCartItems(cart) : [],
    });
  })
);

module.exports = router;
