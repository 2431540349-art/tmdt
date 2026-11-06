const express = require("express");
const mongoose = require("mongoose");
const Messages = require("../model/messages");
const Conversation = require("../model/conversation");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { upload } = require("../multer");
const path = require("path");

const router = express.Router();
const MAX_MESSAGES_PER_BUCKET = 100;
const MAX_WRITE_RETRIES = 5;

const flattenBucket = (bucket) =>
  bucket.messages.map((message) => ({
    ...message.toObject(),
    conversationId: String(bucket.conversationId),
  }));

const sameBucketMessages = (left, right) =>
  left.length === right.length &&
  left.every((message, index) => String(message._id) === String(right[index]._id));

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

    const image = req.file ? path.basename(req.file.filename) : undefined;
    if (!String(text).trim() && !image) {
      return next(new ErrorHandler("A message must contain text or an image", 400));
    }

    const message = {
      _id: new mongoose.Types.ObjectId(),
      sender: new mongoose.Types.ObjectId(sender),
      text: String(text),
      ...(image ? { images: image } : {}),
      createdAt: new Date(),
    };

    for (let attempt = 0; attempt < MAX_WRITE_RETRIES; attempt += 1) {
      const conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        return next(new ErrorHandler("Conversation not found", 404));
      }

      const isMember = conversation.members.some(
        (member) => String(member) === String(message.sender)
      );
      if (!isMember) {
        return next(new ErrorHandler("Sender is not a member of this conversation", 403));
      }

      if (conversation.messages.length < MAX_MESSAGES_PER_BUCKET) {
        const result = await Conversation.updateOne(
          {
            _id: conversation._id,
            __v: conversation.__v,
            messages: { $size: conversation.messages.length },
          },
          {
            $push: { messages: message },
            $inc: { __v: 1 },
          }
        );
        if (result.modifiedCount === 1) {
          return res.status(201).json({
            success: true,
            message: { ...message, conversationId: String(conversation._id) },
          });
        }
        continue;
      }

      const page = new Messages({
        conversationId: conversation._id,
        bucketNumber: conversation.nextBucketNumber,
        messages: conversation.messages,
      });
      try {
        await page.save();
      } catch (error) {
        if (error.code === 11000) {
          const existingPage = await Messages.findOne({
            conversationId: conversation._id,
            bucketNumber: conversation.nextBucketNumber,
          });
          if (
            !existingPage ||
            !sameBucketMessages(existingPage.messages, conversation.messages)
          ) {
            continue;
          }
        } else {
          throw error;
        }
      }

      const result = await Conversation.updateOne(
        {
          _id: conversation._id,
          __v: conversation.__v,
          nextBucketNumber: conversation.nextBucketNumber,
          "messages.99": { $exists: true },
        },
        {
          $set: { messages: [message] },
          $inc: { __v: 1, nextBucketNumber: 1 },
        }
      );
      if (result.modifiedCount === 1) {
        return res.status(201).json({
          success: true,
          message: { ...message, conversationId: String(conversation._id) },
        });
      }

      await Messages.deleteOne({ _id: page._id });
    }

    return next(new ErrorHandler("Could not append message after concurrent updates; retry the request", 409));
  })
);

router.get(
  "/get-all-messages/:id",
  catchAsyncErrors(async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(new ErrorHandler("Conversation ID must be a valid ObjectId", 400));
    }

    const conversation = await Conversation.findById(req.params.id).select("messages");
    if (!conversation) {
      return next(new ErrorHandler("Conversation not found", 404));
    }
    const buckets = await Messages.find({ conversationId: conversation._id }).sort({
      bucketNumber: 1,
    });
    const messages = [
      ...buckets.flatMap(flattenBucket),
      ...conversation.messages.map((message) => ({
        ...message.toObject(),
        conversationId: String(conversation._id),
      })),
    ];

    res.status(200).json({ success: true, messages });
  })
);

module.exports = router;
