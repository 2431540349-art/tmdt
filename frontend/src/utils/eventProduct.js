export const isEventActiveNow = (event, now = Date.now()) => {
  const startsAt = new Date(event.start_Date).getTime();
  const endsAt = new Date(event.Finish_Date).getTime();

  return (
    event.status === "Running" &&
    startsAt <= now &&
    endsAt >= now
  );
};

export const findActiveEventForProduct = (events, productId, now = Date.now()) =>
  events.find(
    (event) =>
      String(event.productId) === String(productId) &&
      isEventActiveNow(event, now)
  );

export const getDiscountPercent = (product) => {
  const originalPrice = Number(product?.originalPrice);
  const currentPrice = Number(product?.discountPrice || product?.originalPrice);

  if (!originalPrice || originalPrice <= currentPrice) return 0;
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
};

export const mergeEventWithProduct = (event, product) => {
  if (!event || !product) return event;

  const name =
    event.customName ||
    (event.addPrefixToName
      ? `[${event.eventName}] ${product.name}`
      : product.name);

  return {
    ...event,
    ...product,
    _id: event._id,
    productId: product._id,
    type: "event",
    name,
    originalPrice: product.originalPrice ?? product.discountPrice,
    discountPrice: event.discountPrice,
    stock: event.stock,
    sold_out: event.sold_out || 0,
    images: [
      ...new Set([
        ...(event.bannerImages || []),
        ...(product.images || []),
      ]),
    ],
    eventName: event.eventName,
    eventDescription: event.eventDescription,
    start_Date: event.start_Date,
    Finish_Date: event.Finish_Date,
    eventStatus: event.eventStatus,
    status: event.status,
    shopId: event.shopId || product.shopId,
    reviews: event.reviews || [],
    ratings: event.ratings,
  };
};
