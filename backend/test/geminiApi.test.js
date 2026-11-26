const test = require("node:test");
const assert = require("node:assert/strict");
const { requestGeminiContent } = require("../utils/geminiApi");

const requestOptions = {
  apiKey: "test-key",
  model: "gemini-test",
  requestBody: {},
  timeoutMs: 5000,
  waitImpl: async () => {},
};

test("retries Gemini HTTP 503 once and returns the successful response", async () => {
  let calls = 0;
  const payload = { candidates: [] };
  const result = await requestGeminiContent({
    ...requestOptions,
    fetchImpl: async (url, options) => {
      calls += 1;
      assert.match(url, /models\/gemini-test:generateContent$/);
      assert.equal(options.headers["x-goog-api-key"], "test-key");
      if (calls === 1) return { status: 503, ok: false };
      return {
        status: 200,
        ok: true,
        json: async () => payload,
      };
    },
  });

  assert.equal(calls, 2);
  assert.equal(result, payload);
});

test("returns a clear temporary-unavailable error after a second HTTP 503", async () => {
  let calls = 0;
  await assert.rejects(
    requestGeminiContent({
      ...requestOptions,
      fetchImpl: async () => {
        calls += 1;
        return { status: 503, ok: false };
      },
    }),
    (error) =>
      error.statusCode === 503 &&
      error.message.includes("đã thử lại một lần")
  );

  assert.equal(calls, 2);
});

test("does not retry Gemini API key permission errors", async () => {
  let calls = 0;
  await assert.rejects(
    requestGeminiContent({
      ...requestOptions,
      fetchImpl: async () => {
        calls += 1;
        return { status: 403, ok: false };
      },
    }),
    (error) => error.statusCode === 502 && error.message.includes("API key")
  );

  assert.equal(calls, 1);
});
