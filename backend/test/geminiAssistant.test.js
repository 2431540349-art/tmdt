const test = require("node:test");
const assert = require("node:assert/strict");
const {
  buildGenerateContentRequest,
  parseGenerateContentResponse,
} = require("../utils/geminiAssistant");

const candidate = {
  productId: "000000000000000000000001",
  name: "Tai nghe Bluetooth",
  currentPrice: 1250000,
  originalPrice: 1500000,
  stock: 4,
  image: "https://example.test/image.jpg",
};

test("builds a bounded Gemini JSON request without sending UI-only fields", () => {
  const request = buildGenerateContentRequest(
    "Tìm tai nghe",
    ["Tôi cần dùng khi đi làm"],
    [candidate]
  );
  const prompt = request.contents[0].parts[0].text;
  const promptData = JSON.parse(prompt);

  assert.equal(request.generationConfig.responseMimeType, "application/json");
  assert.equal(promptData.question, "Tìm tai nghe");
  assert.deepEqual(promptData.recentQuestions, ["Tôi cần dùng khi đi làm"]);
  assert.equal(promptData.availableProducts[0].productId, candidate.productId);
  assert.equal(promptData.availableProducts[0].currentPrice, 1250000);
  assert.equal(prompt.includes("example.test/image.jpg"), false);
});

test("parses Gemini output and keeps recommendation data canonical", () => {
  const payload = {
    candidates: [
      {
        content: {
          parts: [
            {
              text: JSON.stringify({
                summary: "Mẫu này phù hợp với nhu cầu của bạn.",
                recommendations: [
                  {
                    productId: candidate.productId,
                    reason: "Thiết kế không dây, tiện sử dụng.",
                    currentPrice: 1,
                  },
                  {
                    productId: "000000000000000000000099",
                    reason: "Không thuộc danh sách sản phẩm.",
                  },
                ],
              }),
            },
          ],
        },
      },
    ],
  };

  const result = parseGenerateContentResponse(payload, [candidate]);

  assert.equal(result.answer, "Mẫu này phù hợp với nhu cầu của bạn.");
  assert.deepEqual(result.recommendations, [
    {
      ...candidate,
      reason: "Thiết kế không dây, tiện sử dụng.",
    },
  ]);
});

test("rejects malformed Gemini response content", () => {
  assert.throws(
    () => parseGenerateContentResponse({ candidates: [] }, [candidate]),
    /Gemini không trả về nội dung tư vấn/
  );
});
