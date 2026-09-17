const express = require("express");
const router = express.Router();
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const crypto = require("crypto");
const querystring = require("qs");
const moment = require("moment");

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const { createMomoPayment } = require("../momo/QuickPay");

// ==================== 1. STRIPE PAYMENT ====================
router.post(
  "/process",
  catchAsyncErrors(async (req, res, next) => {
    const myPayment = await stripe.paymentIntents.create({
      amount: req.body.amount,
      currency: "inr",
      metadata: {
        company: "Omprakash",
      },
    });
    res.status(200).json({
      success: true,
      client_secret: myPayment.client_secret,
    });
  })
);

router.get(
  "/stripeapikey",
  catchAsyncErrors(async (req, res, next) => {
    res.status(200).json({ stripeApiKey: process.env.STRIPE_API_KEY });
  })
);

// ==================== 2. VNPAY PAYMENT ====================
router.post(
  "/create_payment_url",
  catchAsyncErrors(async (req, res, next) => {
    let date = new Date();
    let createDate = moment(date).format("YYYYMMDDHHmmss");

    let ipAddr =
      req.headers["x-forwarded-for"] ||
      req.connection?.remoteAddress ||
      req.socket?.remoteAddress ||
      "127.0.0.1";

    let tmnCode = process.env.VNP_TMNCODE || "DEMO";
    let secretKey = process.env.VNP_HASHSECRET || "SECRETKEYDEMO";
    let vnpUrl = process.env.VNP_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
    let returnUrl = process.env.VNP_RETURNURL || "http://localhost:3000/order/success";

    let orderId = moment(date).format("DDHHmmss");
    let amount = req.body.amount;
    let bankCode = req.body.bankCode || "";

    let vnp_Params = {};
    vnp_Params["vnp_Version"] = "2.1.0";
    vnp_Params["vnp_Command"] = "pay";
    vnp_Params["vnp_TmnCode"] = tmnCode;
    vnp_Params["vnp_Locale"] = "vn";
    vnp_Params["vnp_CurrCode"] = "VND";
    vnp_Params["vnp_TxnRef"] = orderId;
    vnp_Params["vnp_OrderInfo"] = "Thanh toan don hang " + orderId;
    vnp_Params["vnp_OrderType"] = "other";
    vnp_Params["vnp_Amount"] = amount * 100;
    vnp_Params["vnp_ReturnUrl"] = returnUrl;
    vnp_Params["vnp_IpAddr"] = ipAddr;
    vnp_Params["vnp_CreateDate"] = createDate;
    if (bankCode !== null && bankCode !== "") {
      vnp_Params["vnp_BankCode"] = bankCode;
    }

    vnp_Params = sortObject(vnp_Params);

    let signData = querystring.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
    vnp_Params["vnp_SecureHash"] = signed;
    vnpUrl += "?" + querystring.stringify(vnp_Params, { encode: false });

    res.status(200).json({
      success: true,
      paymentUrl: vnpUrl,
    });
  })
);

// ==================== 3. MOMO PAYMENT ====================
router.post(
  "/create_momo_payment",
  catchAsyncErrors(async (req, res, next) => {
    const { amount, orderInfo } = req.body;
    const date = new Date();
    const orderId = "MOMO" + date.getTime();

    const momoRes = await createMomoPayment({
      amount: amount || 50000,
      orderId,
      orderInfo: orderInfo || `Thanh toan don hang ${orderId}`,
    });

    if (momoRes && momoRes.resultCode === 0 && momoRes.payUrl) {
      res.status(200).json({
        success: true,
        payUrl: momoRes.payUrl,
        orderId,
      });
    } else {
      res.status(400).json({
        success: false,
        message: momoRes.message || "Không thể khởi tạo thanh toán MoMo",
        resultCode: momoRes?.resultCode,
      });
    }
  })
);

function sortObject(obj) {
  let sorted = {};
  let str = [];
  let key;
  for (key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      str.push(encodeURIComponent(key));
    }
  }
  str.sort();
  for (key = 0; key < str.length; key++) {
    sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
  }
  return sorted;
}

module.exports = router;