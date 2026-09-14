import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import ProductCard from "../Route/ProductCard/ProductCard";
import { backend_url } from "../../server";
import Ratings from "../Products/Ratings";
import { getAllEventsShop } from "../../redux/actions/event";
import { AiOutlineGift, AiOutlineStar, AiOutlineDashboard, AiOutlineAppstore } from "../../Assests/phosphorIcons";

const ShopProfileData = ({ isOwner }) => {
    const { products } = useSelector((state) => state.products);
    const { events } = useSelector((state) => state.events);
    const { seller } = useSelector((state) => state.seller);
    const { id } = useParams();
    const dispatch = useDispatch();

    const [active, setActive] = useState(1);
    const [sortOption, setSortOption] = useState("latest");
    const [selectedCategory, setSelectedCategory] = useState("all");

    const shopId = id || (seller && seller._id);

    useEffect(() => {
        if (shopId) {
            dispatch(getAllEventsShop(shopId));
        }
    }, [dispatch, shopId]);

    const allReviews =
        products && products.map((product) => product.reviews || []).flat();

    // Extract unique categories of products sold by this shop
    const shopCategoryList = Array.from(
        new Set((products || []).map((p) => p.category).filter(Boolean))
    );

    // Sorting & Filtering products
    const getSortedProducts = () => {
        if (!products) return [];
        let list = [...products];

        if (selectedCategory !== "all") {
            list = list.filter((p) => p.category === selectedCategory);
        }

        if (sortOption === "price-low") {
            return list.sort((a, b) => (a.discountPrice || a.originalPrice) - (b.discountPrice || b.originalPrice));
        } else if (sortOption === "price-high") {
            return list.sort((a, b) => (b.discountPrice || b.originalPrice) - (a.discountPrice || a.originalPrice));
        } else if (sortOption === "best-selling") {
            return list.sort((a, b) => (b.sold_out || 0) - (a.sold_out || 0));
        }
        return list;
    };

    const sortedProducts = getSortedProducts();

    return (
        <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Shopee Style Tab Header */}
            <div className="flex w-full items-center justify-between border-b border-gray-200 px-4 800px:px-6 bg-white sticky top-0 z-20">
                <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
                    <button
                        onClick={() => setActive(1)}
                        className={`py-4 font-semibold text-sm 800px:text-base border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                            active === 1
                                ? "border-[#ee4d2d] text-[#ee4d2d]"
                                : "border-transparent text-gray-600 hover:text-[#ee4d2d]"
                        }`}
                    >
                        <AiOutlineAppstore size={18} />
                        <span>TẤT CẢ SẢN PHẨM ({products ? products.length : 0})</span>
                    </button>

                    <button
                        onClick={() => setActive(2)}
                        className={`py-4 font-semibold text-sm 800px:text-base border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                            active === 2
                                ? "border-[#ee4d2d] text-[#ee4d2d]"
                                : "border-transparent text-gray-600 hover:text-[#ee4d2d]"
                        }`}
                    >
                        <AiOutlineGift size={18} />
                        <span>SỰ KIỆN & ƯU ĐÃI ({events ? events.length : 0})</span>
                    </button>

                    <button
                        onClick={() => setActive(3)}
                        className={`py-4 font-semibold text-sm 800px:text-base border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                            active === 3
                                ? "border-[#ee4d2d] text-[#ee4d2d]"
                                : "border-transparent text-gray-600 hover:text-[#ee4d2d]"
                        }`}
                    >
                        <AiOutlineStar size={18} />
                        <span>ĐÁNH GIÁ SHOP ({allReviews ? allReviews.length : 0})</span>
                    </button>
                </div>

                {isOwner && (
                    <div className="hidden sm:block my-2">
                        <Link to="/dashboard">
                            <button className="px-3 py-1.5 bg-[#ee4d2d] text-white rounded text-xs font-semibold hover:bg-[#d73211] transition-colors flex items-center gap-1.5 shadow-xs">
                                <AiOutlineDashboard size={14} />
                                <span>Kênh Người Bán</span>
                            </button>
                        </Link>
                    </div>
                )}
            </div>

            <div className="p-4 800px:p-6 bg-gray-50 min-h-[400px]">
                {/* Tab 1: All Products Grid with Category Filter Bar */}
                {active === 1 && (
                    <div>
                        {/* Shop Categories Filter Bar */}
                        {shopCategoryList.length > 0 && (
                            <div className="bg-white p-3.5 rounded-lg mb-4 border border-gray-200 shadow-2xs">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Danh mục sản phẩm Shop đang bán:
                                    </span>
                                    {selectedCategory !== "all" && (
                                        <button
                                            onClick={() => setSelectedCategory("all")}
                                            className="text-xs text-[#ee4d2d] hover:underline cursor-pointer"
                                        >
                                            Xóa lọc danh mục
                                        </button>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar flex-wrap">
                                    <button
                                        onClick={() => setSelectedCategory("all")}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap border cursor-pointer ${
                                            selectedCategory === "all"
                                                ? "bg-[#ee4d2d] text-white border-[#ee4d2d] shadow-2xs"
                                                : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                                        }`}
                                    >
                                        Tất cả ({products ? products.length : 0})
                                    </button>
                                    {shopCategoryList.map((catName, idx) => {
                                        const count = (products || []).filter((p) => p.category === catName).length;
                                        const isSelected = selectedCategory === catName;
                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedCategory(catName)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap border cursor-pointer ${
                                                    isSelected
                                                        ? "bg-[#ee4d2d] text-white border-[#ee4d2d] shadow-2xs font-semibold"
                                                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:text-[#ee4d2d]"
                                                }`}
                                            >
                                                {catName} ({count})
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Shopee Filter Bar */}
                        <div className="bg-gray-100 p-3 rounded-lg mb-6 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-gray-600">Sắp xếp theo:</span>
                                <button
                                    onClick={() => setSortOption("latest")}
                                    className={`px-3 py-1.5 rounded transition-colors ${
                                        sortOption === "latest"
                                            ? "bg-[#ee4d2d] text-white font-bold"
                                            : "bg-white text-gray-700 hover:bg-gray-200"
                                    }`}
                                >
                                    Mới nhất
                                </button>
                                <button
                                    onClick={() => setSortOption("best-selling")}
                                    className={`px-3 py-1.5 rounded transition-colors ${
                                        sortOption === "best-selling"
                                            ? "bg-[#ee4d2d] text-white font-bold"
                                            : "bg-white text-gray-700 hover:bg-gray-200"
                                    }`}
                                >
                                    Bán chạy
                                </button>
                            </div>

                            <div className="flex items-center gap-2">
                                <select
                                    value={sortOption}
                                    onChange={(e) => setSortOption(e.target.value)}
                                    className="px-3 py-1.5 bg-white border border-gray-300 rounded focus:outline-none focus:border-[#ee4d2d]"
                                >
                                    <option value="latest">Giá: Mặc định</option>
                                    <option value="price-low">Giá: Thấp đến Cao</option>
                                    <option value="price-high">Giá: Cao đến Thấp</option>
                                </select>
                            </div>
                        </div>

                        {/* Product Grid */}
                        {sortedProducts && sortedProducts.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                                {sortedProducts.map((i, index) => (
                                    <ProductCard data={i} key={index} isShop={true} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                                <p className="text-gray-500 font-medium text-base">Cửa hàng chưa có sản phẩm nào!</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 2: Events */}
                {active === 2 && (
                    <div>
                        {events && events.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                                {events.map((i, index) => (
                                    <ProductCard data={i} key={index} isShop={true} isEvent={true} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                                <p className="text-gray-500 font-medium text-base">Cửa hàng này hiện chưa có chương trình khuyến mãi nào!</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 3: Shop Reviews */}
                {active === 3 && (
                    <div className="bg-white p-4 800px:p-6 rounded-lg border border-gray-200">
                        {allReviews && allReviews.length > 0 ? (
                            <div className="space-y-4 divide-y divide-gray-100">
                                {allReviews.map((item, index) => (
                                    <div key={index} className="pt-4 first:pt-0 flex gap-3 items-start">
                                        <img
                                            src={
                                                item.user?.avatar
                                                    ? item.user.avatar.startsWith("http")
                                                        ? item.user.avatar
                                                        : `${backend_url}${item.user.avatar}`
                                                    : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                                            }
                                            className="w-10 h-10 rounded-full object-cover border border-gray-200 shrink-0"
                                            alt={item.user?.name}
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-semibold text-sm text-gray-900">{item.user?.name || "Khách hàng"}</h4>
                                                <span className="text-xs text-gray-400">
                                                    {item.createdAt ? item.createdAt.substring(0, 10) : ""}
                                                </span>
                                            </div>
                                            <div className="my-1">
                                                <Ratings rating={item.rating} />
                                            </div>
                                            <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-lg border border-gray-100 mt-1">
                                                {item?.comment || "Đánh giá tốt về sản phẩm!"}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16">
                                <p className="text-gray-500 font-medium text-base">Cửa hàng này chưa có nhận xét đánh giá nào!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ShopProfileData;