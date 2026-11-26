const ErrorHandler = require("./ErrorHandler");

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const createHttpError = (status, model) => {
  if (status === 401 || status === 403) {
    return new ErrorHandler(
      "Gemini không chấp nhận API key hoặc key chưa có quyền truy cập API.",
      502
    );
  }
  if (status === 404) {
    return new ErrorHandler(
      `Không tìm thấy model Gemini "${model}". Kiểm tra biến GEMINI_MODEL.`,
      502
    );
  }
  if (status === 429) {
    return new ErrorHandler(
      "Gemini API đã vượt hạn mức hoặc tốc độ yêu cầu. Kiểm tra quota trong Google AI Studio.",
      429
    );
  }
  if (status === 503) {
    return new ErrorHandler(
      "Gemini hiện tạm thời không khả dụng (HTTP 503). Hệ thống đã thử lại một lần; vui lòng đợi một chút rồi thử lại.",
      503
    );
  }
  return new ErrorHandler(
    `Gemini API trả về lỗi HTTP ${status}. Kiểm tra model và quyền API.`,
    502
  );
};

const requestGeminiContent = async ({
  apiKey,
  model,
  requestBody,
  timeoutMs,
  fetchImpl = globalThis.fetch,
  waitImpl = wait,
}) => {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;
  const deadline = Date.now() + timeoutMs;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      throw new ErrorHandler(
        "Gemini phản hồi quá lâu. Vui lòng thử lại sau.",
        504
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), remainingMs);
    try {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify(requestBody),
      });

      if (response.status === 503 && attempt === 0) {
        const retryDelay = 500 + Math.floor(Math.random() * 500);
        await waitImpl(Math.min(retryDelay, remainingMs));
        continue;
      }

      if (!response.ok) throw createHttpError(response.status, model);
      return await response.json();
    } catch (error) {
      if (error instanceof ErrorHandler) throw error;
      if (error.name === "AbortError") {
        throw new ErrorHandler(
          "Gemini phản hồi quá lâu. Vui lòng thử lại sau.",
          504
        );
      }
      if (error instanceof SyntaxError) {
        throw new ErrorHandler("Gemini trả về dữ liệu không hợp lệ.", 502);
      }
      if (attempt === 0 && Date.now() < deadline) {
        const retryDelay = 500 + Math.floor(Math.random() * 500);
        await waitImpl(Math.min(retryDelay, deadline - Date.now()));
        continue;
      }
      throw new ErrorHandler(
        "Không kết nối được Gemini API. Kiểm tra kết nối Internet của backend.",
        503
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  throw createHttpError(503, model);
};

module.exports = { requestGeminiContent };
