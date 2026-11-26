const express = require("express");
const router = express.Router();
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { isAuthenticated, isSeller, isAdmin } = require("../middleware/auth");
const Order = require("../model/order");
const Shop = require("../model/shop");
const Product = require("../model/product");
const Event = require("../model/event");

// create new order
router.post(
  "/create-order",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { cart, shippingAddress, user, totalPrice, paymentInfo } = req.body;

      //   group cart items by shopId
      const shopItemsMap = new Map();

      for (const item of cart) {
        const shopId = item.shopId;
        if (!shopItemsMap.has(shopId)) {
          shopItemsMap.set(shopId, []);
        }
        shopItemsMap.get(shopId).push(item);
      }

      // create an order for each shop
      const orders = [];

      for (const [shopId, items] of shopItemsMap) {
        const order = await Order.create({
          cart: items,
          shippingAddress,
          user,
          totalPrice,
          paymentInfo,
        });
        orders.push(order);
      }

      res.status(201).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get all orders of user
router.get(
  "/get-all-orders/:userId",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const orders = await Order.find({ "user._id": req.params.userId }).sort({
        createdAt: -1,
      });

      res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get all orders of seller
router.get(
  "/get-seller-all-orders/:shopId",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const orders = await Order.find({
        "cart.shopId": req.params.shopId,
      }).sort({
        createdAt: -1,
      });

      res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update order status for seller    ---------------(product)
router.put(
  "/update-order-status/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);

      if (!order) {
        return next(new ErrorHandler("Order not found with this id", 400));
      }
      if (req.body.status === "Transferred to delivery partner") {
        for (const item of order.cart) {
          await updateOrder(item._id, item.qty);
        }
      }

      order.status = req.body.status;

      if (req.body.status === "Delivered") {
        order.deliveredAt = Date.now();
        order.paymentInfo.status = "Succeeded";
        const serviceCharge = order.totalPrice * 0.1;
        await updateSellerInfo(order.totalPrice - serviceCharge);
      }

      await order.save({ validateBeforeSave: false });

      res.status(200).json({
        success: true,
        order,
      });

      async function updateOrder(id, qty) {
        const item = (await Event.findById(id)) || (await Product.findById(id));
        if (!item) {
          throw new Error(`Order item not found: ${id}`);
        }

        item.stock -= qty;
        item.sold_out += qty;

        await item.save({ validateBeforeSave: false });
      }

      async function updateSellerInfo(amount) {
        const seller = await Shop.findById(req.seller.id);

        seller.availableBalance = (seller.availableBalance || 0) + amount;

        await seller.save();
      }
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// give a refund ----- user
router.put(
  "/order-refund/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);

      if (!order) {
        return next(new ErrorHandler("Order not found with this id", 400));
      }

      order.status = req.body.status;

      await order.save({ validateBeforeSave: false });

      res.status(200).json({
        success: true,
        order,
        message: "Order Refund Request successfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// accept the refund ---- seller
router.put(
  "/order-refund-success/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);

      if (!order) {
        return next(new ErrorHandler("Order not found with this id", 400));
      }

      order.status = req.body.status;

      await order.save();

      if (req.body.status === "Refund Success") {
        for (const item of order.cart) {
          await updateOrder(item._id, item.qty);
        }
      }

      res.status(200).json({
        success: true,
        message: "Order Refund successfull!",
      });

      async function updateOrder(id, qty) {
        const item = (await Event.findById(id)) || (await Product.findById(id));
        if (!item) {
          throw new Error(`Order item not found: ${id}`);
        }

        item.stock += qty;
        item.sold_out -= qty;

        await item.save({ validateBeforeSave: false });
      }
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// all orders --- for admin
router.get(
  "/admin-all-orders",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const orders = await Order.find().sort({
        deliveredAt: -1,
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update order status --- for admin
router.put(
  "/admin-update-order-status/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);

      if (!order) {
        return next(new ErrorHandler("Không tìm thấy đơn hàng với mã này!", 404));
      }

      const { status } = req.body;
      const validStatuses = [
        "Processing",
        "Transferred to delivery partner",
        "Shipping",
        "Received",
        "On the way",
        "Delivered",
        "Delivery Failed",
        "Cancelled",
      ];

      if (!validStatuses.includes(status)) {
        return next(new ErrorHandler("Trạng thái đơn hàng không hợp lệ!", 400));
      }

      const previousStatus = order.status;
      order.status = status;

      // Deduct stock if moving from Processing to any shipping/delivery status
      if (
        (status === "Transferred to delivery partner" ||
          status === "Shipping" ||
          status === "On the way" ||
          status === "Delivered") &&
        previousStatus === "Processing"
      ) {
        for (const item of order.cart) {
          const product = await Product.findById(item._id);
          if (product) {
            product.stock = Math.max(0, product.stock - item.qty);
            product.sold_out = (product.sold_out || 0) + item.qty;
            await product.save({ validateBeforeSave: false });
          }
        }
      }

      // Restore stock if delivery failed or cancelled after shipping
      if (
        (status === "Delivery Failed" || status === "Cancelled") &&
        previousStatus !== "Processing" &&
        previousStatus !== "Cancelled" &&
        previousStatus !== "Delivery Failed"
      ) {
        for (const item of order.cart) {
          const product = await Product.findById(item._id);
          if (product) {
            product.stock += item.qty;
            product.sold_out = Math.max(0, (product.sold_out || 0) - item.qty);
            await product.save({ validateBeforeSave: false });
          }
        }
      }

      // Handle Shop wallet balance credit when order is Delivered
      if (status === "Delivered" && previousStatus !== "Delivered") {
        order.deliveredAt = Date.now();
        if (!order.paymentInfo) order.paymentInfo = {};
        order.paymentInfo.status = "Succeeded";

        const shopId =
          order.cart?.[0]?.shopId ||
          order.cart?.[0]?.shop?._id ||
          order.shopId;

        if (shopId) {
          const shop = await Shop.findById(shopId);
          if (shop) {
            const serviceCharge = order.totalPrice * 0.1; // 10% platform fee
            const netAmount = order.totalPrice - serviceCharge;
            shop.availableBalance = (shop.availableBalance || 0) + netAmount;
            await shop.save();
          }
        }
      }

      // If status changed back from Delivered, revert balance
      if (previousStatus === "Delivered" && status !== "Delivered") {
        const shopId =
          order.cart?.[0]?.shopId ||
          order.cart?.[0]?.shop?._id ||
          order.shopId;

        if (shopId) {
          const shop = await Shop.findById(shopId);
          if (shop) {
            const serviceCharge = order.totalPrice * 0.1;
            const netAmount = order.totalPrice - serviceCharge;
            shop.availableBalance = Math.max(
              0,
              (shop.availableBalance || 0) - netAmount
            );
            await shop.save();
          }
        }
      }

      await order.save({ validateBeforeSave: false });

      res.status(200).json({
        success: true,
        order,
        message: "Cập nhật trạng thái đơn hàng thành công!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
