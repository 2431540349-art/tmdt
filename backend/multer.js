const multer = require("multer");
const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const storage = multer.memoryStorage();

exports.upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!IMAGE_TYPES.has(file.mimetype)) {
      const error = new Error(
        "Only JPEG, PNG, WebP, and GIF images are allowed"
      );
      error.statusCode = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});
