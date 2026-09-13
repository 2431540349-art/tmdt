import React, { useEffect, useState } from "react";
import { AiOutlinePlusCircle } from "../../Assests/phosphorIcons";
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

    // Inline Category Modal State
    const [showCatModal, setShowCatModal] = useState(false);
    const [newCatTitle, setNewCatTitle] = useState("");
    const [newCatSubTitle, setNewCatSubTitle] = useState("");
    const [newCatImg, setNewCatImg] = useState("");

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

    const handleSubmit = (e) => {
        e.preventDefault();

        const newForm = new FormData();

        images.forEach((image) => {
            newForm.append("images", image);
        });
        newForm.append("name", name);
        newForm.append("description", description);
        newForm.append("category", category);
        newForm.append("tags", tags);
        newForm.append("originalPrice", originalPrice);
        newForm.append("discountPrice", discountPrice);
        newForm.append("stock", stock);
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
                <div>
                    <label className="pb-2">
                        Tải ảnh lên <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="file"
                        name=""
                        id="upload"
                        className="hidden"
                        multiple
                        onChange={handleImageChange}
                    />
                    <div className="w-full flex items-center flex-wrap">
                        <label htmlFor="upload">
                            <AiOutlinePlusCircle size={30} className="mt-3" color="#555" />
                        </label>
                        {images &&
                            images.map((i) => (
                                <img
                                    src={URL.createObjectURL(i)}
                                    key={i}
                                    alt=""
                                    className="h-[120px] w-[120px] object-cover m-2"
                                />
                            ))}
                    </div>
                    <br />
                    <div>
                        <input
                            type="submit"
                            value="Tạo sản phẩm"
                            className="mt-2 cursor-pointer appearance-none text-center block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                    </div>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Link ảnh (URL)
                                </label>
                                <input
                                    type="url"
                                    value={newCatImg}
                                    onChange={(e) => setNewCatImg(e.target.value)}
                                    placeholder="https://example.com/image.jpg"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d] text-sm"
                                />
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