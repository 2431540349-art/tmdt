const roundMoney = (value) => Math.round(Number(value) * 100) / 100;

const allocateMoney = (amount, entries, getWeight) => {
  const totalCents = Math.round(roundMoney(amount) * 100);
  const totalWeight = entries.reduce(
    (sum, entry) => sum + Math.max(0, getWeight(entry)),
    0
  );
  const allocations = new Map();
  let allocatedCents = 0;

  entries.forEach((entry, index) => {
    const cents =
      index === entries.length - 1
        ? totalCents - allocatedCents
        : totalWeight > 0
        ? Math.floor(
            (totalCents * Math.max(0, getWeight(entry))) / totalWeight
          )
        : Math.floor(totalCents / entries.length);
    allocations.set(entry.shopId, cents / 100);
    allocatedCents += cents;
  });

  return allocations;
};

const allocateOrderTotals = ({
  shopOrders,
  shippingPrice,
  couponDiscount,
  coinDiscount,
  couponShopId,
}) => {
  const shippingAllocations = allocateMoney(
    shippingPrice,
    shopOrders,
    (shopOrder) => shopOrder.subTotalPrice
  );
  const coinAllocations = allocateMoney(
    coinDiscount,
    shopOrders,
    (shopOrder) =>
      shopOrder.subTotalPrice -
      (shopOrder.shopId === couponShopId ? couponDiscount : 0)
  );

  return shopOrders.map((shopOrder) => {
    const shopCouponDiscount =
      shopOrder.shopId === couponShopId ? couponDiscount : 0;
    const shopShippingPrice = shippingAllocations.get(shopOrder.shopId) || 0;
    const shopCoinDiscount = coinAllocations.get(shopOrder.shopId) || 0;
    const sellerRevenue = roundMoney(
      shopOrder.subTotalPrice - shopCouponDiscount
    );

    return {
      ...shopOrder,
      shippingPrice: shopShippingPrice,
      couponDiscount: shopCouponDiscount,
      coinDiscount: shopCoinDiscount,
      discountPrice: roundMoney(shopCouponDiscount + shopCoinDiscount),
      totalPrice: roundMoney(
        shopOrder.subTotalPrice +
          shopShippingPrice -
          shopCouponDiscount -
          shopCoinDiscount
      ),
      sellerRevenue,
    };
  });
};

module.exports = { allocateOrderTotals, roundMoney };
