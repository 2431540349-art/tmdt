const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { isAuthenticated, isSeller, isAdmin } = require("../middleware/auth");
const Order = require("../model/order");
const Shop = require("../model/shop");
const Product = require("../model/product");
const Event = require("../model/event");
const Cart = require("../model/cart");
const OrderItem = require("../model/orderItem");
const CoupounCode = require("../model/coupounCode");
const { allocateOrderTotals, roundMoney } = require("../utils/orderPricing");
const {
  normalizeSelectedAttributes,
  selectedAttributesMatchProduct,
} = require("../utils/productAttributes");

const getOrderItems = async (order) => {
  if (order.cart?.length) {
    return order.cart.map((item) => {
      const legacyItem =
        typeof item.toObject === "function" ? item.toObject() : item;
      return {
        ...legacyItem,
        itemId: legacyItem._id,
        itemType:
          legacyItem.type === "event" || legacyItem.itemType === "Event"
            ? "Event"
            : "Product",
      };
    });
  }

  return OrderItem.find({ orderId: order._id })
    .sort({ createdAt: 1, _id: 1 })
    .lean();
};

const attachOrderDetails = async (documents) => {
  const orders = documents.map((document) =>
    typeof document.toObject === "function" ? document.toObject() : document
  );
  const ordersNeedingItems = orders.filter(
    (order) => !Array.isArray(order.cart) || order.cart.length === 0
  );
  const orderIds = ordersNeedingItems.map((order) => order._id);
  const detailItems = orderIds.length
    ? await OrderItem.find({ orderId: { $in: orderIds } })
        .sort({ createdAt: 1, _id: 1 })
        .lean()
    : [];
  const itemsByOrder = new Map(orderIds.map((id) => [String(id), []]));
  detailItems.forEach((item) => {
    const list = itemsByOrder.get(String(item.orderId));
    if (list) {
      list.push(item);
    }
  });
  return orders.map((order) => {
    const lines =
      order.cart?.length > 0
        ? order.cart
        : (itemsByOrder.get(String(order._id)) || []).map((item) => ({
            ...item,
            _id: item.itemId,
            type: item.itemType === "Event" ? "event" : "normal",
            discountPrice: item.priceAtPurchase,
            originalPrice: item.originalPriceAtPurchase,
            shopId: item.shopId,
            shop: order.shop,
          }));

    return { ...order, cart: lines };
  });
};

