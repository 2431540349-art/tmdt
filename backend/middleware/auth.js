const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("./catchAsyncErrors");
const jwt = require("jsonwebtoken");
const User = require("../model/user");
const Shop = require("../model/shop");

// Check if user is authenticated or not
exports.isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const cookieToken = req.cookies?.token;
  const authorization = req.headers.authorization;
  const bearerToken =
    typeof authorization === "string" && authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : null;
  const token = cookieToken || bearerToken;
  if (!token) {
    return next(new ErrorHandler("Please login to continue", 401));
  }
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch (_error) {
    return next(new ErrorHandler("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", 401));
  }
  req.user = await User.findById(decoded.id);
  if (!req.user) {
    return next(new ErrorHandler("Tài khoản không tồn tại hoặc đã đăng xuất.", 401));
  }
  next();
});

exports.isSeller = catchAsyncErrors(async (req, res, next) => {
  const cookieToken = req.cookies?.seller_token;
  const authorization = req.headers.authorization;
  const bearerToken =
    typeof authorization === "string" && authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : null;
  const token = cookieToken || bearerToken;
  if (!token) {
    return next(new ErrorHandler("Please login to continue", 401));
  }
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch (_error) {
    return next(new ErrorHandler("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", 401));
  }
  req.seller = await Shop.findById(decoded.id);
  if (!req.seller) {
    return next(new ErrorHandler("Tài khoản cửa hàng không tồn tại.", 401));
  }
  next();
});

exports.isAdmin = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(`${req.user.role} can not access this resources!`)
      );
    }
    next();
  };
};

// Why this auth?
// This auth is for the user to login and get the token
// This token will be used to access the protected routes like create, update, delete, etc. (autharization)
