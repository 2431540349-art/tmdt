import React, { useEffect, useState } from 'react'
import {
    AiFillHeart,
    AiOutlineHeart,
    AiOutlineMessage,
    AiOutlineShop,
    AiOutlineShoppingCart,
} from "../../../Assests/phosphorIcons";
import { RxCross1 } from "../../../Assests/phosphorIcons";
import { Link, useNavigate } from "react-router-dom";
import { backend_url, getErrorMessage, server } from "../../../server";
import styles from "../../../styles/styles";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify"
import { addTocart } from "../../../redux/actions/cart"
import { addToWishlist, removeFromWishlist } from '../../../redux/actions/wishlist';
import axios from "axios";
import VariantSelectionModal from "../../Products/VariantSelectionModal";
import { getSelectedAttributesKey } from "../../../utils/productAttributes";


const ProductDetailsCard = ({ setOpen, data }) => {
    const { cart } = useSelector((state) => state.cart);
    const { wishlist } = useSelector((state) => state.wishlist);
    const { user, isAuthenticated } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [count, setCount] = useState(1)
    const [click, setClick] = useState(false)
    const [select, setSelect] = useState(false)
    const [variantModalOpen, setVariantModalOpen] = useState(false)

    const getAvatarUrl = (avatar) => {
        if (!avatar) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
        if (typeof avatar === "string") {
            if (avatar.startsWith("http://") || avatar.startsWith("https://") || avatar.startsWith("data:")) {
                return avatar;
            }
            return `${backend_url}${avatar}`;
        }
        return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
    };

    const getImageUrl = (img) => {
        if (!img) return "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
        if (typeof img === "string") {
            if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
                return img;
            }
            return `${backend_url}${img}`;
        }
        return "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
    };

    const handleMessageSubmit = async () => {
        if (isAuthenticated) {
            const sellerId = data?.shop?._id || data?.shopId;
            if (!sellerId) {
                toast.error("Không tìm thấy thông tin người bán!");
                return;
            }
            if (user?._id === sellerId) {
                toast.error("Bạn không thể nhắn tin cho chính mình!");
                return;
            }
            const groupTitle = `${data._id}_${user._id}`;
            const userId = user._id;
            await axios
                .post(
                    `${server}/conversation/create-new-conversation`,
                    {
                        groupTitle,
                        userId,
                        sellerId,
                    },
                    { withCredentials: true }
                )
                .then((res) => {
                    navigate(`/inbox?${res.data.conversation._id}`);
                })
                .catch((error) => {
                    toast.error(getErrorMessage(error));
                });
        } else {
            toast.error("Vui lòng đăng nhập để nhắn tin với người bán");
        }
    };

    const decrementCount = () => {
        if (count > 1) {
            setCount(count - 1)
        }
    }
    const incrementCount = () => {
        setCount(count + 1)
    }

    // Add to cart
    const addToCartHandler = async (selectedAttributes = {}) => {
        const isItemExists = cart && cart.find((item) =>
            String(item._id) === String(data._id) &&
            getSelectedAttributesKey(item.selectedAttributes) ===
                getSelectedAttributesKey(selectedAttributes)
        );
        if (isItemExists) {
            toast.error("Sản phẩm đã có trong giỏ hàng!");
            return false;
        } else {
            if (data.stock < count) {
                toast.error("Product stock limited!");
                return false;
            } else {
                const cartData = { ...data, qty: count, selectedAttributes };
                if (await dispatch(addTocart(cartData))) {
                    toast.success("Item added to cart Successfully!")
                    return true;
                }
            }
        }
        return false;
    }

    const startAddToCart = () => {
        const hasVariants = (data.attributes || []).some(
            (attribute) => attribute?.name && attribute.values?.length > 0
        );
        if (hasVariants) {
            setVariantModalOpen(true);
        } else {
            addToCartHandler({});
        }
    };


    useEffect(() => {
        if (wishlist && wishlist.find((i) => i._id === data._id)) {
            setClick(true);
        } else {
            setClick(false);
        }
    }, [wishlist]);

    // Remove from wish list 
    const removeFromWishlistHandler = (data) => {
        setClick(!click);
        dispatch(removeFromWishlist(data));
    }

    // add to wish list
    const addToWishlistHandler = (data) => {
        setClick(!click);
        dispatch(addToWishlist(data))
    }


    return (
        <>
            <div className='bg-[#fff]'>
                {
                    data ? (
                        <div className='fixed w-full h-screen top-0 left-0 bg-[#00000030] z-40 flex items-center justify-center'>
                            <div className='w-[90%] 800px:w-[60%] h-[90vh] overflow-y-scroll 800px:h-[75vh] bg-white rounded-md shadow-sm relative p-4'>
                                <RxCross1
                                    size={30}
                                    className="absolute right-3 top-3 z-50"
                                    onClick={() => setOpen(false)}
                                />

                                <div className="block w-full 800px:flex">
                                    <div className='w-full 800px:w-[50%]'>
                                        <div className="w-full h-[260px] 800px:h-[300px] flex items-center justify-center bg-gray-50 rounded-lg p-2 overflow-hidden border border-gray-100">
                                            <img
                                                src={getImageUrl(data.images && data.images[0])}
                                                alt={data.name}
                                                className="max-h-full max-w-full object-contain"
                                                onError={(e) => {
                                                    e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                                                }}
                                            />
                                        </div>

                                        {/* Shop Info Card */}
                                        <div className='p-3 bg-gray-50 rounded-xl border border-gray-200 mt-4'>
                                            <div className="flex items-center justify-between">
                                                <Link
                                                    to={`/shop/preview/${data?.shop?._id || data?.shopId}`}
                                                    className="flex items-center gap-2.5 group flex-1 min-w-0"
                                                    title="Xem trang người bán"
                                                >
                                                    <img
                                                        src={getAvatarUrl(data?.shop?.avatar)}
                                                        alt={data?.shop?.name}
                                                        className='w-[46px] h-[46px] rounded-full object-cover border-2 border-white shadow-xs group-hover:scale-105 transition-transform shrink-0'
                                                        onError={(e) => {
                                                            e.target.src = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
                                                        }}
                                                    />
                                                    <div className="min-w-0">
                                                        <h3 className="font-bold text-sm text-gray-900 group-hover:text-[#ee4d2d] transition-colors truncate">
                                                            {data?.shop?.name || "Cửa Hàng Bán Lẻ"}
                                                        </h3>
                                                        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                                                            <span className="text-green-600 font-semibold flex items-center gap-1">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse"></span>
                                                                Online
                                                            </span>
                                                            <span>•</span>
                                                            <span>⭐ 4.9/5 Đánh giá</span>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </div>

                                            {/* Action buttons: Chat with seller & Visit Shop */}
                                            <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-gray-200">
                                                <button
                                                    onClick={handleMessageSubmit}
                                                    className="py-2 px-3 bg-[#ee4d2d] hover:bg-[#d73211] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                                                >
                                                    <AiOutlineMessage size={16} />
                                                    <span>Chat Người Bán</span>
                                                </button>

                                                <Link
                                                    to={`/shop/preview/${data?.shop?._id || data?.shopId}`}
                                                    className="py-2 px-3 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                                                >
                                                    <AiOutlineShop size={16} />
                                                    <span>Xem Shop</span>
                                                </Link>
                                            </div>
                                        </div>

                                        <h5 className="text-[13px] text-gray-500 mt-3 font-medium">
                                            Đã bán: <span className="text-[#ee4d2d] font-bold">{data?.sold_out || data?.total_sell || 0}</span> sản phẩm
                                        </h5>


                                    </div>
                                    {/* right */}
                                    <div
                                        className='w-full 800px:w-[50%] pt-5 pl-[5px] pr-[5px]'
                                    >
                                        <h1 className={`${styles.productTitle} text-[20px]`} >
                                            {data.name}
                                        </h1>
                                        <p>{data.description}</p>

                                        <div className='flex  pt-3 '>
                                            <h4 className={`${styles.productDiscountPrice}`}>
                                                {data.discountPrice ? Number(data.discountPrice).toLocaleString("vi-VN") : 0} ₫
                                            </h4>
                                            <h3 className={`${styles.price}`}>
                                                {data.originalPrice ? Number(data.originalPrice).toLocaleString("vi-VN") + " ₫" : null}
                                            </h3>
                                        </div>


                                        <div className="flex items-center mt-12 justify-between pr-3">
                                            <div>
                                                <button
                                                    className='bg-gradient-to-r from-teal-400 to-teal-500 text-white font-bold rounded-l px-4 py-2 shadow-lg hover:opacity-75 transition duration-300 ease-in-out'
                                                    onClick={decrementCount}
                                                >
                                                    -
                                                </button>

                                                <span className='bg-gray-200 text-gray-800 font-medium px-4 py-[11px]' >
                                                    {count}
                                                </span>

                                                <button
                                                    className='bg-gradient-to-r from-teal-400 to-teal-500 text-white font-bold rounded-l px-4 py-2 shadow-lg hover:opacity-75 transition duration-300 ease-in-out'
                                                    onClick={incrementCount}
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <div>
                                                {
                                                    click ? (
                                                        <AiFillHeart
                                                            size={30}
                                                            className='cursor-pointer'
                                                            onClick={() => removeFromWishlistHandler(data)}

                                                            color={click ? "red" : "#333"}
                                                            title="Remove from wishlist"
                                                        />
                                                    ) : (
                                                        <AiOutlineHeart
                                                            size={30}
                                                            className="cursor-pointer"
                                                            onClick={() => addToWishlistHandler(data)}

                                                            title="Add to wishlist"
                                                        />
                                                    )
                                                }
                                            </div>
                                        </div>

                                        <div
                                            className={`${styles.button} mt-6 rounded-[4px] h-11 flex items-center`}
                                            onClick={startAddToCart}
                                        >
                                            <span className="text-[#fff] flex items-center">
                                                Add to cart <AiOutlineShoppingCart className="ml-1" />
                                            </span>
                                        </div>

                                    </div>




                                </div>

                            </div>

                        </div>

                    ) : null
                }

            </div>

            <VariantSelectionModal
                open={variantModalOpen}
                product={data}
                actionLabel="Thêm vào giỏ hàng"
                onClose={() => setVariantModalOpen(false)}
                onConfirm={addToCartHandler}
            />

        </>
    )
}

export default ProductDetailsCard