router.post(
  "/create-order",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const {
      cart,
      shippingAddress,
      user,
      totalPrice,
      shippingPrice: requestedShippingPrice = req.body.shipping ?? 0,
      couponDiscount: requestedCouponDiscount = 0,
      coinDiscount: requestedCoinDiscount = 0,
      couponCode,
      paymentInfo,
    } = req.body;
    if (!Array.isArray(cart) || cart.length === 0) {
      return next(new ErrorHandler("Cart is empty.", 400));
    }
    if (!shippingAddress || !Number.isFinite(Number(totalPrice))) {
      return next(new ErrorHandler("Order information is incomplete.", 400));
    }

    const requestedItems = cart.map((item) => ({
      itemId: item?._id,
      itemType:
        item?.type === "event" || item?.itemType === "Event"
          ? "Event"
          : "Product",
      qty: Number(item?.qty),
      selectedAttributes: normalizeSelectedAttributes(
        item?.selectedAttributes || {}
      ),
    }));
    if (
      requestedItems.some(
        (item) =>
          !mongoose.isValidObjectId(item.itemId) ||
          !Number.isInteger(item.qty) ||
          item.qty < 1 ||
          item.selectedAttributes === null
      )
    ) {
      return next(new ErrorHandler("Invalid item information in order.", 400));
    }

    const productIds = requestedItems
      .filter((item) => item.itemType === "Product")
      .map((item) => item.itemId);
    const eventIds = requestedItems
      .filter((item) => item.itemType === "Event")
      .map((item) => item.itemId);
    const [products, events] = await Promise.all([
      Product.find({ _id: { $in: productIds } })
        .populate("shopId", "name avatar")
        .lean(),
      Event.find({ _id: { $in: eventIds } })
        .populate({
          path: "productId",
          select: "name category categoryId originalPrice discountPrice images shopId attributes",
          populate: { path: "shopId", select: "name avatar" },
        })
        .lean(),
    ]);
    const productsById = new Map(
      products.map((product) => [String(product._id), product])
    );
    const eventsById = new Map(
      events.map((event) => [String(event._id), event])
    );
    const now = Date.now();
    const orderItems = requestedItems.map((requestedItem) => {
      let product;
      let event;
      let shopId;
      let shop;
      let name;
      let priceAtPurchase;
      let originalPriceAtPurchase;
      let images;

      if (requestedItem.itemType === "Event") {
        event = eventsById.get(String(requestedItem.itemId));
        product = event?.productId;
        if (
          !event ||
          !product?._id ||
          event.status !== "Active" ||
          event.eventStatus !== "Running" ||
          new Date(event.start_Date).getTime() > now ||
          new Date(event.Finish_Date).getTime() < now ||
          requestedItem.qty > event.stock
        ) {
          return null;
        }
        shopId = event.shopId;
        shop = product.shopId;
        name =
          event.customName ||
          (event.addPrefixToName
            ? `[${event.eventName}] ${product.name}`
            : product.name);
        priceAtPurchase = Number(event.discountPrice);
        originalPriceAtPurchase = Number(
          product.originalPrice ?? product.discountPrice
        );
        images = [
          ...new Set([...(event.bannerImages || []), ...(product.images || [])]),
        ];
      } else {
        product = productsById.get(String(requestedItem.itemId));
        if (
          !product ||
          product.status !== "Active" ||
          product.type !== "normal" ||
          requestedItem.qty > product.stock
        ) {
          return null;
        }
        shopId = product.shopId?._id || product.shopId;
        shop = product.shopId;
        name = product.name;
        priceAtPurchase = Number(product.discountPrice);
        originalPriceAtPurchase = Number(
          product.originalPrice ?? product.discountPrice
        );
        images = product.images || [];
      }

      if (
        !mongoose.isValidObjectId(shopId) ||
        !selectedAttributesMatchProduct(
          requestedItem.selectedAttributes,
          product
        ) ||
        !Number.isFinite(priceAtPurchase) ||
        priceAtPurchase < 0 ||
        !Number.isFinite(originalPriceAtPurchase) ||
        originalPriceAtPurchase < 0
      ) {
        return null;
      }

      return {
        itemId: requestedItem.itemId,
        itemType: requestedItem.itemType,
        productId: product._id,
        shopId,
        shop: {
          _id: shopId,
          name: shop?.name,
          avatar: shop?.avatar,
        },
        categoryId: product.categoryId || undefined,
        category: product.category,
        name,
        images,
        qty: requestedItem.qty,
        selectedAttributes: requestedItem.selectedAttributes,
        priceAtPurchase,
        originalPriceAtPurchase,
      };
    });
    if (orderItems.some((item) => !item)) {
      return next(
        new ErrorHandler(
          "A product is unavailable, out of stock, or has invalid price data.",
          400
        )
      );
    }

    const shopMap = new Map();
    orderItems.forEach((item) => {
      const key = String(item.shopId);
      if (!shopMap.has(key)) {
        shopMap.set(key, {
          shopId: key,
          shop: item.shop,
          items: [],
          subTotalPrice: 0,
        });
      }
      const shopOrder = shopMap.get(key);
      shopOrder.items.push(item);
      shopOrder.subTotalPrice += item.priceAtPurchase * item.qty;
    });
    const shopOrders = [...shopMap.values()];
    shopOrders.forEach((shopOrder) => {
      shopOrder.subTotalPrice = roundMoney(shopOrder.subTotalPrice);
    });

    const subTotalPrice = roundMoney(
      shopOrders.reduce((sum, shopOrder) => sum + shopOrder.subTotalPrice, 0)
    );
    const shippingPrice = Number(requestedShippingPrice);
    const requestedCouponDiscountAmount = Number(requestedCouponDiscount);
    const coinDiscount = Number(requestedCoinDiscount);
    let couponDiscount = 0;
    let normalizedCouponShopId = null;
    if (couponCode) {
      const coupon = await CoupounCode.findOne({
        name: String(couponCode).trim(),
      });
      if (!coupon) {
        return next(new ErrorHandler("Coupon code is invalid.", 400));
      }
      normalizedCouponShopId = String(coupon.shopId);
      const eligibleItems = orderItems.filter(
        (item) =>
          String(item.shopId) === normalizedCouponShopId &&
          (!coupon.selectedProduct ||
            String(item.productId || item.itemId) ===
              String(coupon.selectedProduct))
      );
      const eligibleSubtotal = roundMoney(
        eligibleItems.reduce(
          (sum, item) => sum + item.priceAtPurchase * item.qty,
          0
        )
      );
      if (
        eligibleSubtotal <= 0 ||
        (coupon.minAmount && eligibleSubtotal < coupon.minAmount) ||
        !Number.isFinite(Number(coupon.value)) ||
        coupon.value < 0 ||
        coupon.value > 100
      ) {
        return next(
          new ErrorHandler("Coupon requirements are not met.", 400)
        );
      }
      couponDiscount = roundMoney(
        Math.min(
          (eligibleSubtotal * coupon.value) / 100,
          coupon.maxAmount || Infinity
        )
      );
      if (
        Math.abs(
          couponDiscount - roundMoney(requestedCouponDiscountAmount)
        ) > 0.01
      ) {
        return next(new ErrorHandler("Coupon discount has changed.", 400));
      }
    } else if (Number(requestedCouponDiscountAmount) > 0) {
      return next(
        new ErrorHandler("A valid coupon code is required for this discount.", 400)
      );
    }
    const totalDiscount = roundMoney(couponDiscount + coinDiscount);
    const expectedTotal = roundMoney(
      subTotalPrice + shippingPrice - totalDiscount
    );

    if (
      !Number.isFinite(shippingPrice) ||
      shippingPrice < 0 ||
      !Number.isFinite(requestedCouponDiscountAmount) ||
      requestedCouponDiscountAmount < 0 ||
      !Number.isFinite(couponDiscount) ||
      couponDiscount < 0 ||
      !Number.isFinite(coinDiscount) ||
      coinDiscount < 0 ||
      coinDiscount > 2200 ||
      (normalizedCouponShopId &&
        !mongoose.isValidObjectId(normalizedCouponShopId)) ||
      totalDiscount > subTotalPrice + shippingPrice ||
      Math.abs(roundMoney(totalPrice) - expectedTotal) > 0.01
    ) {
      return next(new ErrorHandler("Order totals are inconsistent.", 400));
    }

    if (couponDiscount > 0) {
      const eligibleShop = shopOrders.find(
        (shopOrder) => shopOrder.shopId === normalizedCouponShopId
      );
      if (!eligibleShop || couponDiscount > eligibleShop.subTotalPrice) {
        return next(
          new ErrorHandler("Coupon discount does not match the cart.", 400)
        );
      }
    }

    const pricedShopOrders = allocateOrderTotals({
      shopOrders,
      shippingPrice,
      couponDiscount,
      coinDiscount,
      couponShopId: normalizedCouponShopId,
    });
    const orderUser = {
      _id: req.user._id,
      name: user?.name || req.user.name,
      email: req.user.email,
      phoneNumber: user?.phoneNumber || req.user.phoneNumber,
      avatar: req.user.avatar,
    };

    const orders = [];
    try {
      for (const shopOrder of pricedShopOrders) {
        const order = await Order.create({
          shopId: shopOrder.shopId,
          shop: shopOrder.shop,
          shippingAddress,
          user: orderUser,
          couponCode:
            shopOrder.shopId === normalizedCouponShopId
              ? String(couponCode).trim()
              : undefined,
          subTotalPrice: shopOrder.subTotalPrice,
          shippingPrice: shopOrder.shippingPrice,
          couponDiscount: shopOrder.couponDiscount,
          coinDiscount: shopOrder.coinDiscount,
          discountPrice: shopOrder.discountPrice,
          totalPrice: shopOrder.totalPrice,
          sellerRevenue: shopOrder.sellerRevenue,
          paymentInfo,
        });
        orders.push(order);

        await OrderItem.insertMany(
          shopOrder.items.map((item) => ({
            orderId: order._id,
            itemId: item.itemId,
            itemType: item.itemType,
            productId: item.productId,
            shopId: item.shopId,
            categoryId: item.categoryId,
            name: item.name,
            category: item.category,
            images: item.images,
            selectedAttributes: item.selectedAttributes,
            qty: item.qty,
            priceAtPurchase: item.priceAtPurchase,
            originalPriceAtPurchase: item.originalPriceAtPurchase,
          }))
        );
      }
    } catch (error) {
      if (orders.length > 0) {
        const createdOrderIds = orders.map((order) => order._id);
        await OrderItem.deleteMany({ orderId: { $in: createdOrderIds } });
        await Order.deleteMany({ _id: { $in: createdOrderIds } });
      }
      return next(new ErrorHandler(error.message, 500));
    }

    const userCart = await Cart.findOne({ userId: req.user._id });
    if (userCart) {
      const purchasedKeys = new Set(
        orderItems.map(
          (item) =>
            `${item.itemType}:${item.itemId}:${JSON.stringify(
              normalizeSelectedAttributes(item.selectedAttributes || {})
            )}`
        )
      );
      userCart.items = userCart.items.filter(
        (item) =>
          !purchasedKeys.has(
            `${item.itemType}:${item.itemId}:${JSON.stringify(
              normalizeSelectedAttributes(item.selectedAttributes || {})
            )}`
          )
      );
      await userCart.save();
    }

    res.status(201).json({
      success: true,
      orders: await attachOrderDetails(orders),
    });
  })
);

