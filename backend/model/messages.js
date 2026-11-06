const mongoose = require("mongoose");

const bucketMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    text: {
      type: String,
      default: "",
    },
    images: {
      type: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const messagesSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    bucketNumber: {
      type: Number,
      required: true,
    },
    messages: {
      type: [bucketMessageSchema],
      default: [],
    },
  },
  { timestamps: true }
);

messagesSchema.index({ conversationId: 1, bucketNumber: 1 }, { unique: true });

module.exports = mongoose.model("Messages", messagesSchema);
