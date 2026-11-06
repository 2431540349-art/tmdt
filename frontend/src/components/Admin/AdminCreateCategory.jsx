import React, { useEffect, useState } from "react";
import {
  getAllCategories,
  addNewCategory,
  updateCategoryStatus,
  updateCategoryDetails,
} from "../../utils/categoryHelper";
import {
  AiOutlineSearch,
  AiOutlineCamera,
  AiOutlineLink,
  AiOutlineEdit,
  AiOutlineFolderAdd,
  AiOutlineEyeInvisible,
  AiOutlineBlock,
  AiOutlineCheckCircle,
} from "../../Assests/phosphorIcons";
import { toast } from "react-toastify";
import axios from "axios";
import { getErrorMessage, server } from "../../server";

const AdminCreateCategory = () => {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form states (Create)
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [imageType, setImageType] = useState("device"); // 'device' | 'url'
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);

  // Edit states
  const [editTitle, setEditTitle] = useState("");
  const [editSubTitle, setEditSubTitle] = useState("");
  const [editImgType, setEditImgType] = useState("device");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editImageFile, setEditImageFile] = useState(null);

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

  const handleFileChange = (e, isEdit = false) => {
    const file = e.target.files[0];
    if (file) {
      if (
        file.size > 10 * 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
          file.type
        )
      ) {
        toast.error("Chỉ chấp nhận JPEG, PNG, WebP hoặc GIF tối đa 10MB.");
        e.target.value = "";
        return;
      }
      if (isEdit) {
        setEditImageFile(file);
      } else {
        setImageFile(file);
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (isEdit) {
          setEditImageUrl(reader.result);
        } else {
          setImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setTitle("");
    setSubTitle("");
    setImageUrl("");
    setImageFile(null);
    setImageType("device");
  };

  const uploadCategoryImage = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const response = await axios.post(
      `${server}/category/upload-image`,
      formData,
      { withCredentials: true }
    );
    return response.data.image;
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      if (
        categories.some(
          (category) =>
            category.title.trim().toLowerCase() === title.trim().toLowerCase()
        )
      ) {
        toast.error("Danh mục này đã tồn tại!");
        return;
      }

      const uploadedImage = imageType === "device" && imageFile
        ? await uploadCategoryImage(imageFile)
        : imageUrl;
      addNewCategory({
        title,
        subTitle,
        image_Url: uploadedImage || "https://cdn-icons-png.flaticon.com/512/3737/3737372.png",
      });
      toast.success("Tạo danh mục sản phẩm sàn thành công!");
      resetForm();
      setOpenModal(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Có lỗi xảy ra khi tạo danh mục!"));
    }
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditTitle(item.title || "");
    setEditSubTitle(item.subTitle || "");
    setEditImageUrl(item.image_Url || "");
    setEditImageFile(null);
    setEditImgType("device");
    setOpenEditModal(true);
  };

  const handleSaveEditCategory = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      const uploadedImage = editImgType === "device" && editImageFile
        ? await uploadCategoryImage(editImageFile)
        : editImageUrl;
      const key = editingItem.id || editingItem.title;
      updateCategoryDetails(key, uploadedImage, editTitle, editSubTitle);
      toast.success("Cập nhật danh mục thành công!");
      setOpenEditModal(false);
      setEditingItem(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Lỗi khi cập nhật danh mục!"));
    }
  };

  const handleToggleCategoryStatus = (item, targetStatus) => {
    const key = item.id || item.title;
    updateCategoryStatus(key, targetStatus);
    const labelMap = {
      Hidden: "Ẩn danh mục",
      Disabled: "Vô hiệu hóa danh mục",
      Active: "Kích hoạt lại danh mục",
    };
    toast.success(`Đã ${labelMap[targetStatus]} thành công!`);
  };

  const filteredCategories = categories.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full p-6 bg-[#f8f9fa] min-h-[calc(100vh-70px)] font-sans">
      {/* Header Banner */}
      <div className="flex flex-col 800px:flex-row 800px:items-center justify-between mb-5 gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-orange-100 text-[#ee4d2d] text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Quản Trị Viên Sàn
            </span>
            <span className="text-xs text-gray-400">Portal Admin</span>
          </div>
          <h3 className="text-xl font-bold text-gray-800">Quản Lý Danh Mục Sản Phẩm Mặc Định & Sàn</h3>
          <p className="text-xs text-gray-500 mt-1 font-normal">
            Thêm mới, chỉnh sửa, Ẩn hoặc Vô hiệu hóa các danh mục hệ thống Shopee
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setOpenModal(true);
          }}
          className="bg-[#ee4d2d] hover:bg-[#d73211] text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 shadow-2xs transition-colors cursor-pointer w-fit text-xs sm:text-sm"
        >
          <AiOutlineFolderAdd size={18} />
          <span>Thêm danh mục sàn mới</span>
        </button>
      </div>

      {/* Search & Statistics */}
      <div className="bg-white p-3.5 rounded-xl shadow-2xs border border-gray-200 mb-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-[350px]">
          <input
            type="text"
            placeholder="Tìm kiếm danh mục sàn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-xs"
          />
          <AiOutlineSearch className="absolute left-3 top-2.5 text-gray-400" size={16} />
        </div>
        <div className="text-xs text-gray-600 font-normal flex items-center gap-3">
          <span>Tổng số: <strong className="text-[#ee4d2d] font-semibold">{categories.length}</strong></span>
          <span className="text-gray-200">|</span>
          <span>Mặc định sàn: <strong className="text-blue-600 font-semibold">{categories.filter(c => !c.isCustom).length}</strong></span>
          <span className="text-gray-200">|</span>
          <span>Shop tạo: <strong className="text-orange-600 font-semibold">{categories.filter(c => c.isCustom).length}</strong></span>
        </div>
      </div>

      {/* Categories Grid - Admin Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
        {filteredCategories.map((item) => (
          <div
            key={item.id || item.title}
            className={`bg-white rounded-xl shadow-2xs border p-2.5 flex flex-col items-center justify-between text-center transition-all relative group min-h-[155px] ${
              (item.status || "Active") === "Disabled"
                ? "border-red-200 bg-red-50/20 opacity-70"
                : (item.status || "Active") === "Hidden"
                ? "border-amber-200 bg-amber-50/20 opacity-80"
                : "border-gray-200 hover:shadow-md hover:border-[#ee4d2d]/30"
            }`}
          >
            {/* Status Badge */}
            <div className="absolute top-1 left-1.5 z-10">
              {(item.status || "Active") === "Hidden" && (
                <span className="bg-amber-100 text-amber-700 text-[9px] px-1.5 py-0.5 rounded font-bold border border-amber-300">
                  ĐÃ ẨN
                </span>
              )}
              {(item.status || "Active") === "Disabled" && (
                <span className="bg-red-100 text-red-700 text-[9px] px-1.5 py-0.5 rounded font-bold border border-red-300">
                  VÔ HIỆU HÓA
                </span>
              )}
            </div>

            {/* Admin Action Buttons (Edit, Hide, Disable) */}
            <div className="absolute top-1 right-1.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <button
                onClick={() => handleOpenEdit(item)}
                title="Chỉnh sửa danh mục"
                className="bg-white text-gray-700 hover:text-[#ee4d2d] p-1 rounded-full shadow-xs hover:bg-orange-50 cursor-pointer border border-gray-200"
              >
                <AiOutlineEdit size={12} />
              </button>

              {(item.status || "Active") !== "Hidden" ? (
                <button
                  onClick={() => handleToggleCategoryStatus(item, "Hidden")}
                  title="Ẩn danh mục"
                  className="bg-white text-amber-600 hover:text-amber-800 p-1 rounded-full shadow-xs hover:bg-amber-50 cursor-pointer border border-amber-200"
                >
                  <AiOutlineEyeInvisible size={12} />
                </button>
              ) : (
                <button
                  onClick={() => handleToggleCategoryStatus(item, "Active")}
                  title="Hiện lại danh mục"
                  className="bg-white text-emerald-600 hover:text-emerald-800 p-1 rounded-full shadow-xs hover:bg-emerald-50 cursor-pointer border border-emerald-200"
                >
                  <AiOutlineCheckCircle size={12} />
                </button>
              )}

              {(item.status || "Active") !== "Disabled" ? (
                <button
                  onClick={() => handleToggleCategoryStatus(item, "Disabled")}
                  title="Vô hiệu hóa"
                  className="bg-white text-red-600 hover:text-red-800 p-1 rounded-full shadow-xs hover:bg-red-50 cursor-pointer border border-red-200"
                >
                  <AiOutlineBlock size={12} />
                </button>
              ) : (
                <button
                  onClick={() => handleToggleCategoryStatus(item, "Active")}
                  title="Mở lại danh mục"
                  className="bg-white text-emerald-600 hover:text-emerald-800 p-1 rounded-full shadow-xs hover:bg-emerald-50 cursor-pointer border border-emerald-200"
                >
                  <AiOutlineCheckCircle size={12} />
                </button>
              )}
            </div>

            <div
              className="w-full flex-1 flex flex-col items-center justify-center pt-1 cursor-pointer"
              onClick={() => handleOpenEdit(item)}
            >
              <div className="relative group/img">
                <img
                  src={item.image_Url}
                  alt={item.title}
                  className="w-12 h-12 object-cover rounded-md bg-gray-50 border border-gray-100 mb-1.5 shadow-2xs group-hover/img:scale-105 transition-transform"
                  onError={(e) => {
                    e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                  }}
                />
                <span className="absolute inset-0 bg-black/40 rounded-md opacity-0 group-hover/img:opacity-100 flex items-center justify-center text-white text-[10px] font-normal transition-opacity">
                  Sửa
                </span>
              </div>
              <h4 className="font-semibold text-gray-800 text-[11.5px] leading-tight line-clamp-1 w-full px-0.5" title={item.title}>
                {item.title}
              </h4>
              <p className="text-[10px] text-gray-400 line-clamp-1 w-full mt-0.5 px-0.5 font-normal">
                {item.subTitle || "Danh mục sàn"}
              </p>
            </div>

            <div className="w-full pt-1 border-t border-gray-100 mt-1">
              {item.isCustom ? (
                <span className="bg-orange-50 text-[#ee4d2d] text-[9px] font-medium px-1.5 py-0.5 rounded border border-[#ee4d2d]/20 inline-block w-full truncate">
                  Shop tạo
                </span>
              ) : (
                <span className="bg-blue-50 text-blue-600 text-[9px] font-medium px-1.5 py-0.5 rounded border border-blue-200 inline-block w-full truncate">
                  Mặc định sàn
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative animate-fadeIn border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-1">
              Tạo Danh Mục Mặc Định Sàn Mới
            </h3>
            <p className="text-xs text-gray-500 mb-4 pb-2 border-b border-gray-100">
              Danh mục này sẽ xuất hiện trên trang chủ và tất cả kênh bán hàng của Shopee
            </p>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Tên danh mục <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Thời Trang Nam"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mô tả ngắn / Subtitle</label>
                <input
                  type="text"
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                  placeholder="VD: Quần áo & phụ kiện nam"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">Ảnh Minh Họa Danh Mục</label>
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setImageType("device");
                      setImageUrl("");
                      setImageFile(null);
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
                      setImageFile(null);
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
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                    <AiOutlineCamera className="w-7 h-7 mb-1 text-gray-400" />
                    <p className="text-xs text-gray-500 font-medium">Nhấp chọn ảnh minh họa</p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => handleFileChange(e, false)}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setImageFile(null);
                    }}
                    placeholder="https://example.com/image.png"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                  />
                )}

                {imageUrl && (
                  <div className="mt-3 p-2 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-10 h-10 object-cover rounded border border-gray-300"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                        }}
                      />
                      <span className="text-xs text-gray-700 font-medium">Ảnh đã sẵn sàng</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="text-xs text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded-lg shadow-sm cursor-pointer"
                >
                  Tạo Danh Mục Sàn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal (Admin permissions) */}
      {openEditModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative animate-fadeIn border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-1">
              Chỉnh Sửa Danh Mục (Admin): <span className="text-[#ee4d2d]">{editingItem?.title}</span>
            </h3>
            <p className="text-xs text-gray-500 mb-4 border-b border-gray-100 pb-3">
              Cập nhật tiêu đề, mô tả và hình ảnh danh mục hiển thị toàn hệ thống
            </p>

            <form onSubmit={handleSaveEditCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tên danh mục</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mô tả ngắn / Subtitle</label>
                <input
                  type="text"
                  value={editSubTitle}
                  onChange={(e) => setEditSubTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">Hình Ảnh Danh Mục</label>
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditImgType("device");
                      setEditImageUrl("");
                      setEditImageFile(null);
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border ${
                      editImgType === "device"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineCamera size={16} />
                    <span>Tải từ máy tính</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditImgType("url");
                      setEditImageUrl("");
                      setEditImageFile(null);
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border ${
                      editImgType === "url"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineLink size={16} />
                    <span>Dùng Link (URL)</span>
                  </button>
                </div>

                {editImgType === "device" ? (
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                    <AiOutlineCamera className="w-6 h-6 mb-1 text-gray-400" />
                    <p className="text-xs text-gray-500 font-medium">Nhấp chọn ảnh mới từ thiết bị</p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => handleFileChange(e, true)}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={editImageUrl}
                    onChange={(e) => {
                      setEditImageUrl(e.target.value);
                      setEditImageFile(null);
                    }}
                    placeholder="https://example.com/new-image.jpg"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                  />
                )}

                {editImageUrl && (
                  <div className="mt-3 p-2 bg-[#ee4d2d]/5 rounded-lg border border-[#ee4d2d]/20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={editImageUrl}
                        alt="Preview"
                        className="w-12 h-12 object-cover rounded-md border border-gray-300"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                        }}
                      />
                      <div>
                        <span className="text-xs text-gray-800 font-bold block">Xem trước ảnh mới</span>
                        <span className="text-[10px] text-gray-500">Sẵn sàng để lưu</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setOpenEditModal(false);
                    setEditingItem(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded-lg shadow-sm cursor-pointer"
                >
                  Lưu Thay Đổi (Admin)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCreateCategory;
