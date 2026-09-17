import { categoriesData } from "../static/data";

const CUSTOM_CATEGORIES_KEY = "shopee_custom_categories";
const OVERRIDES_KEY = "shopee_category_overrides";

/**
 * Get all categories merged from default data.js and localStorage custom categories & overrides
 */
export const getAllCategories = () => {
  try {
    const savedCustom = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
    const customCategories = savedCustom ? JSON.parse(savedCustom) : [];

    const savedOverrides = localStorage.getItem(OVERRIDES_KEY);
    const overrides = savedOverrides ? JSON.parse(savedOverrides) : {};

    const all = [...categoriesData, ...customCategories];

    return all.map((cat) => {
      const key = cat.id || cat.title;
      if (overrides[key]) {
        return { ...cat, ...overrides[key] };
      }
      return cat;
    });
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
 * Update an existing category's image or details
 */
export const updateCategoryDetails = (identifier, newImageUrl, newTitle, newSubTitle) => {
  const savedOverrides = localStorage.getItem(OVERRIDES_KEY);
  const overrides = savedOverrides ? JSON.parse(savedOverrides) : {};

  overrides[identifier] = {
    ...(overrides[identifier] || {}),
    ...(newImageUrl ? { image_Url: newImageUrl } : {}),
    ...(newTitle ? { title: newTitle } : {}),
    ...(newSubTitle !== undefined ? { subTitle: newSubTitle } : {}),
  };

  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));

  const savedCustom = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
  if (savedCustom) {
    const customCategories = JSON.parse(savedCustom);
    const updated = customCategories.map((c) => {
      if (c.id === identifier || c.title === identifier) {
        return {
          ...c,
          ...(newImageUrl ? { image_Url: newImageUrl } : {}),
          ...(newTitle ? { title: newTitle } : {}),
          ...(newSubTitle !== undefined ? { subTitle: newSubTitle } : {}),
        };
      }
      return c;
    });
    localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(updated));
  }

  window.dispatchEvent(new Event("shopee_categories_updated"));
};

/**
 * Update a category status ("Active", "Hidden", "Disabled")
 */
export const updateCategoryStatus = (identifier, status) => {
  const savedOverrides = localStorage.getItem(OVERRIDES_KEY);
  const overrides = savedOverrides ? JSON.parse(savedOverrides) : {};

  overrides[identifier] = {
    ...(overrides[identifier] || {}),
    status,
  };

  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));

  const savedCustom = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
  if (savedCustom) {
    const customCategories = JSON.parse(savedCustom);
    const updated = customCategories.map((c) => {
      if (c.id === identifier || c.title === identifier) {
        return {
          ...c,
          status,
        };
      }
      return c;
    });
    localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(updated));
  }

  window.dispatchEvent(new Event("shopee_categories_updated"));
};

/**
 * Legacy delete replaces with soft disable
 */
export const deleteCustomCategory = (id) => {
  updateCategoryStatus(id, "Disabled");
};
