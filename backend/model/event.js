const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  eventName: {
    type: String,
    required: true,
  },
  description: String,
  start_Date: {
    type: Date,
    required: true,
  },
  Finish_Date: {
    type: Date,
    required: true,
  },
  eventStatus: {
    type: String,
    default: "Running",
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
    index: true,
  },
  customName: String,
  addPrefixToName: {
    type: Boolean,
    default: true,
  },
  discountPrice: {
    type: Number,
    required: true,
  },
  stock: {
    type: Number,
    required: true,
  },
  sold_out: {
    type: Number,
    default: 0,
  },
  bannerImages: [String],
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Shop",
    required: true,
  },
  reviews: [
    {
      user: Object,
      rating: Number,
      comment: String,
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  ratings: Number,
  status: {
    type: String,
    enum: ["Active", "Hidden", "Disabled"],
    default: "Active",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

eventSchema.index({ shopId: 1, createdAt: -1 });
eventSchema.index({ status: 1, eventStatus: 1, createdAt: -1 });

module.exports = mongoose.model("Event", eventSchema);
