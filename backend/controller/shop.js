const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const Shop = require("../model/shop");
const { isAuthenticated, isSeller, isAdmin } = require("../middleware/auth");
const { upload } = require("../multer");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");
const {
  deleteImage,
  deleteImages,
  uploadImage,
} = require("../utils/cloudinaryStorage");

const sendShopToken = require("../utils/shopToken");

// create shop
router.post(
  "/create-shop",
  upload.fields([
    { name: "file", maxCount: 1 },
    { name: "shopImage", maxCount: 1 },
  ]),
  async (req, res, next) => {
    let uploadedImages = [];
    try {
      const { name, email, password, address, phoneNumber, taxCode } = req.body;
      const avatarFile = req.files?.file?.[0];
      const shopImageFile = req.files?.shopImage?.[0];
      if (!avatarFile || !shopImageFile) {
        return next(
          new ErrorHandler("Vui lòng tải logo và ảnh cửa hàng lên", 400)
        );
      }
      if (
        !name?.trim() ||
        !email?.trim() ||
        !password ||
        !address?.trim() ||
        !phoneNumber ||
        !taxCode?.trim()
      ) {
        return next(
          new ErrorHandler(
            "Vui lòng nhập đầy đủ thông tin đăng ký cửa hàng",
            400
          )
        );
      }
      const normalizedEmail = email.trim().toLowerCase();
      const sellerEmail = await Shop.findOne({ email: normalizedEmail });

      if (sellerEmail) {
        return next(new ErrorHandler("User already exists", 400));
      }

      const avatar = await uploadImage(avatarFile, "shops/avatars");
      uploadedImages.push(avatar);
      const shopImage = await uploadImage(
        shopImageFile,
        "shops/verification"
      );
      uploadedImages.push(shopImage);

      const seller = await Shop.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        avatar,
        shopImage,
        taxCode: taxCode.trim(),
        address: address.trim(),
        phoneNumber,
        approvalStatus: "Pending",
      });

      res.status(201).json({
        success: true,
        message: `Đã nhận hồ sơ của ${seller.name}. Vui lòng chờ quản trị viên xét duyệt trước khi đăng nhập.`,
      });
    } catch (error) {
      try {
        await deleteImages(uploadedImages);
      } catch (cleanupError) {
        console.error(
          "Cloudinary shop registration cleanup failed:",
          cleanupError.message
        );
      }
      return next(new ErrorHandler(error.message, 400));
    }
  }
);