// get all orders of user
router.get(
  "/get-all-orders/:userId",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const orders = await Order.find({
        "user._id": req.params.userId,
      }).sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        orders: await attachOrderDetails(orders),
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
        $or: [
          { shopId: req.params.shopId },
          { "cart.shopId": req.params.shopId },
        ],
      }).sort({
        createdAt: -1,
      });

      res.status(200).json({
        success: true,
        orders: await attachOrderDetails(orders),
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
        for (const item of await getOrderItems(order)) {
          await updateStock(item, -1);
        }
      }

      order.status = req.body.status;

      if (req.body.status === "Delivered") {
        order.deliveredAt = Date.now();
        if (!order.paymentInfo) order.paymentInfo = {};
        order.paymentInfo.status = "Succeeded";
        const sellerRevenue = order.sellerRevenue ?? order.totalPrice;
        const serviceCharge = sellerRevenue * 0.1;
        await updateSellerInfo(sellerRevenue - serviceCharge);
      }

      await order.save({ validateBeforeSave: false });

      res.status(200).json({
        success: true,
        order: (await attachOrderDetails([order]))[0],
      });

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
        for (const item of await getOrderItems(order)) {
          await updateStock(item, 1);
        }
      }

      res.status(200).json({
        success: true,
        message: "Order Refund successfull!",
      });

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
        orders: await attachOrderDetails(orders),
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
        for (const item of await getOrderItems(order)) {
          await updateStock(item, -1);
        }
      }

      // Restore stock if delivery failed or cancelled after shipping
      if (
        (status === "Delivery Failed" || status === "Cancelled") &&
        previousStatus !== "Processing" &&
        previousStatus !== "Cancelled" &&
        previousStatus !== "Delivery Failed"
      ) {
        for (const item of await getOrderItems(order)) {
          await updateStock(item, 1);
        }
      }

      // Handle Shop wallet balance credit when order is Delivered
      if (status === "Delivered" && previousStatus !== "Delivered") {
        order.deliveredAt = Date.now();
        if (!order.paymentInfo) order.paymentInfo = {};
        order.paymentInfo.status = "Succeeded";

        const shopId = order.shopId || order.cart?.[0]?.shopId || order.cart?.[0]?.shop?._id;

        if (shopId) {
          const shop = await Shop.findById(shopId);
          if (shop) {
            const sellerRevenue = order.sellerRevenue ?? order.totalPrice;
            const serviceCharge = sellerRevenue * 0.1;
            const netAmount = sellerRevenue - serviceCharge;
            shop.availableBalance = (shop.availableBalance || 0) + netAmount;
            await shop.save();
          }
        }
      }

      // If status changed back from Delivered, revert balance
      if (previousStatus === "Delivered" && status !== "Delivered") {
        const shopId = order.shopId || order.cart?.[0]?.shopId || order.cart?.[0]?.shop?._id;

        if (shopId) {
          const shop = await Shop.findById(shopId);
          if (shop) {
            const sellerRevenue = order.sellerRevenue ?? order.totalPrice;
            const serviceCharge = sellerRevenue * 0.1;
            const netAmount = sellerRevenue - serviceCharge;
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
        order: (await attachOrderDetails([order]))[0],
        message: "Cập nhật trạng thái đơn hàng thành công!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

async function updateStock(item, direction) {
  const Model = item.itemType === "Event" ? Event : Product;
  const product = await Model.findById(item.itemId || item._id);
  if (!product) {
    throw new Error(`Order item not found: ${item.itemId || item._id}`);
  }

  if (direction < 0) {
    product.stock = Math.max(0, product.stock - item.qty);
    product.sold_out = (product.sold_out || 0) + item.qty;
  } else {
    product.stock += item.qty;
    product.sold_out = Math.max(0, (product.sold_out || 0) - item.qty);
  }
  await product.save({ validateBeforeSave: false });
}

module.exports = router;
