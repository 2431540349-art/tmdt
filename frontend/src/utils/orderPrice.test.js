import {
  getOrderItemOriginalPrice,
  getOrderItemPrice,
} from "./orderPrice";

test("prefers the stored purchase prices over current product prices", () => {
  const item = {
    priceAtPurchase: 80000,
    originalPriceAtPurchase: 100000,
    discountPrice: 120000,
    originalPrice: 150000,
  };

  expect(getOrderItemPrice(item)).toBe(80000);
  expect(getOrderItemOriginalPrice(item)).toBe(100000);
});

test("falls back to legacy order price fields", () => {
  const item = { discountPrice: 90000, originalPrice: 110000 };

  expect(getOrderItemPrice(item)).toBe(90000);
  expect(getOrderItemOriginalPrice(item)).toBe(110000);
});
