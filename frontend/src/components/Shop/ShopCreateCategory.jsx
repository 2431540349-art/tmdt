import React, { useEffect, useState } from "react";
import { getAllCategories, addNewCategory, deleteCustomCategory } from "../../utils/categoryHelper";
import { AiOutlinePlusCircle, AiOutlineDelete, AiOutlineSearch, AiOutlineCamera, AiOutlineLink } from "../../Assests/phosphorIcons";
import { toast } from "react-toastify";

const ShopCreateCategory = () => {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [imageType, setImageType] = useState("device"); // 'device' | 'url'
  const [imageUrl, setImageUrl] = useState("");

  const loadData = () => {
    setCategories(getAllCategories());
  };

  useEffect(() => {
    loadData();

    const handleUpdate = () => loadData();
    window.addEventListener("shopee_categories_updated", handleUpdate);
    return () => {
      window.removeEventListener("shopee_categories_updated", handleUpdate);
    };
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Vui lòng chọn ảnh có kích thước dưới 5MB!");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setTitle("");
    setSubTitle("");
    setImageUrl("");
    setImageType("device");
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    try {
      addNewCategory({
        title,
        subTitle,
        image_Url: imageUrl,
      });
      toast.success("Tạo danh mục mới thành công!");
      resetForm();
      setOpenModal(false);
    } catch (err) {
      toast.error(err.message || "Có lỗi xảy ra khi tạo danh mục!");
    }
  };

  const handleDelete = (id, catTitle) => {
    if (window.confirm(`Bạn có chắc muốn xóa danh mục "${catTitle}"?`)) {
      deleteCustomCategory(id);
      toast.success("Đã xóa danh mục!");
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-60px)]">
      {/* Header */}
      <div className="flex flex-col 800px:flex-row 800px:items-center justify-between mb-6 gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">Quản Lý Danh Mục Sản Phẩm</h3>
          <p className="text-sm text-gray-500 mt-1">
            Tạo và quản lý các loại/danh mục sản phẩm dùng cho Kênh Người Bán Shopee
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setOpenModal(true);
          }}
          className="bg-[#ee4d2d] hover:bg-[#d73211] text-white font-medium px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors cursor-pointer w-fit"
        >
          <AiOutlinePlusCircle size={20} />
          <span>Tạo danh mục mới</span>
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-[350px]">
          <input
            type="text"
            placeholder="Tìm kiếm danh mục..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
          />
          <AiOutlineSearch className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
        <div className="text-sm text-gray-600 font-medium">
          Tổng số danh mục: <span className="text-[#ee4d2d] font-bold">{categories.length}</span>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 1300px:grid-cols-4 gap-4">
        {filteredCategories.map((item) => (
          <div
            key={item.id || item.title}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-4 hover:shadow-md transition-shadow relative group"
          >
            <img
              src={item.image_Url}
              alt={item.title}
              className="w-16 h-16 object-cover rounded-lg bg-gray-50 border border-gray-100 flex-shrink-0"
              onError={(e) => {
                e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
              }}
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-800 text-sm truncate">{item.title}</h4>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {item.subTitle || "Danh mục sản phẩm"}
              </p>
              <div className="mt-2 flex items-center gap-2">
                {item.isCustom ? (
                  <span className="bg-orange-50 text-[#ee4d2d] text-[10px] font-semibold px-2 py-0.5 rounded border border-[#ee4d2d]/20">
                    Người bán tạo
                  </span>
                ) : (
                  <span className="bg-gray-100 text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded">
                    Mặc định
                  </span>
                )}
              </div>
            </div>

            {item.isCustom && (
              <button
                onClick={() => handleDelete(item.id, item.title)}
                title="Xóa danh mục này"
                className="text-gray-400 hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
              >
                <AiOutlineDelete size={18} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative animate-fadeIn">
            <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Tạo Danh Mục Mới
            </h3>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên danh mục <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Đồ gia dụng thông minh"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả ngắn / Phụ đề</label>
                <input
                  type="text"
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                  placeholder="VD: Các thiết bị tiện ích gia đình"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                />
              </div>

              {/* Image Source Type Tabs */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh Minh Họa Danh Mục</label>
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setImageType("device");
                      setImageUrl("");
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer border ${
                      imageType === "device"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineCamera size={16} />
                    <span>Tải từ thiết bị</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setImageType("url");
                      setImageUrl("");
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer border ${
                      imageType === "url"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineLink size={16} />
                    <span>Dùng Link (URL)</span>
                  </button>
                </div>

                {imageType === "device" ? (
                  <div>
                    <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-3 pb-3">
                        <AiOutlineCamera className="w-8 h-8 mb-1 text-gray-400" />
                        <p className="text-xs text-gray-500 font-medium">Nhấp để chọn ảnh từ máy tính/thiết bị</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">PNG, JPG, WEBP (Tối đa 5MB)</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/danh-muc-anh.jpg"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                    />
                  </div>
                )}

                {/* Preview Box */}
                {imageUrl && (
                  <div className="mt-3 p-2 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-12 h-12 object-cover rounded-md border border-gray-200"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                        }}
                      />
                      <div>
                        <p className="text-xs font-semibold text-gray-700">Xem trước ảnh</p>
                        <p className="text-[11px] text-gray-500">
                          {imageType === "device" ? "Ảnh từ thiết bị" : "Đường dẫn URL"}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="text-xs text-red-500 hover:text-red-700 font-medium cursor-pointer"
                    >
                      Xóa ảnh
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setOpenModal(false);
                  }}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm bg-[#ee4d2d] hover:bg-[#d73211] text-white font-medium rounded-lg shadow-sm cursor-pointer"
                >
                  Lưu Danh Mục
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopCreateCategory;
