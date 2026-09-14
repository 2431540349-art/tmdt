import React, { useEffect, useState } from "react";
import {
  AiOutlineCamera,
  AiOutlineDelete,
  AiOutlineCheckCircle,
} from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getAllCategories } from "../../utils/categoryHelper";
import { toast } from "react-toastify";
import { createevent } from "../../redux/actions/event";

const CreateEvent = () => {
  const { seller } = useSelector((state) => state.seller);
  const { success, error } = useSelector((state) => state.events);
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
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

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

  const handleStartDateChange = (e) => {
    const sDate = new Date(e.target.value);
    const minEnd = new Date(sDate.getTime() + 3 * 24 * 60 * 60 * 1000);
    setStartDate(sDate);
    setEndDate(null);
    const endDateElem = document.getElementById("end-date");
    if (endDateElem) {
      endDateElem.min = minEnd.toISOString().slice(0, 10);
    }
  };

  const handleEndDateChange = (e) => {
    const eDate = new Date(e.target.value);
    setEndDate(eDate);
  };

  const today = new Date().toISOString().slice(0, 10);
  const minEndDate = startDate
    ? new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : "";

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
    if (success) {
      toast.success("Tạo chương trình sự kiện thành công!");
      navigate("/dashboard-events");
    }
  }, [dispatch, error, success, navigate]);

  const handleImageChange = (e) => {
    e.preventDefault();
    let files = Array.from(e.target.files);
    setImages((prevImages) => [...prevImages, ...files]);
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Vui lòng nhập tên sự kiện!");
      return;
    }
    if (!category || category === "Choose a category") {
      toast.error("Vui lòng chọn danh mục sự kiện!");
      return;
    }
    if (!discountPrice) {
      toast.error("Vui lòng nhập giá bán khuyến mãi!");
      return;
    }
    if (!startDate || !endDate) {
      toast.error("Vui lòng chọn thời gian bắt đầu và kết thúc!");
      return;
    }
    if (images.length === 0) {
      toast.error("Vui lòng tải lên ít nhất 1 ảnh banner/sản phẩm!");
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
    newForm.append("shopId", seller._id);
    newForm.append("start_Date", startDate.toISOString());
    newForm.append("Finish_Date", endDate.toISOString());

    dispatch(createevent(newForm));
  };

  return (
    <div className="w-full p-6 bg-[#f5f5f5] min-h-[calc(100vh-60px)] font-sans pb-24">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">Tạo Chương Trình / Sự Kiện Mới</h3>
          <p className="text-sm text-gray-500 mt-1">
            Thiết lập chiến dịch Flash Sale & Sự kiện khuyến mãi dành riêng cho gian hàng Shopee
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Event Info */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Thông Tin Sự Kiện
          </h4>

          {/* Event Name */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-gray-700">
                Tên sự kiện / Chiến dịch <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-gray-400">{name.length}/100 ký tự</span>
            </div>
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Siêu Sale Giữa Tháng - Giảm 50% Tất Cả Sản Phẩm"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Danh mục sự kiện <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d] bg-white cursor-pointer"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories &&
                categories.map((i) => (
                  <option value={i.title} key={i.id || i.title}>
                    {i.title} {i.isCustom ? " (Tự tạo)" : ""}
                  </option>
                ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Mô tả nội dung chương trình <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Chi tiết chương trình ưu đãi, điều kiện áp dụng, danh sách quà tặng kèm (nếu có)..."
              className="w-full p-3.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Thẻ / Từ khóa (Tags)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="VD: flashsale, sieusale, discount2026"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>
        </div>

        {/* Section 2: Timeline */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Thời Gian Diễn Ra Sự Kiện
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Ngày bắt đầu <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                id="start-date"
                min={today}
                value={startDate ? startDate.toISOString().slice(0, 10) : ""}
                onChange={handleStartDateChange}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Ngày kết thúc <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                id="end-date"
                min={minEndDate}
                value={endDate ? endDate.toISOString().slice(0, 10) : ""}
                onChange={handleEndDateChange}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Pricing & Stock */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Giá Khuyến Mãi & Kho Hàng
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Giá gốc niêm yết (₫)</label>
              <input
                type="number"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="VD: 500000"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Giá khuyến mãi sự kiện (₫) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="VD: 250000"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Số lượng sản phẩm sự kiện <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="VD: 50"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Images */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            Hình Ảnh Banner / Sản Phẩm Sự Kiện <span className="text-red-500">*</span>
          </h4>

          <label className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-orange-50/50 border border-dashed border-[#ee4d2d] rounded-xl cursor-pointer text-[#ee4d2d] hover:bg-orange-50 transition-colors font-semibold text-sm">
            <AiOutlineCamera size={22} />
            <span>Tải hình ảnh sự kiện từ máy tính</span>
            <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" />
          </label>

          {/* Preview Grid */}
          {images && images.length > 0 && (
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-600 mb-2">Ảnh xem trước ({images.length} ảnh):</p>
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
            onClick={() => navigate("/dashboard-events")}
            className="px-5 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 text-sm transition-colors cursor-pointer"
          >
            Hủy Bỏ
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold rounded-lg shadow-md transition-colors text-sm flex items-center gap-2 cursor-pointer"
          >
            <AiOutlineCheckCircle size={18} />
            <span>Tạo & Kích Hoạt Sự Kiện</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEvent;