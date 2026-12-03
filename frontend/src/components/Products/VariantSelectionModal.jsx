import React, { useEffect, useState } from "react";
import { RxCross1 } from "../../Assests/phosphorIcons";

const VariantSelectionModal = ({
  open,
  product,
  actionLabel,
  onClose,
  onConfirm,
}) => {
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [error, setError] = useState("");

  const groups = (product?.attributes || []).filter(
    (attribute) =>
      attribute?.name &&
      Array.isArray(attribute.values) &&
      attribute.values.length > 0
  );

  useEffect(() => {
    if (open) {
      setSelectedAttributes({});
      setError("");
    }
  }, [open, product?._id]);

  if (!open || !product) return null;

  const handleConfirm = async () => {
    const hasMissingChoice = groups.some(
      (group) => !selectedAttributes[group.name]
    );
    if (hasMissingChoice) {
      setError("Vui lòng chọn đầy đủ phân loại sản phẩm.");
      return;
    }

    const added = await onConfirm(selectedAttributes);
    if (added) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[12000] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="variant-selection-title"
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-900"
        >
          <RxCross1 size={20} />
        </button>
        <h2
          id="variant-selection-title"
          className="pr-8 text-lg font-bold text-gray-900"
        >
          Chọn phân loại sản phẩm
        </h2>
        <p className="mt-1 text-sm text-gray-500">{product.name}</p>

        <div className="mt-5 space-y-5">
          {groups.map((group) => (
            <fieldset key={group.name}>
              <legend className="mb-2 text-sm font-semibold text-gray-800">
                {group.name}
              </legend>
              <div className="flex flex-wrap gap-2">
                {group.values.map((value) => {
                  const isSelected = selectedAttributes[group.name] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedAttributes((current) => ({
                          ...current,
                          [group.name]: value,
                        }));
                        setError("");
                      }}
                      className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                        isSelected
                          ? "border-[#ee4d2d] bg-orange-50 font-semibold text-[#ee4d2d]"
                          : "border-gray-300 text-gray-700 hover:border-[#ee4d2d]"
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={handleConfirm}
          className="mt-6 w-full rounded-lg bg-[#ee4d2d] py-3 text-sm font-bold text-white transition-colors hover:bg-[#d73211]"
        >
          {actionLabel}
        </button>
      </section>
    </div>
  );
};

export default VariantSelectionModal;
