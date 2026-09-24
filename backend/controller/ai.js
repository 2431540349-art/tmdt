const express = require("express");
const router = express.Router();
const axios = require("axios");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");

// Route 1: Nhận yêu cầu gợi ý sản phẩm từ Frontend, chuyển tiếp cho Python AI
router.get(
  "/get-recommendations/:userId",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { userId } = req.params;
      const limit = req.query.limit || 10;

      // Node.js gọi ngầm sang API của Python đang chạy ở port 5000
      const aiResponse = await axios.get(`http://127.0.0.1:5000/api/recommendations/${userId}?limit=${limit}`);

      // Nhận kết quả từ Python và trả về cho Frontend
      res.status(200).json({
        success: true,
        data: aiResponse.data.data,
      });
    } catch (error) {
      console.error("Lỗi kết nối AI Python:", error.message);
      res.status(500).json({ success: false, message: "AI Server đang bận hoặc chưa khởi động" });
    }
  })
);

// Route 2: Nhận yêu cầu thống kê bán chạy, chuyển tiếp cho Python AI
router.get(
  "/get-best-sellers/:shopId",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { shopId } = req.params;

      const aiResponse = await axios.get(`http://127.0.0.1:5000/api/seller/${shopId}/best-sellers`);

      res.status(200).json({
        success: true,
        data: aiResponse.data.data,
      });
    } catch (error) {
      console.error("Lỗi kết nối AI Python:", error.message);
      res.status(500).json({ success: false, message: "AI Server đang bận hoặc chưa khởi động" });
    }
  })
);

module.exports = router;