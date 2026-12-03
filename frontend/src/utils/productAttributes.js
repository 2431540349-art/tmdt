export const getSelectedAttributesKey = (attributes = {}) =>
  JSON.stringify(
    Object.fromEntries(
      Object.entries(attributes).sort(([first], [second]) =>
        first.localeCompare(second)
      )
    )
  );
