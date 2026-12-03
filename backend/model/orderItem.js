const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order",
    required: true,
  },
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "itemType",
    required: true,
  },
  itemType: {
    type: String,
    enum: ["Product", "Event"],
    required: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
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
  name: {
    type: String,
    required: true,
  },
  category: String,
  images: [String],
  selectedAttributes: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  qty: {
    type: Number,
    min: 1,
    required: true,
  },
  priceAtPurchase: {
    type: Number,
    min: 0,
    required: true,
  },
  originalPriceAtPurchase: {
    type: Number,
    min: 0,
    required: true,
  },
  isReviewed: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

orderItemSchema.index({ orderId: 1, createdAt: 1 });
orderItemSchema.index({ orderId: 1, itemId: 1, itemType: 1 });

module.exports = mongoose.model("OrderItem", orderItemSchema);
