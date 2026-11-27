export const getOrderItemPrice = (item) =>
  Number(
    item?.priceAtPurchase ??
      item?.discountPrice ??
      item?.originalPrice ??
      0
  );

export const getOrderItemOriginalPrice = (item) =>
  Number(
    item?.originalPriceAtPurchase ??
      item?.originalPrice ??
      getOrderItemPrice(item)
  );
