const { randomUUID } = require("crypto");
const { v2: cloudinary } = require("cloudinary");

const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET must be configured"
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
  return CLOUDINARY_CLOUD_NAME;
};

const uploadImage = async (file, folder) => {
  if (!file?.buffer || !IMAGE_TYPES.has(file.mimetype)) {
    throw new Error("A valid image file is required");
  }

  configureCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: randomUUID(),
        resource_type: "image",
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result?.secure_url) {
          return reject(new Error("Cloudinary did not return an image URL"));
        }
        resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });
};

const uploadImages = async (files, folder) => {
  const imageUrls = [];
  try {
    for (const [index, file] of files.entries()) {
      imageUrls.push(await uploadImage(file, `${folder}/${index}`));
    }
    return imageUrls;
  } catch (error) {
    try {
      await deleteImages(imageUrls);
    } catch (cleanupError) {
      console.error("Cloudinary upload cleanup failed:", cleanupError.message);
    }
    throw error;
  }
};

const getPublicId = (imageUrl, cloudName) => {
  if (typeof imageUrl !== "string" || !imageUrl) return null;

  let url;
  try {
    url = new URL(imageUrl);
  } catch {
    return null;
  }
  if (url.hostname !== "res.cloudinary.com") return null;

  const segments = url.pathname.split("/").filter(Boolean);
  if (
    segments[0] !== cloudName ||
    segments[1] !== "image" ||
    segments[2] !== "upload"
  ) {
    return null;
  }

  const versionIndex = segments.findIndex((segment) => /^v\d+$/.test(segment));
  if (versionIndex < 3 || versionIndex === segments.length - 1) return null;

  const publicId = segments
    .slice(versionIndex + 1)
    .join("/")
    .replace(/\.[^/.]+$/, "");
  return publicId ? decodeURIComponent(publicId) : null;
};

const deleteImage = async (imageUrl) => {
  if (
    typeof imageUrl !== "string" ||
    !imageUrl.startsWith("https://res.cloudinary.com/")
  ) {
    return false;
  }

  const cloudName = configureCloudinary();
  const publicId = getPublicId(imageUrl, cloudName);
  if (!publicId) return false;

  const result = await cloudinary.uploader.destroy(publicId, {
    invalidate: true,
    resource_type: "image",
  });
  return result.result === "ok";
};

const deleteImages = async (imageUrls) => {
  await Promise.all(imageUrls.filter(Boolean).map(deleteImage));
};

module.exports = { deleteImage, deleteImages, uploadImage, uploadImages };
