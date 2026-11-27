import axios from "axios";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { getAllProductsShop } from "../../redux/actions/product";
import { backend_url, server, setAuthToken } from "../../server";
import Loader from "../Layout/Loader";
import { AiFillStar, AiOutlineMessage, AiOutlinePlus, AiOutlineShop, AiOutlineSetting, AiOutlineDashboard } from "../../Assests/phosphorIcons";
import { toast } from "react-toastify";

const ShopInfo = ({ isOwner }) => {
    const [data, setData] = useState({});
    const { products } = useSelector((state) => state.products);
    const [isLoading, setIsLoading] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);

    const { id } = useParams();
    const dispatch = useDispatch();

    useEffect(() => {
        if (id) {
            dispatch(getAllProductsShop(id));
            setIsLoading(true);
            axios.get(`${server}/shop/get-shop-info/${id}`).then((res) => {
                setData(res.data.shop);
                setIsLoading(false);
            }).catch((error) => {
                console.log(error);
                setIsLoading(false);
            });
        }
    }, [dispatch, id]);

    const logoutHandler = async () => {
        try {
            await axios.get(`${server}/shop/logout`, {
                withCredentials: true,
            });
            setAuthToken(null);
            toast.success("Đăng xuất Shop thành công!");
            window.location.reload();
        } catch (err) {
            toast.error("Đăng xuất thất bại!");
        }
    };

    const totalReviewsLength =
        products &&
        products.reduce((acc, product) => acc + (product.reviews ? product.reviews.length : 0), 0);

    const totalRatings = products && products.reduce((acc, product) => acc + (product.reviews ? product.reviews.reduce((sum, review) => sum + review.rating, 0) : 0), 0);

    const averageRating = totalReviewsLength > 0 ? (totalRatings / totalReviewsLength) : 5.0;

    const getAvatar = (img) => {
        if (!img) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
        if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) return img;
        return `${backend_url}${img}`;
    };

    return (
        <>
            {isLoading ? (
                <Loader />
            ) : (
                <div className="w-full bg-white rounded-lg shadow-sm overflow-hidden mb-4 border border-gray-200">
                    {/* Header Banner Background */}
                    <div className="h-32 800px:h-40 bg-gradient-to-r from-[#ee4d2d] via-[#ff7337] to-[#feab49] relative">
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
                    </div>

                    {/* Shop Details Info Container */}
                    <div className="p-4 800px:p-6 -mt-16 relative flex flex-col 800px:flex-row gap-6 items-start 800px:items-center justify-between">
                        {/* Left Card: Shop Profile Avatar & Name */}
                        <div className="flex flex-col sm:flex-row items-center sm:items-start 800px:items-center gap-4 bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-md border border-gray-100 min-w-[280px] sm:min-w-[340px]">
                            <div className="relative group">
                                <img
                                    src={getAvatar(data.avatar)}
                                    alt={data.name}
                                    className="w-[80px] h-[80px] 800px:w-[90px] 800px:h-[90px] object-cover rounded-full border-4 border-white shadow-md"
                                />
                                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-[#ee4d2d] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs whitespace-nowrap">
                                    Yêu Thích+
                                </span>
                            </div>

                            <div className="flex flex-col items-center sm:items-start">
                                <h2 className="text-lg font-bold text-gray-900 line-clamp-1">{data.name || "Tên Cửa Hàng"}</h2>
                                <p className="text-xs text-gray-500 mb-3">Online 5 phút trước</p>

                                {/* Action buttons */}
                                {isOwner ? (
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <Link to="/dashboard">
                                            <button className="px-3 py-1.5 bg-[#ee4d2d] text-white rounded text-xs font-semibold hover:bg-[#d73211] transition-colors flex items-center gap-1 shadow-xs">
                                                <AiOutlineDashboard size={14} />
                                                <span>Quản lý</span>
                                            </button>
                                        </Link>
                                        <Link to="/settings">
                                            <button className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded text-xs font-semibold hover:bg-gray-100 transition-colors flex items-center gap-1">
                                                <AiOutlineSetting size={14} />
                                                <span>Cài đặt</span>
                                            </button>
                                        </Link>
                                        <button
                                            onClick={logoutHandler}
                                            className="px-3 py-1.5 bg-gray-100 text-red-600 rounded text-xs font-semibold hover:bg-red-50 transition-colors"
                                        >
                                            Thoát
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                setIsFollowing(!isFollowing);
                                                toast.success(isFollowing ? "Đã bỏ theo dõi shop" : "Đã theo dõi shop thành công!");
                                            }}
                                            className={`px-4 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs ${
                                                isFollowing
                                                    ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                                    : "bg-[#ee4d2d] text-white hover:bg-[#d73211]"
                                            }`}
                                        >
                                            <AiOutlinePlus size={14} />
                                            <span>{isFollowing ? "Đang Theo Dõi" : "+ THEO DÕI"}</span>
                                        </button>

                                        <Link to="/dashboard-messages">
                                            <button className="px-4 py-1.5 border border-[#ee4d2d] text-[#ee4d2d] hover:bg-orange-50 rounded text-xs font-bold transition-colors flex items-center gap-1.5">
                                                <AiOutlineMessage size={14} />
                                                <span>CHAT NGAY</span>
                                            </button>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Grid: Shop Statistics */}
                        <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-gray-700 pt-2 800px:pt-14">
                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                <span className="text-gray-500 block">Sản Phẩm:</span>
                                <span className="font-bold text-sm text-[#ee4d2d]">{products ? products.length : 0}</span>
                            </div>

                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                <span className="text-gray-500 block">Đánh Giá:</span>
                                <span className="font-bold text-sm text-gray-900 flex items-center gap-1">
                                    {averageRating.toFixed(1)} <AiFillStar className="text-yellow-400" size={14} />
                                    <span className="text-xs text-gray-500 font-normal">({totalReviewsLength})</span>
                                </span>
                            </div>

                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                <span className="text-gray-500 block">Tỷ Lệ Phản Hồi Chat:</span>
                                <span className="font-bold text-sm text-gray-900">99% <span className="text-[10px] text-gray-500 font-normal">(Trong vài giờ)</span></span>
                            </div>

                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                <span className="text-gray-500 block">Người Theo Dõi:</span>
                                <span className="font-bold text-sm text-gray-900">4.8k</span>
                            </div>

                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                <span className="text-gray-500 block">Tham Gia:</span>
                                <span className="font-bold text-sm text-gray-900">{data?.createdAt ? data.createdAt.slice(0, 10) : "Vừa tham gia"}</span>
                            </div>

                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                <span className="text-gray-500 block">Địa Chỉ:</span>
                                <span className="font-bold text-sm text-gray-900 truncate block">{data.address || "Việt Nam"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Description sub-bar */}
                    {data.description && (
                        <div className="px-6 pb-4 pt-1 text-xs text-gray-600 border-t border-gray-100 mt-2 flex items-center gap-2">
                            <AiOutlineShop size={16} className="text-[#ee4d2d] shrink-0" />
                            <span className="italic line-clamp-2">{data.description}</span>
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default ShopInfo;