const Review = require("../model/review");

const asObject = (document) =>
  document && typeof document.toObject === "function"
    ? document.toObject()
    : document;

const attachReviews = async (documents, targetField) => {
  const plainDocuments = documents.map(asObject);
  if (plainDocuments.length === 0) return plainDocuments;

  const targetIds = plainDocuments.map((document) => document._id);
  const reviews = await Review.find({
    [targetField]: { $in: targetIds },
  })
    .sort({ createdAt: -1 })
    .lean();
  const reviewsByTarget = new Map(
    targetIds.map((targetId) => [String(targetId), []])
  );

  reviews.forEach((review) => {
    const targetId = String(review[targetField]);
    const targetReviews = reviewsByTarget.get(targetId);
    if (targetReviews) targetReviews.push(review);
  });

  return plainDocuments.map((document) => ({
    ...document,
    reviews: reviewsByTarget.get(String(document._id)) || [],
  }));
};

const updateAverageRating = async (targetModel, targetId, targetField) => {
  const result = await Review.aggregate([
    { $match: { [targetField]: targetId } },
    { $group: { _id: null, average: { $avg: "$rating" } } },
  ]);
  const rating = result.length ? result[0].average : 0;
  const target = await targetModel.findByIdAndUpdate(
    targetId,
    { ratings: rating },
    { new: true, runValidators: true }
  );
  return target;
};

module.exports = {
  attachProductReviews: (products) => attachReviews(products, "productId"),
  attachEventReviews: (events) => attachReviews(events, "eventId"),
  updateAverageRating,
};
