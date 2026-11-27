const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  user: {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: String,
    avatar: String,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  comment: {
    type: String,
    default: "",
    maxlength: 2000,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

reviewSchema.index({ productId: 1, createdAt: -1 });
reviewSchema.index({ eventId: 1, createdAt: -1 });
reviewSchema.index(
  { productId: 1, userId: 1 },
  { unique: true, partialFilterExpression: { productId: { $exists: true } } }
);
reviewSchema.index(
  { eventId: 1, userId: 1 },
  { unique: true, partialFilterExpression: { eventId: { $exists: true } } }
);

module.exports = mongoose.model("Review", reviewSchema);
