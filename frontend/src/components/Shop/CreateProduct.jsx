import React, { useEffect, useState } from "react";
import { AiOutlinePlusCircle, AiOutlineCamera, AiOutlineLink, AiOutlineDelete } from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../../redux/actions/product";
import { getAllCategories, addNewCategory } from "../../utils/categoryHelper";
import { toast } from "react-toastify";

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
    const [originalPrice, setOriginalPrice] = useState();
    const [discountPrice, setDiscountPrice] = useState();
    const [stock, setStock] = useState();

    // Additional Rich Specs
    const [brand, setBrand] = useState("");
    const [warranty, setWarranty] = useState("");
    const [origin, setOrigin] = useState("");
    const [highlights, setHighlights] = useState("");
    const [imageUrlInput, setImageUrlInput] = useState("");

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
            toast.success("Tạo sản phẩm thành công!");
            navigate("/dashboard");
            window.location.reload();
        }
    }, [dispatch, error, success]);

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
        newForm.append("shopId", seller._id);
        dispatch(createProduct(newForm));
    };

    return (
        <div className="w-[90%] 800px:w-[50%] bg-white shadow h-[80vh] rounded-[4px] p-3 overflow-y-scroll relative">
            <h5 className="text-[30px] font-Poppins text-center">Tạo sản phẩm</h5>
            {/* create product form */}
            <form onSubmit={handleSubmit}>
                <br />
                <div>
                    <label className="pb-2">
                        Tên sản phẩm <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={name}
                        className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nhập tên sản phẩm..."
                    />
                </div>
                <br />
                <div>
                    <label className="pb-2">
                        Mô tả <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        cols="30"
                        required
                        rows="8"
                        type="text"
                        name="description"
                        value={description}
                        className="mt-2 appearance-none block w-full pt-2 px-3 border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Nhập mô tả sản phẩm..."
                    ></textarea>
                </div>
                <br />
                <div>
                    <div className="flex items-center justify-between">
                        <label className="pb-2">
                            Danh mục <span className="text-red-500">*</span>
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
                        className="w-full mt-2 border h-[35px] rounded-[5px] px-2 text-sm"
                        value={category}
                        onChange={(e) => {
                            if (e.target.value === "ADD_NEW_CAT") {
                                setShowCatModal(true);
                            } else {
                                setCategory(e.target.value);
                            }
                        }}
                    >
                        <option value="Choose a category">Chọn danh mục</option>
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
                <br />
                <div>
                    <label className="pb-2">Thẻ</label>
                    <input
                        type="text"
                        name="tags"
                        value={tags}
                        className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="Nhập thẻ sản phẩm..."
                    />
                </div>
                <br />
                <div>
                    <label className="pb-2">Giá gốc</label>
                    <input
                        type="number"
                        name="price"
                        value={originalPrice}
                        className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        onChange={(e) => setOriginalPrice(e.target.value)}
                        placeholder="Nhập giá gốc..."
                    />
                </div>
                <br />
                <div>
                    <label className="pb-2">
                        Giá khuyến mãi <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        name="price"
                        value={discountPrice}
                        className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        onChange={(e) => setDiscountPrice(e.target.value)}
                        placeholder="Nhập giá sau khuyến mãi..."
                    />
                </div>
                <br />
                <div>
                    <label className="pb-2">
                        Số lượng tồn kho <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        name="price"
                        value={stock}
                        className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        onChange={(e) => setStock(e.target.value)}
                        placeholder="Nhập số lượng tồn kho..."
                    />
                </div>
                <br />
                {/* Rich Specs Fields */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
                    <h4 className="font-bold text-sm text-gray-800 border-b pb-2">Thông Số Kỹ Thuật & Đặc Điểm Nổi Bật</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Thương hiệu</label>
                            <input
                                type="text"
                                value={brand}
                                onChange={(e) => setBrand(e.target.value)}
                                placeholder="VD: Samsung, Apple, Sony..."
                                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-[#ee4d2d]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Thời gian bảo hành</label>
                            <input
                                type="text"
                                value={warranty}
                                onChange={(e) => setWarranty(e.target.value)}
                                placeholder="VD: 12 tháng chính hãng"
                                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-[#ee4d2d]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Xuất xứ / Nơi sản xuất</label>
                            <input
                                type="text"
                                value={origin}
                                onChange={(e) => setOrigin(e.target.value)}
                                placeholder="VD: Việt Nam, Hàn Quốc..."
                                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-[#ee4d2d]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Đặc điểm nổi bật (Mỗi đặc điểm trên 1 dòng)
                        </label>
                        <textarea
                            rows="3"
                            value={highlights}
                            onChange={(e) => setHighlights(e.target.value)}
                            placeholder="VD:&#10;- Màn hình siêu nét 4K HDR&#10;- Tần số quét 120Hz mượt mà&#10;- Âm thanh vòm Dolby Atmos đỉnh cao"
                            className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-[#ee4d2d]"
                        ></textarea>
                    </div>
                </div>

                <br />
                {/* Multi-Image Upload & Preview Section */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
                    <label className="block font-bold text-sm text-gray-800">
                        Hình Ảnh Sản Phẩm (Nhiều ảnh) <span className="text-red-500">*</span>
                    </label>

                    {/* Image Options: Upload file or URL */}
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                        <label className="flex-1 w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-dashed border-[#ee4d2d] rounded-lg cursor-pointer text-[#ee4d2d] hover:bg-orange-50 transition-colors font-medium text-sm">
                            <AiOutlineCamera size={20} />
                            <span>Chọn ảnh từ thiết bị</span>
                            <input
                                type="file"
                                id="upload"
                                className="hidden"
                                multiple
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                        </label>

                        <div className="flex-1 w-full flex items-center gap-2">
                            <input
                                type="url"
                                value={imageUrlInput}
                                onChange={(e) => setImageUrlInput(e.target.value)}
                                placeholder="Hoặc dán Link ảnh (https://...)"
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#ee4d2d]"
                            />
                            <button
                                type="button"
                                onClick={handleAddImageUrl}
                                className="px-3 py-2 bg-gray-800 text-white rounded-lg text-xs font-semibold hover:bg-black cursor-pointer shrink-0"
                            >
                                Thêm Link
                            </button>
                        </div>
                    </div>

                    {/* Images Preview Grid */}
                    {images && images.length > 0 && (
                        <div className="pt-3 border-t border-gray-200">
                            <p className="text-xs font-semibold text-gray-600 mb-2">
                                Danh sách ảnh xem trước ({images.length} ảnh):
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {images.map((img, index) => {
                                    const src =
                                        typeof img === "string"
                                            ? img
                                            : URL.createObjectURL(img);
                                    return (
                                        <div
                                            key={index}
                                            className="relative group rounded-lg overflow-hidden border border-gray-200 bg-white h-28 flex items-center justify-center p-1"
                                        >
                                            <img
                                                src={src}
                                                alt={`Preview ${index}`}
                                                className="max-h-full max-w-full object-contain"
                                                onError={(e) => {
                                                    e.target.src =
                                                        "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-90 hover:opacity-100 transition-opacity shadow cursor-pointer"
                                                title="Xóa ảnh này"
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

                <br />
                <div>
                    <input
                        type="submit"
                        value="Tạo & Xuất Bản Sản Phẩm"
                        className="mt-2 cursor-pointer appearance-none text-center block w-full px-4 py-3 bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold rounded-lg shadow-md transition-all text-sm"
                    />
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Mô tả ngắn
                                </label>
                                <input
                                    type="text"
                                    value={newCatSubTitle}
                                    onChange={(e) => setNewCatSubTitle(e.target.value)}
                                    placeholder="VD: Tai nghe, ốp lưng, sạc dự phòng..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ảnh minh họa danh mục</label>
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
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleCatFileChange}
                                            className="hidden"
                                        />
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

                                {newCatImg && (
                                    <div className="mt-2 p-2 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <img
                                                src={newCatImg}
                                                alt="Preview"
                                                className="w-10 h-10 object-cover rounded border"
                                                onError={(e) => {
                                                    e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                                                }}
                                            />
                                            <span className="text-xs text-gray-600 font-medium">Đã chọn ảnh</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setNewCatImg("")}
                                            className="text-xs text-red-500 hover:text-red-700 cursor-pointer"
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCatModal(false)}
                                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg font-medium cursor-pointer"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm bg-[#ee4d2d] text-white font-medium rounded-lg shadow-sm hover:bg-[#d73211] cursor-pointer"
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