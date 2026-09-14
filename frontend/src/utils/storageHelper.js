/**
 * Safe Storage Utility for LocalStorage / SessionStorage
 * Prevents QuotaExceededError by sanitizing large base64 data URLs from objects
 * and falling back to sessionStorage if localStorage quota is exceeded.
 */

export const sanitizeCartItems = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((item) => {
    if (!item || typeof item !== "object") return item;

    const sanitizedItem = { ...item };

    if (Array.isArray(sanitizedItem.images)) {
      sanitizedItem.images = sanitizedItem.images.map((img) => {
        if (typeof img === "string" && img.startsWith("data:")) {
          return "";
        }
        if (typeof img === "object" && img !== null) {
          const imgUrl = img.url || img.public_id || "";
          if (typeof imgUrl === "string" && imgUrl.startsWith("data:")) {
            return { ...img, url: "" };
          }
        }
        return img;
      });
    }

    return sanitizedItem;
  });
};

export const safeSetItem = (key, data) => {
  try {
    let sanitizedData = data;
    if (Array.isArray(data)) {
      sanitizedData = sanitizeCartItems(data);
    } else if (data && typeof data === "object" && data.cart) {
      sanitizedData = {
        ...data,
        cart: sanitizeCartItems(data.cart),
      };
    }

    const serialized = JSON.stringify(sanitizedData);
    localStorage.setItem(key, serialized);
  } catch (error) {
    console.warn(`[safeSetItem] Quota exceeded in localStorage for key "${key}". Falling back to sessionStorage.`, error);
    try {
      let sanitizedData = data;
      if (Array.isArray(data)) {
        sanitizedData = sanitizeCartItems(data);
      } else if (data && typeof data === "object" && data.cart) {
        sanitizedData = {
          ...data,
          cart: sanitizeCartItems(data.cart),
        };
      }
      const serialized = JSON.stringify(sanitizedData);
      sessionStorage.setItem(key, serialized);
    } catch (sessionError) {
      console.error(`[safeSetItem] Failed to set key "${key}" in sessionStorage:`, sessionError);
    }
  }
};

export const safeGetItem = (key) => {
  try {
    const localVal = localStorage.getItem(key);
    if (localVal !== null) return localVal;
  } catch (e) {
    console.warn(`[safeGetItem] Failed to read "${key}" from localStorage:`, e);
  }
  try {
    return sessionStorage.getItem(key);
  } catch (e) {
    console.warn(`[safeGetItem] Failed to read "${key}" from sessionStorage:`, e);
    return null;
  }
};
