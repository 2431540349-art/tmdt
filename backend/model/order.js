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
  },
  { strict: false }
);

const orderUserSnapshotSchema = new mongoose.Schema(
  { _id: mongoose.Schema.Types.ObjectId },
  { _id: false, strict: false }
);

const orderSchema = new mongoose.Schema({
  cart: {
    type: [orderCartItemSchema],
    required: true,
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
