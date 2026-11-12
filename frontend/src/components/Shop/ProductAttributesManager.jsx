import React, { useState } from "react";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineCheckCircle,
  RxCross1,
  FiTag,
  FiSmartphone,
} from "../../Assests/phosphorIcons";

// Preset suggestions for fast seller input
const PRESET_VALUES = {
  "Màu sắc": [
    "Đen",
    "Trắng",
    "Xám",
    "Be",
    "Xanh navy",
    "Đỏ",
    "Hồng",
    "Titan Tự Nhiên",
    "Titan Đen",
    "Titan Trắng",
    "Titan Xanh",
    "Vàng Gold",
    "Bạc Silver",
    "Xanh rêu",
  ],
  "Kích thước / Size": [
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "Free size",
    "38",
    "39",
    "40",
    "41",
    "42",
    "43",
  ],
  "Kích thước màn hình (inch)": [
    "6.1 inch",
    "6.7 inch",
    "8.3 inch",
    "10.9 inch",
    "11 inch",
    "12.9 inch",
    "13.3 inch",
    "14 inch",
    "15.6 inch",
    "16 inch",
  ],
  "Dòng máy / Phiên bản": [
    "iPhone 13",
    "iPhone 14",
    "iPhone 15",
    "iPhone 15 Plus",
    "iPhone 15 Pro",
    "iPhone 15 Pro Max",
    "iPhone 16",
    "iPhone 16 Pro Max",
    "Galaxy S24 Ultra",
    "iPad Air",
    "iPad Pro",
  ],
  "Dung lượng bộ nhớ": ["64GB", "128GB", "256GB", "512GB", "1TB", "2TB"],
  "Cấu hình RAM / SSD": [
    "8GB / 256GB",
    "16GB / 512GB",
    "16GB / 1TB",
    "32GB / 1TB",
    "32GB / 2TB",
    "64GB / 2TB",
  ],
};

const TEMPLATES = [
  {
    id: "fashion",
    title: "Mẫu Quần áo / Thời trang",
    subtitle: "Size + Màu sắc",
    matchKeywords: ["quần áo", "giày", "thời trang", "váy", "áo", "quần"],
    groups: [
      {
        name: "Kích thước / Size",
        values: ["S", "M", "L", "XL"],
      },
      {
        name: "Màu sắc",
        values: ["Đen", "Trắng", "Xám", "Be"],
      },
    ],
  },
  {
    id: "phone",
    title: "Mẫu Điện thoại / iPhone / Tablet",
    subtitle: "Model + Dung lượng + Màn hình inch + Màu sắc",
    matchKeywords: ["điện thoại", "phone", "iphone", "ipad", "tablet", "máy tính bảng"],
    groups: [
      {
        name: "Dòng máy / Phiên bản",
        values: ["iPhone 15", "iPhone 15 Pro", "iPhone 15 Pro Max"],
      },
      {
        name: "Kích thước màn hình (inch)",
        values: ["6.1 inch", "6.7 inch"],
      },
      {
        name: "Dung lượng bộ nhớ",
        values: ["128GB", "256GB", "512GB"],
      },
      {
        name: "Màu sắc",
        values: ["Titan Tự Nhiên", "Titan Đen", "Titan Xanh"],
      },
    ],
  },
  {
    id: "laptop",
    title: "Mẫu Máy tính / Laptop / PC",
    subtitle: "Màn hình inch + Cấu hình RAM/SSD + Màu sắc",
    matchKeywords: ["máy tính", "laptop", "macbook", "pc", "máy vi tính"],
    groups: [
      {
        name: "Kích thước màn hình (inch)",
        values: ["13.3 inch", "14 inch", "15.6 inch", "16 inch"],
      },
      {
        name: "Cấu hình RAM / SSD",
        values: ["16GB / 512GB", "32GB / 1TB"],
      },
      {
        name: "Màu sắc",
        values: ["Space Gray (Xám)", "Silver (Bạc)"],
      },
    ],
  },
];

