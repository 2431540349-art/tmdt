const Shop = require("../model/shop");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const express = require("express");
const { isSeller, isAuthenticated, isAdmin } = require("../middleware/auth");
const Withdraw = require("../model/withdraw");
const sendMail = require("../utils/sendMail");
const router = express.Router();

// create withdraw request --- only for seller
router.post(
  "/create-withdraw-request",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    const amount = Number(req.body.amount);
    const shop = await Shop.findById(req.seller._id);
    if (!shop) {
      return next(new ErrorHandler("Shop not found.", 404));
    }
    if (!Number.isFinite(amount) || amount < 50000) {
      return next(new ErrorHandler("Minimum withdrawal is 50,000 VND.", 400));
    }
    if (amount > (shop.availableBalance || 0)) {
      return next(new ErrorHandler("Insufficient available balance.", 400));
    }

    const withdraw = await Withdraw.create({
      sellerId: shop._id,
      seller: req.seller,
      amount,
    });
    shop.availableBalance -= amount;
    await shop.save();

    await sendMail({
      email: req.seller.email,
      subject: "Withdraw Request",
      message: `Hello ${req.seller.name}, Your withdraw request of ${amount}$ is processing. It will take 3days to 7days to processing! `,
    });
    res.status(201).json({ success: true, withdraw });
  })
);

// get all withdraws --- admnin

router.get(
  "/get-seller-withdraws",
  isSeller,
  catchAsyncErrors(async (req, res) => {
    const withdraws = await Withdraw.find({
      $or: [
        { sellerId: req.seller._id },
        { "seller._id": req.seller._id },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, withdraws });
  })
);

router.get(
  "/get-all-withdraw-request",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const withdraws = await Withdraw.find().sort({ createdAt: -1 });

      res.status(201).json({
        success: true,
        withdraws,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update withdraw request ---- admin
router.put(
  "/update-withdraw-request/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { sellerId } = req.body;

      const withdraw = await Withdraw.findById(req.params.id);
      if (!withdraw) {
        return next(new ErrorHandler("Withdraw request not found.", 404));
      }
      if (withdraw.status !== "Processing") {
        return next(new ErrorHandler("Withdraw request is already processed.", 400));
      }

      const seller = await Shop.findById(withdraw.sellerId || sellerId);
      if (!seller) {
        return next(new ErrorHandler("Shop for this withdrawal was not found.", 404));
      }
      withdraw.status = "succeed";
      withdraw.updatedAt = Date.now();
      await withdraw.save();

      try {
        await sendMail({
          email: seller.email,
          subject: "Payment confirmation",
          message: `Hello ${seller.name}, Your withdraw request of ${withdraw.amount}$ is on the way. Delivery time depends on your bank's rules it usually takes 3days to 7days.`,
        });
      } catch (error) {
        return next(new ErrorHandler(error.message, 500));
      }
      res.status(201).json({
        success: true,
        withdraw,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
