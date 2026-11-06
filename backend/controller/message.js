const express = require("express");
const mongoose = require("mongoose");
const Messages = require("../model/messages");
const Conversation = require("../model/conversation");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { upload } = require("../multer");
const { deleteImage, uploadImage } = require("../utils/cloudinaryStorage");

const router = express.Router();
const DEFAULT_PAGE_SIZE = 30;
const MAX_PAGE_SIZE = 100;

router.post(
  "/create-new-message",
  upload.single("images"),
  catchAsyncErrors(async (req, res, next) => {
    const { conversationId, sender, text = "" } = req.body;
    if (
      !mongoose.isValidObjectId(conversationId) ||
      !mongoose.isValidObjectId(sender)
    ) {
      return next(new ErrorHandler("Conversation and sender IDs must be valid ObjectIds", 400));
    }

    let image;
    if (!String(text).trim() && !req.file) {
      return next(new ErrorHandler("A message must contain text or an image", 400));
    }

    const conversation = await Conversation.findById(conversationId).select("members");
    if (!conversation) {
      return next(new ErrorHandler("Conversation not found", 404));
    }
    if (!conversation.members.some((member) => String(member) === String(sender))) {
      return next(new ErrorHandler("Sender is not a member of this conversation", 403));
    }

    if (req.file) {
      image = await uploadImage(req.file, `messages/${conversation._id}`);
    }
    let message;
    try {
      message = await Messages.create({
        conversationId: conversation._id,
        sender: new mongoose.Types.ObjectId(sender),
        text: String(text),
        ...(image ? { images: image } : {}),
      });
    } catch (error) {
      try {
        await deleteImage(image);
      } catch (cleanupError) {
        console.error("Cloudinary message image cleanup failed:", cleanupError.message);
      }
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: { ...message.toObject(), conversationId: String(conversation._id) },
    });
  })
);

router.get(
  "/get-all-messages/:id",
  catchAsyncErrors(async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(new ErrorHandler("Conversation ID must be a valid ObjectId", 400));
    }

    const conversation = await Conversation.findById(req.params.id).select("_id");
    if (!conversation) {
      return next(new ErrorHandler("Conversation not found", 404));
    }

    const requestedLimit = Number(req.query.limit || DEFAULT_PAGE_SIZE);
    if (!Number.isInteger(requestedLimit) || requestedLimit < 1) {
      return next(new ErrorHandler("Message page limit must be a positive integer", 400));
    }
    const limit = Math.min(requestedLimit, MAX_PAGE_SIZE);
    const { beforeCreatedAt, beforeId } = req.query;
    if (Boolean(beforeCreatedAt) !== Boolean(beforeId)) {
      return next(new ErrorHandler("Both message cursor fields are required", 400));
    }

    const filter = { conversationId: conversation._id };
    if (beforeCreatedAt || beforeId) {
      const cursorDate = new Date(beforeCreatedAt);
      if (
        Number.isNaN(cursorDate.getTime()) ||
        !mongoose.isValidObjectId(beforeId)
      ) {
        return next(new ErrorHandler("Message cursor is invalid", 400));
      }
      filter.$or = [
        { createdAt: { $lt: cursorDate } },
        { createdAt: cursorDate, _id: { $lt: beforeId } },
      ];
    }

    const results = await Messages.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1)
      .lean();
    const hasMore = results.length > limit;
    const page = results.slice(0, limit);
    const oldestMessage = page[page.length - 1];
    const nextCursor = hasMore && oldestMessage
      ? {
          createdAt: oldestMessage.createdAt.toISOString(),
          id: String(oldestMessage._id),
        }
      : null;

    res.status(200).json({
      success: true,
      messages: page.reverse().map((message) => ({
        ...message,
        conversationId: String(conversation._id),
      })),
      hasMore,
      nextCursor,
    });
  })
);

module.exports = router;
