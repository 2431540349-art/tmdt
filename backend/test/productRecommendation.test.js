const test = require("node:test");
const assert = require("node:assert/strict");
const {
  extractMaxPrice,
  rankProductCandidates,
  validateRecommendations,
} = require("../utils/productRecommendation");

const now = new Date("2025-01-15T12:00:00.000Z").getTime();

const makeProduct = (overrides = {}) => ({
  _id: "000000000000000000000001",
  name: "Tai nghe Bluetooth",
  description: "Tai nghe không dây",
  category: "Phụ kiện",
  discountPrice: 2500000,
  originalPrice: 3000000,
  stock: 5,
  images: ["product.jpg"],
  ...overrides,
});

const makeEvent = (overrides = {}) => ({
  _id: "000000000000000000000101",
  productId: "000000000000000000000001",
  eventName: "Giờ vàng",
  start_Date: new Date("2025-01-15T00:00:00.000Z"),
  Finish_Date: new Date("2025-01-16T00:00:00.000Z"),
  eventStatus: "Running",
  status: "Active",
  discountPrice: 1500000,
  stock: 3,
  ...overrides,
});

test("extracts Vietnamese budget limits with units and formatted numbers", () => {
  assert.equal(extractMaxPrice("Tìm tai nghe dưới 2 triệu"), 2000000);
  assert.equal(extractMaxPrice("Không quá 1.500.000 đồng"), 1500000);
  assert.equal(extractMaxPrice("Tìm tai nghe"), null);
});

test("uses active event price and stock when ranking eligible products", () => {
  const candidates = rankProductCandidates(
    [makeProduct({ stock: 0 })],
    [makeEvent()],
    "Tìm tai nghe dưới 2 triệu",
    { now }
  );

  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].currentPrice, 1500000);
  assert.equal(candidates[0].stock, 3);
  assert.equal(candidates[0].eventName, "Giờ vàng");
});

test("does not apply expired events or recommend out-of-stock products", () => {
  const candidates = rankProductCandidates(
    [
      makeProduct({
        _id: "000000000000000000000002",
        stock: 0,
      }),
    ],
    [
      makeEvent({
        productId: "000000000000000000000002",
        Finish_Date: new Date("2025-01-14T00:00:00.000Z"),
      }),
    ],
    "Tìm tai nghe"
  );

  assert.deepEqual(candidates, []);
});

test("validates model product IDs and keeps canonical database prices", () => {
  const candidate = {
    productId: "000000000000000000000001",
    currentPrice: 1250000,
    stock: 4,
  };
  const recommendations = validateRecommendations(
    [
      {
        productId: candidate.productId,
        reason: "Phù hợp với nhu cầu.",
        currentPrice: 1,
      },
      {
        productId: "000000000000000000000099",
        reason: "Sản phẩm không có trong danh sách.",
      },
      {
        productId: candidate.productId,
        reason: "Không lặp sản phẩm.",
      },
    ],
    [candidate]
  );

  assert.deepEqual(recommendations, [
    {
      ...candidate,
      reason: "Phù hợp với nhu cầu.",
    },
  ]);
});
