import React, { useEffect, useState } from "react";
import {
  AiOutlineCamera,
  AiOutlineLink,
  AiOutlineDelete,
  AiOutlineCheckCircle,
} from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../../redux/actions/product";
import { getAllCategories, addNewCategory } from "../../utils/categoryHelper";
import { toast } from "react-toastify";
import ProductAttributesManager from "./ProductAttributesManager";

const CreateProduct = () => {
  const { seller } = useSelector((state) => state.seller);
  const { success, error } = useSelector((state) => state.products);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [images, setImages] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");

  // Additional Rich Specs
  const [brand, setBrand] = useState("");
  const [warranty, setWarranty] = useState("");
  const [origin, setOrigin] = useState("");
  const [highlights, setHighlights] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");

  // Product Variants / Attributes (Size, Color, Screen Inch, Model...)
  const [attributes, setAttributes] = useState([]);

  // Inline Category Modal State
  const [showCatModal, setShowCatModal] = useState(false);
  const [newCatTitle, setNewCatTitle] = useState("");
  const [newCatSubTitle, setNewCatSubTitle] = useState("");
  const [newCatImgType, setNewCatImgType] = useState("device");
  const [newCatImg, setNewCatImg] = useState("");

  const handleCatFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Vui lòng chọn ảnh có kích thước dưới 5MB!");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setNewCatImg(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const loadCategoriesList = () => {
    setCategories(getAllCategories());
  };

  useEffect(() => {
    loadCategoriesList();
    const handleUpdate = () => loadCategoriesList();
    window.addEventListener("shopee_categories_updated", handleUpdate);
    return () => {
      window.removeEventListener("shopee_categories_updated", handleUpdate);
    };
  }, []);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
    if (success) {
      toast.success("Tạo sản phẩm mới thành công!");
      navigate("/dashboard-products");
    }
  }, [dispatch, error, success, navigate]);

  const handleCreateNewCategoryInline = (e) => {
    e.preventDefault();
    try {
      const added = addNewCategory({
        title: newCatTitle,
        subTitle: newCatSubTitle,
        image_Url: newCatImg,
      });
      setCategory(added.title);
      toast.success(`Đã thêm danh mục mới "${added.title}"!`);
      setNewCatTitle("");
      setNewCatSubTitle("");
      setNewCatImg("");
      setShowCatModal(false);
    } catch (err) {
      toast.error(err.message || "Không thể tạo danh mục!");
    }
  };

  const handleImageChange = (e) => {
    e.preventDefault();
    let files = Array.from(e.target.files);
    setImages((prevImages) => [...prevImages, ...files]);
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput || !imageUrlInput.trim()) return;
    setImages((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput("");
    toast.success("Đã thêm link ảnh!");
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Vui lòng nhập tên sản phẩm!");
      return;
    }
    if (!category || category === "Choose a category") {
      toast.error("Vui lòng chọn danh mục sản phẩm!");
      return;
    }
    if (!discountPrice) {
      toast.error("Vui lòng nhập giá bán khuyến mãi!");
      return;
    }
    if (!stock) {
      toast.error("Vui lòng nhập số lượng tồn kho!");
      return;
    }
    if (images.length === 0) {
      toast.error("Vui lòng tải lên ít nhất 1 ảnh sản phẩm!");
      return;
    }

    const newForm = new FormData();

    images.forEach((image) => {
      newForm.append("images", image);
    });
    newForm.append("name", name);
    newForm.append("description", description);
    newForm.append("category", category);
    newForm.append("tags", tags);
    newForm.append("originalPrice", originalPrice || 0);
    newForm.append("discountPrice", discountPrice);
    newForm.append("stock", stock);
    newForm.append("brand", brand);
    newForm.append("warranty", warranty);
    newForm.append("origin", origin);
    newForm.append("highlights", highlights);
    newForm.append("attributes", JSON.stringify(attributes));
    newForm.append("shopId", seller._id);

    dispatch(createProduct(newForm));
  };

  return (
    <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-60px)] font-sans pb-24">
      {/* Header Title & Steps */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">Thêm 1 Sản Phẩm Mới</h3>
          <p className="text-sm text-gray-500 mt-1">
            Đăng bán sản phẩm lên Kênh Người Bán Shopee chuẩn SEO & hiển thị tối ưu
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 bg-white px-3.5 py-2 rounded-lg border border-gray-200 shadow-2xs">
          <span className="text-[#ee4d2d]">1. Thông tin cơ bản</span>
          <span>&gt;</span>
          <span>2. Giá & Kho</span>
          <span>&gt;</span>
          <span>3. Hình ảnh</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Info */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Thông Tin Cơ Bản
          </h4>

          {/* Product Name */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-gray-700">
                Tên sản phẩm <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-gray-400">{name.length}/120 ký tự</span>
            </div>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Áo Thun Nam Nữ Cotton 100% Form Wide Shopee Style Premium"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>

          {/* Category Selection */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-gray-700">
                Danh mục sản phẩm <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowCatModal(true)}
                className="text-xs font-semibold text-[#ee4d2d] hover:underline flex items-center gap-1 cursor-pointer"
              >
                + Thêm danh mục mới
              </button>
            </div>
            <select
              value={category}
              onChange={(e) => {
                if (e.target.value === "ADD_NEW_CAT") {
                  setShowCatModal(true);
                } else {
                  setCategory(e.target.value);
                }
              }}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d] bg-white cursor-pointer"
            >
              <option value="">-- Chọn danh mục sản phẩm --</option>
              {categories &&
                categories.map((i) => (
                  <option value={i.title} key={i.id || i.title}>
                    {i.title} {i.isCustom ? " (Tự tạo)" : ""}
                  </option>
                ))}
              <option value="ADD_NEW_CAT" className="font-semibold text-[#ee4d2d]">
                + Tạo danh mục mới...
              </option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Mô tả chi tiết sản phẩm <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nhập chi tiết mô tả sản phẩm: Chất liệu, thiết kế, hướng dẫn sử dụng, bảng quy đổi kích cỡ..."
              className="w-full p-3.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>
        </div>

        {/* Section 2: Pricing & Inventory */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Thông Tin Bán Hàng & Kho Hàng
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Giá gốc niêm yết (₫)</label>
              <input
                type="number"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="VD: 350000"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Giá khuyến mãi (Giá bán) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="VD: 199000"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Số lượng tồn kho <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="VD: 100"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Thẻ / Từ khóa tìm kiếm (Tags)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="VD: aothun, thoitrang, shopeestyle, hot2026"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>
        </div>

        {/* Section: Product Attributes & Variants (Size, Color, Inch, Model...) */}
        <ProductAttributesManager
          category={category}
          attributes={attributes}
          setAttributes={setAttributes}
        />

        {/* Section 3: Rich Specs */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Thông Số Kỹ Thuật & Chi Tiết Sản Phẩm
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Thương hiệu</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="VD: Shopee Choice, Samsung, Uniqlo..."
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Bảo hành</label>
              <input
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                placeholder="VD: 12 tháng chính hãng"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Xuất xứ</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="VD: Việt Nam, Hàn Quốc..."
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Đặc điểm nổi bật (Mỗi đặc điểm 1 dòng)</label>
            <textarea
              rows={3}
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
              placeholder="VD:&#10;- Màn hình OLED Super Retina XDR&#10;- Chip xử lý thế hệ mới siêu nhanh&#10;- Pin trâu dùng liên tục 24 giờ"
              className="w-full p-3.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>
        </div>

        {/* Section 4: Media Upload */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Hình Ảnh Sản Phẩm <span className="text-red-500">*</span>
          </h4>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <label className="flex-1 w-full flex items-center justify-center gap-2 py-3 px-4 bg-orange-50/50 border border-dashed border-[#ee4d2d] rounded-xl cursor-pointer text-[#ee4d2d] hover:bg-orange-50 transition-colors font-semibold text-sm">
              <AiOutlineCamera size={22} />
              <span>Tải ảnh lên từ thiết bị</span>
              <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>

            <div className="flex-1 w-full flex items-center gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Hoặc dán Link URL ảnh sản phẩm..."
                className="flex-1 px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-4 py-2.5 bg-gray-800 text-white rounded-xl text-xs font-semibold hover:bg-black transition-colors cursor-pointer shrink-0"
              >
                + Thêm Link
              </button>
            </div>
          </div>

          {/* Preview Grid */}
          {images && images.length > 0 && (
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-600 mb-2">
                Ảnh xem trước ({images.length} ảnh) - Ảnh đầu tiên làm ảnh đại diện chính:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {images.map((img, index) => {
                  const src = typeof img === "string" ? img : URL.createObjectURL(img);
                  return (
                    <div
                      key={index}
                      className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 h-28 flex items-center justify-center p-1"
                    >
                      <img
                        src={src}
                        alt={`Preview ${index}`}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-90 hover:opacity-100 transition-opacity shadow cursor-pointer"
                        title="Xóa ảnh"
                      >
                        <AiOutlineDelete size={14} />
                      </button>
                      {index === 0 && (
                        <span className="absolute bottom-1 left-1 bg-[#ee4d2d] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                          Ảnh bìa
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Floating Bottom Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 p-4 z-40 flex items-center justify-end gap-3 shadow-lg">
          <button
            type="button"
            onClick={() => navigate("/dashboard-products")}
            className="px-5 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 text-sm transition-colors cursor-pointer"
          >
            Hủy Bỏ
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold rounded-lg shadow-md transition-colors text-sm flex items-center gap-2 cursor-pointer"
          >
            <AiOutlineCheckCircle size={18} />
            <span>Lưu & Xuất Bản Sản Phẩm</span>
          </button>
        </div>
      </form>

      {/* Quick Category Modal */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Thêm Danh Mục Mới
            </h3>
            <form onSubmit={handleCreateNewCategoryInline} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Tên danh mục <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newCatTitle}
                  onChange={(e) => setNewCatTitle(e.target.value)}
                  placeholder="VD: Phụ kiện điện thoại"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mô tả ngắn</label>
                <input
                  type="text"
                  value={newCatSubTitle}
                  onChange={(e) => setNewCatSubTitle(e.target.value)}
                  placeholder="VD: Tai nghe, ốp lưng, sạc dự phòng..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Ảnh minh họa</label>
                <div className="flex items-center gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewCatImgType("device");
                      setNewCatImg("");
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1 cursor-pointer border ${
                      newCatImgType === "device"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineCamera size={14} />
                    <span>Tải từ thiết bị</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewCatImgType("url");
                      setNewCatImg("");
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1 cursor-pointer border ${
                      newCatImgType === "url"
                        ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AiOutlineLink size={14} />
                    <span>Dùng Link (URL)</span>
                  </button>
                </div>

                {newCatImgType === "device" ? (
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                    <AiOutlineCamera className="w-6 h-6 mb-1 text-gray-400" />
                    <p className="text-xs text-gray-500">Nhấp chọn ảnh từ máy tính</p>
                    <input type="file" accept="image/*" onChange={handleCatFileChange} className="hidden" />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={newCatImg}
                    onChange={(e) => setNewCatImg(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCatModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#ee4d2d] text-white rounded-lg shadow-sm hover:bg-[#d73211] cursor-pointer"
                >
                  Tạo & Chọn Danh Mục
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateProduct;