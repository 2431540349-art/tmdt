import React, { useEffect, useState } from "react";
import {
  AiOutlineCamera,
  AiOutlineDelete,
  AiOutlineCheckCircle,
  AiOutlineSearch,
  AiOutlineThunderbolt,
} from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getAllProductsShop } from "../../redux/actions/product";
import { createEventFromProducts } from "../../redux/actions/event";
import { getMediaUrl } from "../../utils/mediaUrl";

const CreateEvent = () => {
  const { seller } = useSelector((state) => state.seller);
  const { products, isLoading: productsLoading } = useSelector((state) => state.products);
  const { success, error, isLoading: eventSubmitting } = useSelector((state) => state.events);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Campaign Info
  const [eventName, setEventName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [addPrefixToName, setAddPrefixToName] = useState(true);

  // Selected Products Configuration: Map of productId => config object
  // { [productId]: { discountPercent: 20, discountPrice: 160000, stock: 10, customName: "" } }
  const [selectedProductsMap, setSelectedProductsMap] = useState({});

  // Product Filter & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Batch actions
  const [batchPercent, setBatchPercent] = useState("");
  const [batchStock, setBatchStock] = useState("");

  // Optional Banner Images
  const [bannerImages, setBannerImages] = useState([]);

  // Fetch shop products if not present
  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllProductsShop(seller._id));
    }
  }, [dispatch, seller]);

  // Handle Event Success / Error
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
    if (success) {
      toast.success("Tạo chương trình sự kiện sale thành công!");
      dispatch({ type: "eventCreateReset" });
      navigate("/dashboard-events");
    }
  }, [dispatch, error, success, navigate]);

  // Filter shop products (only normal products)
  const availableProducts = (products || []).filter((p) => p.type !== "event");

  // Unique categories for filter
  const categoriesList = Array.from(
    new Set(availableProducts.map((p) => p.category).filter(Boolean))
  );

  // Filtered products list for selection
  const filteredProducts = availableProducts.filter((p) => {
    const matchSearch =
      !searchTerm.trim() ||
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p._id?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory =
      categoryFilter === "all" || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const selectedProductIds = Object.keys(selectedProductsMap);
  const selectedCount = selectedProductIds.length;

  // Toggle single product selection
  const handleToggleProduct = (product) => {
    setSelectedProductsMap((prev) => {
      const newMap = { ...prev };
      if (newMap[product._id]) {
        delete newMap[product._id];
      } else {
        const origPrice = Number(product.originalPrice) || Number(product.discountPrice) || 0;
        // Default 20% discount
        const defaultDiscountPercent = 20;
        const defaultDiscountPrice = origPrice > 0
          ? Math.round(origPrice * (1 - defaultDiscountPercent / 100))
          : Number(product.discountPrice) || 0;

        newMap[product._id] = {
          product,
          originalPrice: origPrice,
          discountPercent: defaultDiscountPercent,
          discountPrice: defaultDiscountPrice,
          stock: product.stock || 10,
          customName: "",
        };
      }
      return newMap;
    });
  };

  // Select all filtered products
  const handleSelectAllFiltered = () => {
    setSelectedProductsMap((prev) => {
      const newMap = { ...prev };
      filteredProducts.forEach((p) => {
        if (!newMap[p._id]) {
          const origPrice = Number(p.originalPrice) || Number(p.discountPrice) || 0;
          const defaultPercent = 20;
          const defaultDiscPrice = origPrice > 0
            ? Math.round(origPrice * (1 - defaultPercent / 100))
            : Number(p.discountPrice) || 0;

          newMap[p._id] = {
            product: p,
            originalPrice: origPrice,
            discountPercent: defaultPercent,
            discountPrice: defaultDiscPrice,
            stock: p.stock || 10,
            customName: "",
          };
        }
      });
      return newMap;
    });
  };

  // Deselect all
  const handleDeselectAll = () => {
    setSelectedProductsMap({});
  };

  // Update a single attached product's config
  const handleUpdateProductConfig = (productId, field, value) => {
    setSelectedProductsMap((prev) => {
      const current = prev[productId];
      if (!current) return prev;

      const updated = { ...current };

      if (field === "discountPercent") {
        const pct = Math.max(1, Math.min(99, Number(value) || 0));
        updated.discountPercent = pct;
        if (updated.originalPrice > 0) {
          updated.discountPrice = Math.round(
            updated.originalPrice * (1 - pct / 100)
          );
        }
      } else if (field === "discountPrice") {
        const price = Math.max(0, Number(value) || 0);
        updated.discountPrice = price;
        if (updated.originalPrice > 0 && price > 0) {
          const calculatedPct = Math.round(
            ((updated.originalPrice - price) / updated.originalPrice) * 100
          );
          updated.discountPercent = Math.max(1, Math.min(99, calculatedPct));
        }
      } else if (field === "stock") {
        updated.stock = Math.max(1, Number(value) || 1);
      } else if (field === "customName") {
        updated.customName = value;
      }

      return {
        ...prev,
        [productId]: updated,
      };
    });
  };

  // Remove one product from attached list
  const handleRemoveProduct = (productId) => {
    setSelectedProductsMap((prev) => {
      const newMap = { ...prev };
      delete newMap[productId];
      return newMap;
    });
  };

  // Batch apply % discount to all selected products
  const handleApplyBatchPercent = (percentValue) => {
    const pct = Number(percentValue);
    if (!pct || pct <= 0 || pct >= 100) {
      toast.warning("Vui lòng nhập mức giảm từ 1% đến 99%!");
      return;
    }
    setSelectedProductsMap((prev) => {
      const newMap = { ...prev };
      Object.keys(newMap).forEach((id) => {
        const item = newMap[id];
        const origPrice = item.originalPrice;
        newMap[id] = {
          ...item,
          discountPercent: pct,
          discountPrice:
            origPrice > 0 ? Math.round(origPrice * (1 - pct / 100)) : item.discountPrice,
        };
      });
      return newMap;
    });
    toast.success(`Đã áp dụng giảm giá ${pct}% cho ${selectedCount} sản phẩm!`);
  };

  // Batch apply stock
  const handleApplyBatchStock = () => {
    const qty = Number(batchStock);
    if (!qty || qty <= 0) {
      toast.warning("Vui lòng nhập số lượng hợp lệ (> 0)!");
      return;
    }
    setSelectedProductsMap((prev) => {
      const newMap = { ...prev };
      Object.keys(newMap).forEach((id) => {
        newMap[id] = {
          ...newMap[id],
          stock: qty,
        };
      });
      return newMap;
    });
    toast.success(`Đã đặt số lượng ${qty} cho ${selectedCount} sản phẩm!`);
  };

  // Dates handling
  const today = new Date().toISOString().slice(0, 10);
  const minEndDate = startDate
    ? startDate.toISOString().slice(0, 10)
    : today;

  const handleStartDateChange = (e) => {
    const sDate = new Date(e.target.value);
    setStartDate(sDate);
    if (endDate && endDate <= sDate) {
      setEndDate(null);
    }
  };

  const handleEndDateChange = (e) => {
    const eDate = new Date(e.target.value);
    // Set end of day
    eDate.setHours(23, 59, 59, 999);
    setEndDate(eDate);
  };

  // Banner image upload
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setBannerImages((prev) => [...prev, ...files]);
  };

  const handleRemoveBannerImage = (index) => {
    setBannerImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Format currency
  const formatVND = (amount) => {
    return Number(amount || 0).toLocaleString("vi-VN") + " ₫";
  };

  // Form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!eventName.trim()) {
      toast.error("Vui lòng nhập tên chương trình sự kiện!");
      return;
    }

    if (!startDate || !endDate) {
      toast.error("Vui lòng chọn thời gian bắt đầu và kết thúc sự kiện!");
      return;
    }

    if (endDate <= startDate) {
      toast.error("Ngày kết thúc sự kiện phải sau ngày bắt đầu!");
      return;
    }

    if (selectedCount === 0) {
      toast.error("Vui lòng chọn ít nhất 1 sản phẩm để gắn vào sự kiện sale!");
      return;
    }

    // Prepare items array
    const itemsPayload = [];
    for (const productId of selectedProductIds) {
      const config = selectedProductsMap[productId];
      const prod = config.product;

      if (!config.discountPrice || config.discountPrice <= 0) {
        toast.error(`Giá khuyến mãi của sản phẩm "${prod.name}" không hợp lệ!`);
        return;
      }

      if (config.discountPrice >= config.originalPrice && config.originalPrice > 0) {
        toast.warning(
          `Giá sale của "${prod.name}" (${formatVND(config.discountPrice)}) đang lớn hơn hoặc bằng giá gốc (${formatVND(config.originalPrice)}). Vui lòng kiểm tra lại!`
        );
      }

      let formattedCustomName = config.customName?.trim();
      if (!formattedCustomName) {
        if (addPrefixToName && eventName.trim()) {
          formattedCustomName = `[${eventName.trim()}] ${prod.name}`;
        } else {
          formattedCustomName = prod.name;
        }
      }

      itemsPayload.push({
        productId,
        customName: formattedCustomName,
        originalPrice: config.originalPrice,
        discountPrice: config.discountPrice,
        stock: config.stock,
        description: prod.description,
      });
    }

    // Submit either as FormData (if banner images exist) or JSON
    if (bannerImages.length > 0) {
      const formData = new FormData();
      bannerImages.forEach((img) => {
        formData.append("images", img);
      });
      formData.append("eventName", eventName.trim());
      formData.append("description", description.trim() || eventName.trim());
      formData.append("start_Date", startDate.toISOString());
      formData.append("Finish_Date", endDate.toISOString());
      formData.append("items", JSON.stringify(itemsPayload));

      dispatch(createEventFromProducts(formData));
    } else {
      const payload = {
        eventName: eventName.trim(),
        description: description.trim() || eventName.trim(),
        start_Date: startDate.toISOString(),
        Finish_Date: endDate.toISOString(),
        items: itemsPayload,
      };

      dispatch(createEventFromProducts(payload));
    }
  };

  return (
    <div className="w-full p-4 sm:p-6 bg-[#f5f5f5] min-h-[calc(100vh-60px)] font-sans pb-28">
      {/* Header Title */}
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <AiOutlineThunderbolt className="text-[#ee4d2d]" size={28} />
          <span>Tạo Sự Kiện Sale Từ Sản Phẩm Có Sẵn</span>
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Gắn trực tiếp các sản phẩm hiện có của gian hàng vào chương trình Flash Sale & Countdown mà không cần phải nhập lại từ đầu.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* CARD 1: Thông tin chiến dịch & Thời gian */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-5 sm:p-6 space-y-4">
          <h4 className="font-bold text-gray-800 text-base pb-3 border-b border-gray-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
            1. Thiết Lập Chiến Dịch Sự Kiện
          </h4>

          {/* Event Campaign Name */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-gray-700">
                Tên chương trình / sự kiện <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-gray-400">{eventName.length}/100 ký tự</span>
            </div>
            <input
              type="text"
              required
              maxLength={100}
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="VD: Flash Sale Cuối Tuần - Giảm Đến 50% Toàn Bộ Sản Phẩm"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />

            {/* Quick chips for event name */}
            <div className="flex items-center gap-2 mt-2 flex-wrap text-xs">
              <span className="text-gray-400 text-[11px]">Gợi ý nhanh:</span>
              {[
                "⚡ Flash Sale Giờ Vàng",
                "🔥 Siêu Sale Cuối Tuần",
                "💥 Xả Kho Giá Sốc",
                "🎁 Đại Tiệc Khuyến Mãi",
              ].map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setEventName(chip)}
                  className="px-2.5 py-1 bg-gray-50 hover:bg-orange-50 hover:text-[#ee4d2d] border border-gray-200 rounded-full text-[11px] text-gray-600 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Start and End Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Thời gian bắt đầu <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                min={today}
                value={startDate ? startDate.toISOString().slice(0, 10) : ""}
                onChange={handleStartDateChange}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d] bg-white cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Thời gian kết thúc <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                min={minEndDate}
                value={endDate ? endDate.toISOString().slice(0, 10) : ""}
                onChange={handleEndDateChange}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d] bg-white cursor-pointer"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Mô tả chi tiết chương trình ưu đãi (Tùy chọn)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="VD: Áp dụng giảm giá độc quyền cho các sản phẩm công nghệ hot nhất, số lượng có hạn, giao nhanh 2 giờ..."
              className="w-full p-3.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
            />
          </div>

          {/* Option: Prefix Event Name */}
          <div className="pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
              <input
                type="checkbox"
                checked={addPrefixToName}
                onChange={(e) => setAddPrefixToName(e.target.checked)}
                className="w-4 h-4 text-[#ee4d2d] accent-[#ee4d2d] rounded"
              />
              <span>Tự động thêm tiền tố [Tên Sự Kiện] vào trước tên sản phẩm tham gia</span>
            </label>
          </div>
        </div>

        {/* CARD 2: Chọn sản phẩm gắn vào sự kiện */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
            <div>
              <h4 className="font-bold text-gray-800 text-base flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
                2. Gắn Sản Phẩm Có Sẵn Vào Sự Kiện
              </h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Chọn các sản phẩm trong gian hàng của bạn để áp dụng giảm giá sự kiện.
              </p>
            </div>
            <div className="text-xs font-bold px-3 py-1 bg-orange-50 text-[#ee4d2d] rounded-full border border-orange-200 self-start sm:self-auto">
              Đã chọn: {selectedCount} / {availableProducts.length} sản phẩm
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <AiOutlineSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm sản phẩm theo tên..."
                className="w-full pl-10 pr-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-[#ee4d2d]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter */}
            {categoriesList.length > 0 && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full sm:w-56 px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-[#ee4d2d] bg-white cursor-pointer"
              >
                <option value="all">Tất cả danh mục ({availableProducts.length})</option>
                {categoriesList.map((cat, idx) => (
                  <option key={idx} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            {/* Bulk select buttons */}
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={handleSelectAllFiltered}
                className="flex-1 sm:flex-none px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Chọn tất cả ({filteredProducts.length})
              </button>
              {selectedCount > 0 && (
                <button
                  type="button"
                  onClick={handleDeselectAll}
                  className="flex-1 sm:flex-none px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Bỏ chọn tất cả
                </button>
              )}
            </div>
          </div>

          {/* Product Selection List */}
          {productsLoading ? (
            <div className="py-12 text-center text-xs text-gray-500">
              Đang tải danh sách sản phẩm của gian hàng...
            </div>
          ) : availableProducts.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              Gian hàng của bạn chưa có sản phẩm nào. Vui lòng tạo sản phẩm trước khi tạo sự kiện sale!
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-500 bg-gray-50 rounded-xl">
              Không tìm thấy sản phẩm nào khớp với tìm kiếm.
            </div>
          ) : (
            <div className="max-h-[340px] overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100 bg-white">
              {filteredProducts.map((product) => {
                const isSelected = !!selectedProductsMap[product._id];
                const thumb = product.images?.[0];
                const currentPrice = product.discountPrice || product.originalPrice || 0;

                return (
                  <div
                    key={product._id}
                    onClick={() => handleToggleProduct(product)}
                    className={`flex items-center justify-between p-3 gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-orange-50/70 hover:bg-orange-100/70 border-l-4 border-l-[#ee4d2d]"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}} // Controlled by row click
                        className="w-4 h-4 text-[#ee4d2d] accent-[#ee4d2d] rounded shrink-0 cursor-pointer"
                      />

                      {/* Thumbnail */}
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 p-0.5 shrink-0 flex items-center justify-center">
                        <img
                          src={getMediaUrl(thumb)}
                          alt=""
                          className="max-h-full max-w-full object-contain"
                          onError={(e) => {
                            e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                          }}
                        />
                      </div>

                      {/* Product Name & Category */}
                      <div className="min-w-0 flex-1">
                        <h5 className="font-semibold text-xs sm:text-sm text-gray-800 line-clamp-1">
                          {product.name}
                        </h5>
                        <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                          <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">
                            {product.category || "Chung"}
                          </span>
                          <span>•</span>
                          <span>Tồn kho: <strong>{product.stock}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Price and Action Badge */}
                    <div className="text-right shrink-0">
                      <p className="font-bold text-xs sm:text-sm text-[#ee4d2d]">
                        {formatVND(currentPrice)}
                      </p>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                          isSelected
                            ? "bg-[#ee4d2d] text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {isSelected ? "Đã gắn" : "+ Gắn vào sự kiện"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* CARD 3: Cấu hình giá sale & số lượng cho sản phẩm đã chọn */}
        {selectedCount > 0 && (
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
              <div>
                <h4 className="font-bold text-gray-800 text-base flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
                  3. Cấu Hình Giá Khuyến Mãi & Số Lượng Sự Kiện ({selectedCount} sản phẩm)
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Thiết lập giá sale hoặc % giảm giá riêng cho sự kiện.
                </p>
              </div>
            </div>

            {/* Batch discount tools */}
            <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-200/70 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-gray-700">Áp dụng giảm nhanh:</span>
                {[10, 20, 30, 40, 50].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handleApplyBatchPercent(pct)}
                    className="px-2.5 py-1 bg-white hover:bg-[#ee4d2d] hover:text-white text-[#ee4d2d] border border-orange-200 font-bold rounded-md transition-colors shadow-2xs"
                  >
                    -{pct}%
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={batchPercent}
                    onChange={(e) => setBatchPercent(e.target.value)}
                    placeholder="% giảm"
                    className="w-16 px-2 py-1 bg-white border border-gray-300 rounded text-center text-xs focus:outline-none focus:border-[#ee4d2d]"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyBatchPercent(batchPercent)}
                    className="px-2.5 py-1 bg-[#ee4d2d] text-white font-bold rounded hover:bg-[#d73211] transition-colors"
                  >
                    Áp dụng %
                  </button>
                </div>

                <div className="flex items-center gap-1 border-l border-orange-200 pl-2">
                  <input
                    type="number"
                    min={1}
                    value={batchStock}
                    onChange={(e) => setBatchStock(e.target.value)}
                    placeholder="SL bán"
                    className="w-16 px-2 py-1 bg-white border border-gray-300 rounded text-center text-xs focus:outline-none focus:border-[#ee4d2d]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyBatchStock}
                    className="px-2.5 py-1 bg-gray-800 text-white font-bold rounded hover:bg-black transition-colors"
                  >
                    Áp dụng SL
                  </button>
                </div>
              </div>
            </div>

            {/* Attached Products Table */}
            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[11px]">
                  <tr>
                    <th className="p-3">Sản phẩm</th>
                    <th className="p-3 w-32">Giá gốc</th>
                    <th className="p-3 w-28">% Giảm</th>
                    <th className="p-3 w-36">Giá Sale Sự Kiện</th>
                    <th className="p-3 w-28">SL Sự Kiện</th>
                    <th className="p-3 w-16 text-center">Gỡ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {selectedProductIds.map((productId) => {
                    const item = selectedProductsMap[productId];
                    const prod = item.product;
                    const thumb = prod.images?.[0];

                    return (
                      <tr key={productId} className="hover:bg-gray-50/70 transition-colors">
                        {/* Product Info */}
                        <td className="p-3">
                          <div className="flex items-center gap-2.5 min-w-[200px]">
                            <img
                              src={getMediaUrl(thumb)}
                              alt=""
                              className="w-10 h-10 object-contain rounded border border-gray-200 p-0.5 shrink-0 bg-white"
                              onError={(e) => {
                                e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                              }}
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 line-clamp-1" title={prod.name}>
                                {prod.name}
                              </p>
                              <p className="text-[10px] text-gray-500 mt-0.5">
                                Kho gốc: <span className="font-bold text-gray-700">{prod.stock}</span>
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Original Price */}
                        <td className="p-3 font-semibold text-gray-700">
                          {formatVND(item.originalPrice)}
                        </td>

                        {/* Discount Percent Input */}
                        <td className="p-3">
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={1}
                              max={99}
                              value={item.discountPercent || ""}
                              onChange={(e) =>
                                handleUpdateProductConfig(productId, "discountPercent", e.target.value)
                              }
                              className="w-16 px-2 py-1.5 border border-gray-300 rounded font-bold text-center text-xs focus:outline-none focus:border-[#ee4d2d]"
                            />
                            <span className="font-bold text-gray-500">%</span>
                          </div>
                        </td>

                        {/* Event Discount Price Input */}
                        <td className="p-3">
                          <div className="relative">
                            <input
                              type="number"
                              required
                              min={1000}
                              value={item.discountPrice || ""}
                              onChange={(e) =>
                                handleUpdateProductConfig(productId, "discountPrice", e.target.value)
                              }
                              className="w-full px-2.5 py-1.5 border border-gray-300 rounded font-bold text-[#ee4d2d] text-xs focus:outline-none focus:border-[#ee4d2d]"
                            />
                          </div>
                        </td>

                        {/* Stock Input */}
                        <td className="p-3">
                          <input
                            type="number"
                            required
                            min={1}
                            max={prod.stock || 9999}
                            value={item.stock || ""}
                            onChange={(e) =>
                              handleUpdateProductConfig(productId, "stock", e.target.value)
                            }
                            className="w-20 px-2 py-1.5 border border-gray-300 rounded text-center font-bold text-gray-800 text-xs focus:outline-none focus:border-[#ee4d2d]"
                          />
                        </td>

                        {/* Remove Action */}
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveProduct(productId)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            title="Gỡ sản phẩm này khỏi sự kiện"
                          >
                            <AiOutlineDelete size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CARD 4: Banner Sự Kiện (Tùy Chọn) */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-5 sm:p-6 space-y-4">
          <div>
            <h4 className="font-bold text-gray-800 text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ee4d2d]" />
              4. Banner / Ảnh Bìa Sự Kiện (Tùy chọn)
            </h4>
            <p className="text-xs text-gray-500 mt-1">
              Hệ thống sẽ <strong>tự động sử dụng toàn bộ hình ảnh sẵn có</strong> của các sản phẩm được gắn ở trên. Bạn chỉ cần tải banner nếu muốn hiển thị ảnh bìa sự kiện riêng.
            </p>
          </div>

          <label className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-orange-50/50 border border-dashed border-[#ee4d2d] rounded-xl cursor-pointer text-[#ee4d2d] hover:bg-orange-50 transition-colors font-semibold text-xs sm:text-sm">
            <AiOutlineCamera size={20} />
            <span>Tải thêm hình ảnh banner sự kiện (Nếu có)</span>
            <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" />
          </label>

          {/* Banner Images Preview */}
          {bannerImages.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-gray-600 mb-2">Ảnh banner tải lên ({bannerImages.length}):</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {bannerImages.map((img, index) => {
                  const src = typeof img === "string" ? img : URL.createObjectURL(img);
                  return (
                    <div
                      key={index}
                      className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-50 h-24 flex items-center justify-center p-1"
                    >
                      <img
                        src={src}
                        alt=""
                        className="max-h-full max-w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveBannerImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-90 hover:opacity-100 transition-opacity shadow cursor-pointer"
                        title="Xóa banner"
                      >
                        <AiOutlineDelete size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Floating Bottom Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 p-3 sm:p-4 z-40 flex items-center justify-between sm:justify-end gap-3 shadow-lg px-4 sm:px-8">
          <div className="text-xs text-gray-600">
            Tổng cộng: <strong className="text-[#ee4d2d] text-sm">{selectedCount}</strong> sản phẩm tham gia sự kiện
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard-events")}
              className="px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 text-xs sm:text-sm transition-colors cursor-pointer"
            >
              Hủy Bỏ
            </button>
            <button
              type="submit"
              disabled={eventSubmitting}
              className={`px-5 py-2 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold rounded-lg shadow-md transition-colors text-xs sm:text-sm flex items-center gap-2 cursor-pointer ${
                eventSubmitting ? "opacity-75 cursor-not-allowed" : ""
              }`}
            >
              <AiOutlineCheckCircle size={18} />
              <span>{eventSubmitting ? "Đang Khởi Tạo..." : `Tạo & Kích Hoạt Sự Kiện (${selectedCount})`}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateEvent;
