import { categoriesData } from "../static/data";

const CUSTOM_CATEGORIES_KEY = "shopee_custom_categories";

/**
 * Get all categories merged from default data.js and localStorage custom categories
 */
export const getAllCategories = () => {
  try {
    const saved = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
    const customCategories = saved ? JSON.parse(saved) : [];
    return [...categoriesData, ...customCategories];
  } catch (error) {
    console.error("Error loading custom categories:", error);
    return categoriesData;
  }
};

/**
 * Add a new custom category
 * @param {Object} categoryObj - { title, subTitle, image_Url }
 */
export const addNewCategory = (categoryObj) => {
  if (!categoryObj.title || !categoryObj.title.trim()) {
    throw new Error("Tên danh mục không được để trống!");
  }

  const existingCategories = getAllCategories();
  const duplicate = existingCategories.find(
    (c) => c.title.trim().toLowerCase() === categoryObj.title.trim().toLowerCase()
  );

  if (duplicate) {
    throw new Error("Danh mục này đã tồn tại!");
  }

  const saved = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
  const customCategories = saved ? JSON.parse(saved) : [];

  const newCategory = {
    id: Date.now(),
    title: categoryObj.title.trim(),
    subTitle: categoryObj.subTitle ? categoryObj.subTitle.trim() : "",
    image_Url:
      categoryObj.image_Url && categoryObj.image_Url.trim()
        ? categoryObj.image_Url.trim()
        : "https://cdn-icons-png.flaticon.com/512/3737/3737372.png",
    isCustom: true,
  };

  customCategories.push(newCategory);
  localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(customCategories));

  // Dispatch custom event for UI updates across components
  window.dispatchEvent(new Event("shopee_categories_updated"));

  return newCategory;
};

/**
 * Delete a custom category by ID
 */
export const deleteCustomCategory = (id) => {
  const saved = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
  if (!saved) return;

  const customCategories = JSON.parse(saved);
  const filtered = customCategories.filter((c) => c.id !== id);
  localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(filtered));

  window.dispatchEvent(new Event("shopee_categories_updated"));
};
