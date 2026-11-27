const mongoose = require("mongoose");

const orderCartItemSchema = new mongoose.Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    priceAtPurchase: {
      type: Number,
    },
    originalPriceAtPurchase: {
      type: Number,
    },
  },
  { strict: false }
);

const orderUserSnapshotSchema = new mongoose.Schema(
  { _id: mongoose.Schema.Types.ObjectId },
  { _id: false, strict: false }
);

const orderSchema = new mongoose.Schema({
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Shop",
    index: true,
  },
  shop: {
    type: Object,
  },
  cart: {
    type: [orderCartItemSchema],
    default: undefined,
  },
  shippingAddress: {
    type: Object,
    required: true,
  },
  user: {
    type: orderUserSnapshotSchema,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  couponCode: String,
  subTotalPrice: Number,
  shippingPrice: Number,
  couponDiscount: Number,
  coinDiscount: Number,
  discountPrice: Number,
  sellerRevenue: Number,
  status: {
    type: String,
    default: "Processing",
  },
  paymentInfo: {
    id: {
      type: String,
    },
    status: {
      type: String,
    },
    type: {
      type: String,
    },
  },
  paidAt: {
    type: Date,
    default: Date.now(),
  },
  deliveredAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now(),
  },
});

module.exports = mongoose.model("Order", orderSchema);
