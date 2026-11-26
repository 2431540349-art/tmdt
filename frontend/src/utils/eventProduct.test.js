import {
  getDiscountPercent,
  mergeEventWithProduct,
} from "./eventProduct";

test("uses current product details and event-specific price and stock", () => {
  const event = {
    _id: "event-1",
    productId: "product-1",
    eventName: "Flash Sale",
    addPrefixToName: true,
    discountPrice: 75,
    stock: 3,
    bannerImages: ["event.jpg"],
  };
  const product = {
    _id: "product-1",
    name: "Updated product name",
    originalPrice: 100,
    discountPrice: 90,
    stock: 20,
    images: ["product.jpg"],
  };

  expect(mergeEventWithProduct(event, product)).toMatchObject({
    _id: "event-1",
    productId: "product-1",
    type: "event",
    name: "[Flash Sale] Updated product name",
    originalPrice: 100,
    discountPrice: 75,
    stock: 3,
    images: ["event.jpg", "product.jpg"],
  });
});

test("uses the current product price when no original price is set", () => {
  const merged = mergeEventWithProduct(
    { discountPrice: 60 },
    { _id: "product-1", name: "Product", discountPrice: 80 }
  );

  expect(merged.originalPrice).toBe(80);
});

test("calculates the discount percentage from the effective event price", () => {
  const product = {
    _id: "product-1",
    originalPrice: 100,
    discountPrice: 90,
  };
  const event = {
    discountPrice: 40,
    stock: 5,
  };

  expect(getDiscountPercent(mergeEventWithProduct(event, product))).toBe(60);
});
