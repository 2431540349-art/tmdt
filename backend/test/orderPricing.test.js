const test = require("node:test");
const assert = require("node:assert/strict");
const { allocateOrderTotals } = require("../utils/orderPricing");

test("allocates checkout discounts to the correct shop orders", () => {
  const orders = allocateOrderTotals({
    shopOrders: [
      { shopId: "shop-a", subTotalPrice: 300 },
      { shopId: "shop-b", subTotalPrice: 200 },
    ],
    shippingPrice: 0,
    couponDiscount: 30,
    coinDiscount: 22,
    couponShopId: "shop-a",
  });

  assert.deepEqual(
    orders.map(({ totalPrice, sellerRevenue }) => ({
      totalPrice,
      sellerRevenue,
    })),
    [
      { totalPrice: 257.37, sellerRevenue: 270 },
      { totalPrice: 190.63, sellerRevenue: 200 },
    ]
  );
  assert.equal(
    orders.reduce((sum, order) => sum + order.totalPrice, 0),
    448
  );
});

test("distributes fractional cents without changing the checkout total", () => {
  const orders = allocateOrderTotals({
    shopOrders: [
      { shopId: "shop-a", subTotalPrice: 1 },
      { shopId: "shop-b", subTotalPrice: 1 },
      { shopId: "shop-c", subTotalPrice: 1 },
    ],
    shippingPrice: 1,
    couponDiscount: 0,
    coinDiscount: 0.01,
    couponShopId: null,
  });

  assert.equal(
    orders.reduce((sum, order) => sum + order.totalPrice, 0),
    3.99
  );
  assert.equal(orders.reduce((sum, order) => sum + order.sellerRevenue, 0), 3);
});