const ProductAttributesManager = ({
  category = "",
  attributes = [],
  setAttributes,
}) => {
  const [newGroupName, setNewGroupName] = useState("");
  const [groupInputVals, setGroupInputVals] = useState({});

  // Apply a full template
  const applyTemplate = (template) => {
    // Clone groups
    const cloned = template.groups.map((g) => ({
      name: g.name,
      values: [...g.values],
    }));
    setAttributes(cloned);
  };

  // Add an attribute group
  const addGroup = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (attributes.some((g) => g.name.toLowerCase() === trimmed.toLowerCase())) {
      return;
    }
    const defaultVals = PRESET_VALUES[trimmed] ? PRESET_VALUES[trimmed].slice(0, 3) : [];
    setAttributes([...attributes, { name: trimmed, values: defaultVals }]);
    setNewGroupName("");
  };

  // Remove an attribute group
  const removeGroup = (index) => {
    setAttributes(attributes.filter((_, idx) => idx !== index));
  };

  // Update group name
  const updateGroupName = (index, newName) => {
    const updated = [...attributes];
    updated[index].name = newName;
    setAttributes(updated);
  };

  // Add value to a group
  const addValueToGroup = (groupIndex, val) => {
    const trimmed = val ? val.trim() : (groupInputVals[groupIndex] || "").trim();
    if (!trimmed) return;
    const updated = [...attributes];
    const group = updated[groupIndex];
    if (!group.values.includes(trimmed)) {
      group.values.push(trimmed);
      setAttributes(updated);
    }
    setGroupInputVals((prev) => ({ ...prev, [groupIndex]: "" }));
  };

  // Remove value from group
  const removeValueFromGroup = (groupIndex, valIndex) => {
    const updated = [...attributes];
    updated[groupIndex].values = updated[groupIndex].values.filter((_, idx) => idx !== valIndex);
    setAttributes(updated);
  };

  // Check if current category matches a template for highlighting
  const matchedTemplate = TEMPLATES.find((t) =>
    t.matchKeywords.some((k) => (category || "").toLowerCase().includes(k))
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h4 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <FiTag className="text-[#ee4d2d]" size={18} />
            <span>Phân Loại & Thuộc Tính Sản Phẩm (Size, Màu sắc, Inch, Model...)</span>
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            Thiết lập các tùy chọn để người mua có thể lựa chọn (Ví dụ: Size & Màu sắc cho quần áo, Model iPhone, Số inch màn hình, Dung lượng cho điện thoại/laptop)
          </p>
        </div>
        {attributes.length > 0 && (
          <button
            type="button"
            onClick={() => setAttributes([])}
            className="text-xs text-red-500 hover:text-red-700 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <AiOutlineDelete size={14} />
            <span>Xóa tất cả phân loại</span>
          </button>
        )}
      </div>

      {/* Quick Template Applicators */}
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-2">
          ⚡ Áp dụng nhanh bộ mẫu theo ngành hàng:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {TEMPLATES.map((tmpl) => {
            const isMatched = matchedTemplate?.id === tmpl.id;
            return (
              <button
                key={tmpl.id}
                type="button"
                onClick={() => applyTemplate(tmpl)}
                className={`text-left p-3 rounded-xl border text-xs transition-all cursor-pointer relative ${
                  isMatched
                    ? "border-[#ee4d2d] bg-orange-50/70 shadow-xs ring-1 ring-[#ee4d2d]/30"
                    : "border-gray-200 bg-gray-50/60 hover:bg-orange-50/40 hover:border-orange-200"
                }`}
              >
                {isMatched && (
                  <span className="absolute top-2 right-2 text-[10px] bg-[#ee4d2d] text-white px-1.5 py-0.5 rounded font-bold">
                    Gợi ý cho danh mục
                  </span>
                )}
                <div className="font-bold text-gray-800">{tmpl.title}</div>
                <div className="text-[11px] text-gray-500 mt-0.5">{tmpl.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Group Adders */}
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-2">
          + Thêm nhanh nhóm thuộc tính thường dùng:
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            "Màu sắc",
            "Kích thước / Size",
            "Kích thước màn hình (inch)",
            "Dòng máy / Phiên bản",
            "Dung lượng bộ nhớ",
            "Cấu hình RAM / SSD",
          ].map((presetName) => {
            const isAdded = attributes.some(
              (g) => g.name.toLowerCase() === presetName.toLowerCase()
            );
            return (
              <button
                key={presetName}
                type="button"
                disabled={isAdded}
                onClick={() => addGroup(presetName)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isAdded
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white hover:bg-orange-50 text-gray-700 hover:text-[#ee4d2d] border-gray-300 hover:border-[#ee4d2d]"
                }`}
              >
                <AiOutlinePlus size={12} />
                <span>{presetName}</span>
                {isAdded && <AiOutlineCheckCircle size={12} className="text-green-500" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Groups List */}
      <div className="space-y-4">
        {attributes.length === 0 ? (
          <div className="p-6 border-2 border-dashed border-gray-200 rounded-xl text-center bg-gray-50/50">
            <FiTag className="mx-auto text-gray-300 mb-2" size={28} />
            <p className="text-xs font-semibold text-gray-600">
              Chưa có nhóm phân loại nào được thiết lập
            </p>
            <p className="text-[11px] text-gray-400 mt-1 max-w-md mx-auto">
              Bấm vào các mẫu gợi ý phía trên hoặc tạo thuộc tính tùy chỉnh để khách hàng có thể chọn Size, Màu sắc, Inch hoặc Model khi đặt mua.
            </p>
          </div>
        ) : (
          attributes.map((group, groupIdx) => {
            const presetSuggestions = PRESET_VALUES[group.name] || [];
            return (
              <div
                key={groupIdx}
                className="p-4 rounded-xl border border-orange-200 bg-orange-50/20 space-y-3 relative group"
              >
                {/* Group Header */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <span className="w-2 h-2 rounded-full bg-[#ee4d2d]"></span>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Nhóm {groupIdx + 1}:
                    </span>
                    <input
                      type="text"
                      value={group.name}
                      onChange={(e) => updateGroupName(groupIdx, e.target.value)}
                      className="border border-gray-300 rounded px-2.5 py-1 text-xs font-bold text-gray-900 bg-white focus:outline-none focus:border-[#ee4d2d] flex-1 max-w-[260px]"
                      placeholder="Tên nhóm thuộc tính..."
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeGroup(groupIdx)}
                    className="text-xs text-red-500 hover:text-red-700 bg-white border border-red-200 px-2.5 py-1 rounded hover:bg-red-50 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <AiOutlineDelete size={14} />
                    <span>Xóa nhóm này</span>
                  </button>
                </div>

                {/* Values Tags List */}
                <div className="flex flex-wrap items-center gap-2 min-h-[32px]">
                  {group.values.map((val, valIdx) => (
                    <span
                      key={valIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-gray-800 border border-orange-200 shadow-2xs group/chip hover:border-red-300 transition-colors"
                    >
                      <span>{val}</span>
                      <button
                        type="button"
                        onClick={() => removeValueFromGroup(groupIdx, valIdx)}
                        className="text-gray-400 hover:text-red-600 rounded-full p-0.5 cursor-pointer"
                        title="Xóa giá trị"
                      >
                        <RxCross1 size={10} />
                      </button>
                    </span>
                  ))}

                  {group.values.length === 0 && (
                    <span className="text-xs text-amber-600 italic">
                      Chưa có giá trị nào. Hãy thêm giá trị bên dưới!
                    </span>
                  )}
                </div>

                {/* Add Value Input Bar */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={groupInputVals[groupIdx] || ""}
                    onChange={(e) =>
                      setGroupInputVals({
                        ...groupInputVals,
                        [groupIdx]: e.target.value,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addValueToGroup(groupIdx);
                      }
                    }}
                    placeholder={`Nhập giá trị mới cho "${group.name}" rồi nhấn Enter (ví dụ: ${
                      group.name.includes("Màn hình")
                        ? "6.7 inch"
                        : group.name.includes("Size")
                        ? "XL"
                        : group.name.includes("Model")
                        ? "iPhone 15 Pro"
                        : "Titan Đen"
                    })...`}
                    className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-[#ee4d2d]"
                  />
                  <button
                    type="button"
                    onClick={() => addValueToGroup(groupIdx)}
                    className="bg-[#ee4d2d] hover:bg-[#d73211] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <AiOutlinePlus size={12} />
                    <span>Thêm</span>
                  </button>
                </div>

                {/* Preset Suggestions for this group */}
                {presetSuggestions.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[11px] text-gray-500">
                    <span className="font-medium text-gray-400">Gợi ý bấm nhanh:</span>
                    {presetSuggestions
                      .filter((sug) => !group.values.includes(sug))
                      .slice(0, 8)
                      .map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => addValueToGroup(groupIdx, sug)}
                          className="px-2 py-0.5 rounded bg-white text-gray-600 border border-gray-200 hover:border-[#ee4d2d] hover:text-[#ee4d2d] transition-colors cursor-pointer"
                        >
                          + {sug}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Custom Group Input */}
      <div className="pt-2 border-t border-gray-100 flex items-center gap-2">
        <input
          type="text"
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addGroup(newGroupName);
            }
          }}
          placeholder="Tự đặt tên nhóm thuộc tính mới (Ví dụ: Loại màn hình, Chất liệu, Đóng gói...)"
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#ee4d2d] bg-white"
        />
        <button
          type="button"
          onClick={() => addGroup(newGroupName)}
          className="bg-gray-800 hover:bg-black text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <AiOutlinePlus size={14} />
          <span>+ Thêm nhóm phân loại</span>
        </button>
      </div>

      {/* Live Preview Box */}
      {attributes.length > 0 && (
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
            <span>👁️ Xem trước hiển thị trên trang người mua:</span>
          </div>
          <div className="space-y-3">
            {attributes.map((attr, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="text-xs font-medium text-gray-600">
                  {attr.name}:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {attr.values.map((v, vIdx) => (
                    <span
                      key={vIdx}
                      className={`px-3 py-1 rounded-md text-xs font-medium border ${
                        vIdx === 0
                          ? "border-[#ee4d2d] bg-orange-50 text-[#ee4d2d] font-bold"
                          : "border-gray-200 bg-white text-gray-700"
                      }`}
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductAttributesManager;