// activate user
router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { activation_token } = req.body;

      const newSeller = jwt.verify(
        activation_token,
        process.env.ACTIVATION_SECRET
      );

      if (!newSeller) {
        return next(new ErrorHandler("Invalid token", 400));
      }
      const {
        name,
        email,
        password,
        avatar,
        shopImage,
        taxCode,
        address,
        phoneNumber,
      } =
        newSeller;

      if (!shopImage || !taxCode) {
        return next(
          new ErrorHandler(
            "Hồ sơ đăng ký không còn đầy đủ. Vui lòng đăng ký lại.",
            400
          )
        );
      }

      let seller = await Shop.findOne({ email });

      if (seller) {
        return next(new ErrorHandler("User already exists", 400));
      }

      seller = await Shop.create({
        name,
        email,
        avatar,
        password,
        address,
        phoneNumber,
        shopImage,
        taxCode,
        approvalStatus: "Pending",
      });

      res.status(201).json({
        success: true,
        message:
          "Đã xác thực email. Hồ sơ cửa hàng đang chờ quản trị viên xét duyệt.",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// login shop
router.post(
  "/login-shop",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return next(new ErrorHandler("Please provide the all fields!", 400));
      }

      const user = await Shop.findOne({
        email: email.trim().toLowerCase(),
      }).select("+password");

      if (!user) {
        return next(new ErrorHandler("User doesn't exists!", 400));
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return next(
          new ErrorHandler("Please provide the correct information", 400)
        );
      }

      if (user.approvalStatus && user.approvalStatus !== "Approved") {
        return next(
          new ErrorHandler(
            "Hồ sơ cửa hàng của bạn đang chờ quản trị viên xét duyệt.",
            403
          )
        );
      }

      user.password = undefined;
      sendShopToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// load shop
router.get(
  "/getSeller",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.seller._id);

      if (!seller) {
        return next(new ErrorHandler("User doesn't exists", 400));
      }

      res.status(200).json({
        success: true,
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// log out from shop
router.get(
  "/logout",
  catchAsyncErrors(async (req, res, next) => {
    try {
      res.cookie("seller_token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
      });
      res.status(201).json({
        success: true,
        message: "Log out successful!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get shop info
router.get(
  "/get-shop-info/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const shop = await Shop.findById(req.params.id).select(
        "-taxCode -shopImage -approvalStatus"
      );
      res.status(201).json({
        success: true,
        shop,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update shop profile picture
router.put(
  "/update-shop-avatar",
  isSeller,
  upload.single("image"),
  catchAsyncErrors(async (req, res, next) => {
    if (!req.file) {
      return next(new ErrorHandler("Please upload a shop image", 400));
    }
    let newAvatar;
    let oldAvatar;
    let updatedShop;
    try {
      const existsUser = await Shop.findById(req.seller._id);
      if (!existsUser) {
        return next(new ErrorHandler("Shop not found", 404));
      }

      newAvatar = await uploadImage(req.file, "shops/avatars");
      oldAvatar = existsUser.avatar;
      existsUser.avatar = newAvatar;
      updatedShop = await existsUser.save();
    } catch (error) {
      if (newAvatar) {
        try {
          await deleteImage(newAvatar);
        } catch (cleanupError) {
          console.error("Cloudinary shop avatar cleanup failed:", cleanupError.message);
        }
      }
      return next(new ErrorHandler(error.message, 500));
    }
    try {
      await deleteImage(oldAvatar);
    } catch (error) {
      console.error("Cloudinary old shop avatar cleanup failed:", error.message);
    }
    return res.status(200).json({ success: true, seller: updatedShop });
  })
);

// update seller info
router.put(
  "/update-seller-info",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { name, description, address, phoneNumber, location } = req.body;

      const shop = await Shop.findOne(req.seller._id);

      if (!shop) {
        return next(new ErrorHandler("User not found", 400));
      }

      shop.name = name;
      shop.description = description;
      shop.address = address;
      shop.phoneNumber = phoneNumber;
      if (location !== undefined) {
        if (
          location !== null &&
          (location.type !== "Point" ||
            !Array.isArray(location.coordinates) ||
            location.coordinates.length !== 2 ||
            !location.coordinates.every(Number.isFinite) ||
            location.coordinates[0] < -180 ||
            location.coordinates[0] > 180 ||
            location.coordinates[1] < -90 ||
            location.coordinates[1] > 90)
        ) {
          return next(new ErrorHandler("Vị trí cửa hàng không hợp lệ.", 400));
        }
        shop.location = location;
      }

      await shop.save();

      res.status(201).json({
        success: true,
        shop,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// all sellers --- for admin
router.get(
  "/admin-all-sellers",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const sellers = await Shop.find().sort({
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        sellers,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.put(
  "/approve-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const seller = await Shop.findById(req.params.id);
    if (!seller) {
      return next(new ErrorHandler("Không tìm thấy cửa hàng", 404));
    }
    if (seller.approvalStatus === "Approved") {
      return next(new ErrorHandler("Cửa hàng này đã được duyệt", 400));
    }

    seller.approvalStatus = "ApprovalEmailPending";
    try {
      await seller.save();
    } catch (error) {
      return next(
        new ErrorHandler(
          `Không thể cập nhật trạng thái xét duyệt: ${error.message}`,
          500
        )
      );
    }

    try {
      await sendMail({
        email: seller.email,
        subject: "Hồ sơ cửa hàng đã được phê duyệt",
        message: `Xin chào ${seller.name}, hồ sơ đăng ký cửa hàng của bạn đã được quản trị viên phê duyệt thành công. Bạn có thể đăng nhập tại ${(process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "")}/shop-login.`,
      });
    } catch (error) {
      return next(
        new ErrorHandler(
          `Không gửi được email phê duyệt. Cửa hàng vẫn chưa được mở đăng nhập; admin có thể thử duyệt lại: ${error.message}`,
          500
        )
      );
    }

    seller.approvalStatus = "Approved";
    try {
      await seller.save();
    } catch (error) {
      return next(
        new ErrorHandler(
          `Email đã gửi nhưng chưa thể hoàn tất mở đăng nhập. Vui lòng thử duyệt lại: ${error.message}`,
          500
        )
      );
    }

    res.status(200).json({
      success: true,
      message: `Đã duyệt cửa hàng và gửi email thông báo tới ${seller.email}`,
    });
  })
);

// delete seller ---admin
router.delete(
  "/delete-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.params.id);

      if (!seller) {
        return next(
          new ErrorHandler("Seller is not available with this id", 400)
        );
      }

      await Shop.findByIdAndDelete(req.params.id);

      res.status(201).json({
        success: true,
        message: "Seller deleted successfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update seller withdraw methods --- sellers
router.put(
  "/update-payment-methods",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { withdrawMethod } = req.body;

      const seller = await Shop.findByIdAndUpdate(req.seller._id, {
        withdrawMethod,
      });

      res.status(201).json({
        success: true,
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// delete seller withdraw merthods --- only seller
router.delete(
  "/delete-withdraw-method/",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.seller._id);

      if (!seller) {
        return next(new ErrorHandler("Seller not found with this id", 400));
      }

      seller.withdrawMethod = null;

      await seller.save();

      res.status(201).json({
        success: true,
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
