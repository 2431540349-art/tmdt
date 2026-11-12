import { Button } from "@material-ui/core";
import { DataGrid } from "@material-ui/data-grid";
import React, { useEffect, useState } from "react";
import { AiOutlineDelete, AiOutlineEdit, AiOutlineEye, AiOutlineCamera, RxCross1 } from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getAllProductsShop, deleteProduct, updateProduct } from "../../redux/actions/product";
import Loader from "../Layout/Loader";
import { getAllCategories } from "../../utils/categoryHelper";
import { toast } from "react-toastify";
import axios from "axios";
import { backend_url, server } from "../../server";
import ProductAttributesManager from "./ProductAttributesManager";

const AllProducts = () => {
  const { products, isLoading } = useSelector((state) => state.products);
  const { seller } = useSelector((state) => state.seller);

  const dispatch = useDispatch();

  // Edit Modal State
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");
  const [brand, setBrand] = useState("");
  const [warranty, setWarranty] = useState("");
  const [origin, setOrigin] = useState("");
  const [highlights, setHighlights] = useState("");
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [attributes, setAttributes] = useState([]);

  const categories = getAllCategories();

  useEffect(() => {
    dispatch(getAllProductsShop(seller._id));
  }, [dispatch, seller._id]);

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
      dispatch(deleteProduct(id));
      toast.success("Xóa sản phẩm thành công!");
      setTimeout(() => {
        dispatch(getAllProductsShop(seller._id));
      }, 500);
    }
  };

  const handleEdit = (item) => {
    setSelectedProduct(item);
    setName(item.name || "");
    setDescription(item.description || "");
    setCategory(item.category || "");
    setTags(item.tags || "");
    setOriginalPrice(item.originalPrice || "");
    setDiscountPrice(item.discountPrice || "");
    setStock(item.stock || "");
    setBrand(item.brand || "");
    setWarranty(item.warranty || "");
    setOrigin(item.origin || "");
    setHighlights(item.highlights || "");
    setImages(item.images || []);
    setImageUrlInput("");
    setAttributes(
      item.attributes && Array.isArray(item.attributes)
        ? JSON.parse(JSON.stringify(item.attributes))
        : []
    );
    setOpenEditModal(true);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setImages((prev) => [...prev, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput || !imageUrlInput.trim()) return;
    setImages((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput("");
    toast.success("Đã thêm link ảnh!");
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!name || !description || !category || !discountPrice || stock === "") {
      toast.error("Vui lòng điền đầy đủ các thông tin bắt buộc!");
      return;
    }

    if (images.length === 0) {
      toast.error("Sản phẩm cần có ít nhất 1 hình ảnh!");
      return;
    }

    const updatedData = {
      name,
      description,
      category,
      tags,
      originalPrice: Number(originalPrice),
      discountPrice: Number(discountPrice),
      stock: Number(stock),
      brand,
      warranty,
      origin,
      highlights,
      images,
      attributes,
    };

    try {
      await dispatch(updateProduct(selectedProduct._id, updatedData));
      toast.success("Cập nhật sản phẩm thành công!");
      setOpenEditModal(false);
      dispatch(getAllProductsShop(seller._id));
    } catch (err) {
      toast.error(err.message || "Cập nhật sản phẩm thất bại!");
    }
  };

  const handleToggleStatus = async (id, status) => {
    try {
      const res = await axios.put(
        `${server}/product/update-product-status/${id}`,
        { status },
        { withCredentials: true }
      );
      toast.success(res.data.message);
      dispatch(getAllProductsShop(seller._id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Cập nhật thất bại!");
    }
  };

  const columns = [
    { field: "id", headerName: "Mã sản phẩm", minWidth: 130, flex: 0.7 },
    {
      field: "name",
      headerName: "Tên sản phẩm",
      minWidth: 180,
      flex: 1.4,
    },
    {
      field: "price",
      headerName: "Giá bán",
      minWidth: 100,
      flex: 0.6,
    },
    {
      field: "Stock",
      headerName: "Tồn kho",
      type: "number",
      minWidth: 80,
      flex: 0.5,
    },
    {
      field: "status",
      headerName: "Trạng thái",
      minWidth: 120,
      flex: 0.8,
      renderCell: (params) => {
        const status = params.row.status || "Active";
        const stock = params.row.Stock;
        if (status === "Disabled") {
          return <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded font-bold">VÔ HIỆU HÓA</span>;
        }
        if (status === "Hidden" || stock === 0) {
          return <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded font-bold">ĐÃ ẨN (HẾT HÀNG)</span>;
        }
        return <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded font-bold">HOẠT ĐỘNG</span>;
      },
    },
    {
      field: "Preview",
      flex: 0.5,
      minWidth: 70,
      headerName: "Xem",
      sortable: false,
      renderCell: (params) => {
        return (
          <Link to={`/product/${params.id}`}>
            <Button>
              <AiOutlineEye size={18} className="text-gray-700 hover:text-[#ee4d2d]" />
            </Button>
          </Link>
        );
      },
    },
    {
      field: "Edit",
      flex: 0.5,
      minWidth: 70,
      headerName: "Sửa",
      sortable: false,
      renderCell: (params) => {
        return (
          <Button onClick={() => handleEdit(params.row.rawItem)}>
            <AiOutlineEdit size={18} className="text-blue-600 hover:text-blue-800" />
          </Button>
        );
      },
    },
    {
      field: "Actions",
      flex: 1.2,
      minWidth: 160,
      headerName: "Thao tác",
      sortable: false,
      renderCell: (params) => {
        const item = params.row.rawItem;
        const currentStatus = item.status || "Active";
        const isOutOfStock = item.stock === 0;

        return (
          <div className="flex items-center gap-1.5 py-1">
            {/* Ẩn / Hiện button (for stock = 0 or manually hiding) */}
            {currentStatus !== "Hidden" ? (
              <button
                onClick={() => handleToggleStatus(item._id, "Hidden")}
                title={isOutOfStock ? "Sản phẩm hết hàng - Bấm để Ẩn" : "Ẩn sản phẩm khỏi cửa hàng"}
                className="px-2 py-1 bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100 text-[11px] font-semibold rounded"
              >
                Ẩn
              </button>
            ) : (
              <button
                onClick={() => handleToggleStatus(item._id, "Active")}
                title="Hiện lại sản phẩm"
                className="px-2 py-1 bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100 text-[11px] font-semibold rounded"
              >
                Hiện
              </button>
            )}

            {/* Vô hiệu hóa / Bật lại (for no longer selling item) */}
            {currentStatus !== "Disabled" ? (
              <button
                onClick={() => handleToggleStatus(item._id, "Disabled")}
                title="Vô hiệu hóa sản phẩm (Ngưng bán)"
                className="px-2 py-1 bg-red-50 border border-red-300 text-red-700 hover:bg-red-100 text-[11px] font-semibold rounded"
              >
                Vô hiệu hóa
              </button>
            ) : (
              <button
                onClick={() => handleToggleStatus(item._id, "Active")}
                title="Kích hoạt bán lại"
                className="px-2 py-1 bg-blue-50 border border-blue-300 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold rounded"
              >
                Mở lại
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const row = [];

  products &&
    products.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        price: (item.discountPrice ? Number(item.discountPrice).toLocaleString("vi-VN") : 0) + " ₫",
        Stock: item.stock,
        sold: item.sold_out,
        status: item.status || "Active",
        rawItem: item,
      });
    });

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className="w-full mx-8 pt-1 mt-10 bg-white">
          <div className="flex justify-between items-center mb-4 px-2">
            <h2 className="text-xl font-bold text-gray-800">Danh sách tất cả sản phẩm</h2>
          </div>
          <DataGrid
            rows={row}
            columns={columns}
            pageSize={10}
            disableSelectionOnClick
            autoHeight
          />
        </div>
      )}

      {/* Edit Product Modal */}
      {openEditModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg p-6 shadow-2xl relative">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200 mb-6">
              <h3 className="text-xl font-bold text-gray-800">Chỉnh sửa thông tin sản phẩm</h3>
              <RxCross1
                size={22}
                className="cursor-pointer text-gray-500 hover:text-red-500 transition-colors"
                onClick={() => setOpenEditModal(false)}
              />
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                  placeholder="Nhập tên sản phẩm..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Danh mục <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    required
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.map((i) => (
                      <option value={i.title} key={i.title}>
                        {i.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Thẻ (Tags)</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    placeholder="Ví dụ: shoes, fashion, sports"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Giá gốc (₫)</label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    placeholder="Giá chưa giảm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Giá bán (₫) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    placeholder="Giá sau giảm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Số lượng tồn kho <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    placeholder="Số lượng sản phẩm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Thương hiệu</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    placeholder="Nhãn hiệu"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Bảo hành</label>
                  <input
                    type="text"
                    value={warranty}
                    onChange={(e) => setWarranty(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    placeholder="VD: 12 tháng"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Xuất xứ</label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                    placeholder="VD: Việt Nam"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Điểm nổi bật</label>
                <input
                  type="text"
                  value={highlights}
                  onChange={(e) => setHighlights(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                  placeholder="Tính năng nổi bật..."
                />
              </div>

              {/* Quản lý Phân loại & Thuộc tính sản phẩm (Size, Màu sắc, Inch, Model...) */}
              <ProductAttributesManager
                category={category}
                attributes={attributes}
                setAttributes={setAttributes}
              />

              {/* Quản lý ảnh sản phẩm */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
                <label className="block font-bold text-sm text-gray-800">
                  Hình ảnh sản phẩm <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <label className="flex-1 w-full flex items-center justify-center gap-2 py-2 px-4 bg-white border border-dashed border-[#ee4d2d] rounded-lg cursor-pointer text-[#ee4d2d] hover:bg-orange-50 transition-colors font-medium text-sm">
                    <AiOutlineCamera size={20} />
                    <span>Tải ảnh mới từ thiết bị</span>
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </label>

                  <div className="flex-1 w-full flex items-center gap-2">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Hoặc dán Link ảnh (https://...)"
                      className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-shopee-orange"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3 py-1.5 bg-gray-800 text-white rounded-lg text-xs font-semibold hover:bg-black cursor-pointer shrink-0"
                    >
                      Thêm Link
                    </button>
                  </div>
                </div>

                {/* Preview images grid */}
                {images && images.length > 0 && (
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs font-semibold text-gray-600 mb-2">
                      Danh sách ảnh ({images.length} ảnh):
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                      {images.map((img, index) => {
                        const src =
                          typeof img === "string" && (img.startsWith("http") || img.startsWith("data:"))
                            ? img
                            : `${backend_url}${img}`;
                        return (
                          <div
                            key={index}
                            className="relative group rounded-lg overflow-hidden border border-gray-200 bg-white h-24 flex items-center justify-center p-1"
                          >
                            <img
                              src={src}
                              alt={`Product ${index}`}
                              className="h-full w-full object-cover rounded"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-80 hover:opacity-100 transition-opacity shadow"
                              title="Xóa ảnh"
                            >
                              <RxCross1 size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Mô tả sản phẩm <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-shopee-orange"
                  placeholder="Mô tả chi tiết sản phẩm..."
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setOpenEditModal(false)}
                  className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors font-medium text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-[#ee4d2d] text-white hover:bg-[#d73211] transition-colors font-medium text-sm shadow"
                >
                  Cập nhật sản phẩm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AllProducts;


