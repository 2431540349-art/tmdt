const express = require("express");
const mongoose = require("mongoose");
const Conversation = require("../model/conversation");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { isSeller, isAuthenticated } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/create-new-conversation",
  catchAsyncErrors(async (req, res, next) => {
    const { groupTitle, userId, sellerId } = req.body;
    if (
      !groupTitle ||
      !mongoose.isValidObjectId(userId) ||
      !mongoose.isValidObjectId(sellerId)
    ) {
      return next(new ErrorHandler("A group title and valid member IDs are required", 400));
    }

    const existingConversation = await Conversation.findOne({
      $or: [
        { groupTitle },
        { members: { $all: [userId, sellerId] } },
      ],
    });
    if (existingConversation) {
      return res.status(200).json({
        success: true,
        conversation: existingConversation,
      });
    }

    const conversation = await Conversation.create({
      members: [userId, sellerId],
      groupTitle,
    });
    return res.status(201).json({ success: true, conversation });
  })
);

router.get(
  "/get-all-conversation-seller/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(new ErrorHandler("Member ID must be a valid ObjectId", 400));
    }
    const conversations = await Conversation.find({
      members: req.params.id,
    }).sort({ updatedAt: -1, createdAt: -1 });
    return res.status(200).json({ success: true, conversations });
  })
);

router.get(
  "/get-all-conversation-user/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(new ErrorHandler("Member ID must be a valid ObjectId", 400));
    }
    const conversations = await Conversation.find({
      members: req.params.id,
    }).sort({ updatedAt: -1, createdAt: -1 });
    return res.status(200).json({ success: true, conversations });
  })
);

router.put(
  "/update-last-message/:id",
  catchAsyncErrors(async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(new ErrorHandler("Conversation ID must be a valid ObjectId", 400));
    }
    const { lastMessage, lastMessageId } = req.body;
    if (lastMessageId && !mongoose.isValidObjectId(lastMessageId)) {
      return next(new ErrorHandler("Last message sender ID must be a valid ObjectId", 400));
    }

    const conversation = await Conversation.findByIdAndUpdate(
      req.params.id,
      { lastMessage, lastMessageId },
      { new: true, runValidators: true }
    );
    if (!conversation) {
      return next(new ErrorHandler("Conversation not found", 404));
    }
    return res.status(200).json({ success: true, conversation });
  })
);

module.exports = router;
