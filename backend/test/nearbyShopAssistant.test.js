const test = require("node:test");
const assert = require("node:assert/strict");
const {
  buildNearbyShopsRequest,
  parseNearbyShopsResponse,
} = require("../utils/nearbyShopAssistant");

const shops = [
  {
    _id: "shop-near",
    name: "Shop gần",
    address: "Quận 1",
    description: "Bán phụ kiện",
    distanceMeters: 850,
    phoneNumber: 123,
    location: { type: "Point", coordinates: [106.7, 10.7] },
  },
  {
    _id: "shop-far",
    name: "Shop xa",
    address: "Quận 7",
    distanceMeters: 7500,
  },
];

test("sends only nearby-shop context to Gemini, excluding phone and coordinates", () => {
  const request = buildNearbyShopsRequest("Tìm shop phụ kiện", shops);
  const prompt = request.contents[0].parts[0].text;
  const data = JSON.parse(prompt);

  assert.equal(data.customerRequest, "Tìm shop phụ kiện");
  assert.equal(data.nearbyShops[0].distanceKm, 0.9);
  assert.equal(prompt.includes("phoneNumber"), false);
  assert.equal(prompt.includes("106.7"), false);
});

test("accepts only known shop IDs and preserves database distance ordering", () => {
  const payload = {
    candidates: [
      {
        content: {
          parts: [
            {
              text: JSON.stringify({
                summary: "Có hai shop ở gần khu vực bạn tìm.",
                recommendations: [
                  { shopId: "shop-far", reason: "Có mặt hàng bạn cần." },
                  { shopId: "unknown", reason: "Shop lạ." },
                  { shopId: "shop-near", reason: "Gần bạn." },
                ],
              }),
            },
          ],
        },
      },
    ],
  };

  const result = parseNearbyShopsResponse(payload, shops);

  assert.equal(result.answer, "Có hai shop ở gần khu vực bạn tìm.");
  assert.deepEqual(
    result.shops.map((shop) => shop._id),
    ["shop-near", "shop-far"]
  );
  assert.equal(result.shops[0].reason, "Gần bạn.");
  assert.equal(
    result.shops[1].reason,
    "Có mặt hàng bạn cần."
  );
});
