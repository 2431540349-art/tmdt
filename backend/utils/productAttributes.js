const normalizeSelectedAttributes = (attributes = {}) => {
  if (
    !attributes ||
    typeof attributes !== "object" ||
    Array.isArray(attributes)
  ) {
    return null;
  }

  const entries = Object.entries(attributes);
  if (
    entries.some(
      ([name, value]) =>
        !name.trim() || typeof value !== "string" || !value.trim()
    )
  ) {
    return null;
  }

  return Object.fromEntries(
    entries
      .map(([name, value]) => [name.trim(), value.trim()])
      .sort(([first], [second]) => first.localeCompare(second))
  );
};

const selectedAttributesMatchProduct = (selectedAttributes, product) => {
  const attributes = product?.attributes || [];
  return Object.entries(selectedAttributes).every(([name, value]) =>
    attributes.some(
      (attribute) =>
        attribute.name === name && (attribute.values || []).includes(value)
    )
  );
};

module.exports = {
  normalizeSelectedAttributes,
  selectedAttributesMatchProduct,
};
