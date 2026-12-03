import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import styles from "../../../styles/styles";
import {
    AiFillHeart,
    AiOutlineEye,
    AiOutlineHeart,
    AiOutlineShoppingCart,
    AiOutlineThunderbolt,
} from "../../../Assests/phosphorIcons";
import { backend_url } from "../../../server";
import ProductDetailsCard from "../ProductDetailsCard/ProductDetailsCard.jsx";
import VariantSelectionModal from "../../Products/VariantSelectionModal";
import { useDispatch, useSelector } from 'react-redux';
import { addToWishlist, removeFromWishlist } from '../../../redux/actions/wishlist';
import { addTocart } from '../../../redux/actions/cart';
import { toast } from 'react-toastify';
import Ratings from "../../Products/Ratings";
import {
    findActiveEventForProduct,
    getDiscountPercent,
    mergeEventWithProduct,
} from "../../../utils/eventProduct";
import { getSelectedAttributesKey } from "../../../utils/productAttributes";

const ProductCard = ({ data, isEvent, isFlashSale, showProgress, showBuyNow }) => {
    const { wishlist } = useSelector((state) => state.wishlist);
    const { cart } = useSelector((state) => state.cart);
    const { allEvents = [], events: shopEvents = [] } = useSelector(
        (state) => state.events || {}
    );
    const [click, setClick] = useState(false);
    const [open, setOpen] = useState(false);
    const [variantModalOpen, setVariantModalOpen] = useState(false);
    const [purchaseMode, setPurchaseMode] = useState("cart");
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const eventOffers = [...shopEvents, ...allEvents];
    const activeEvent = !isEvent && data?._id
        ? findActiveEventForProduct(eventOffers, data._id)
        : null;
    const cardData = activeEvent
        ? mergeEventWithProduct(activeEvent, data)
        : data;
    const isEventItem = Boolean(isEvent || activeEvent || data?.type === "event");

    const getImageUrl = (img) => {
        if (!img) return "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
        if (
            img.startsWith("http://") ||
            img.startsWith("https://") ||
            img.startsWith("data:")
        ) {
            return img;
        }
        return `${backend_url}${img}`;
    };

    useEffect(() => {
        if (wishlist && wishlist.find((i) => i._id === cardData._id)) {
            setClick(true);
        } else {
            setClick(false);
        }
    }, [wishlist, cardData._id]);

    const removeFromWishlistHandler = (data) => {
        setClick(!click);
        dispatch(removeFromWishlist(data));
    };

    const addToWishlistHandler = (data) => {
        setClick(!click);
        dispatch(addToWishlist(data));
    };

    const saveToCart = async (selectedAttributes = {}, mode = purchaseMode) => {
        const isItemExists = cart && cart.find((item) =>
            String(item._id) === String(cardData._id) &&
            getSelectedAttributesKey(item.selectedAttributes) ===
                getSelectedAttributesKey(selectedAttributes)
        );

        if (isItemExists) {
            toast.error("Sản phẩm đã có trong giỏ hàng!");
            return false;
        } else {
            if (cardData.stock < 1) {
                toast.error("Sản phẩm hiện đã hết hàng!");
                return false;
            } else {
                const cartData = { ...cardData, qty: 1, selectedAttributes };
                if (await dispatch(addTocart(cartData))) {
                    if (mode === "buy") {
                        toast.success("Chuyển đến trang thanh toán...");
                        navigate("/checkout");
                    } else {
                        toast.success("Thêm vào giỏ hàng thành công!");
                    }
                    return true;
                }
            }
        }
        return false;
    };

    const hasVariants = (cardData.attributes || []).some(
        (attribute) => attribute?.name && attribute.values?.length > 0
    );

    const startPurchase = (mode) => {
        if (cardData.stock < 1) {
            toast.error("Sản phẩm hiện đã hết hàng!");
            return;
        }
        setPurchaseMode(mode);
        if (hasVariants) {
            setVariantModalOpen(true);
        } else {
            saveToCart({}, mode);
        }
    };

    const addToCartHandler = () => {
        startPurchase("cart");
    };

    const handleBuyNow = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        startPurchase("buy");
    };

    const price = cardData.discountPrice || cardData.originalPrice;
    const discountPercent = getDiscountPercent(cardData) || null;

    const soldCount = cardData.sold_out || 12;
    const totalStock = (cardData.stock || 20) + soldCount;
    const progressPercent = Math.min(Math.round((soldCount / totalStock) * 100), 95);

    return (
        <>
            <div className='w-full bg-white border border-gray-100 hover:border-[#ee4d2d] hover:shadow-lg transition-all duration-300 rounded-lg relative cursor-pointer group flex flex-col overflow-hidden h-full'>
                {/* Discount Ribbon Badge */}
                {discountPercent && (
                    <div className="absolute top-0 right-0 bg-[#ffe100] text-[#ee4d2d] text-[11px] font-medium px-2 py-0.5 z-10 rounded-bl-lg shadow-xs flex flex-col items-center leading-none">
                        <span>{discountPercent}%</span>
                        <span className="text-[9px] text-gray-800 uppercase font-medium">GIẢM</span>
                    </div>
                )}

                {/* Left Tag: Trả góp 0% */}
                <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
                    <span className="bg-[#ee4d2d] text-white text-[9px] font-medium px-1.5 py-0.5 rounded shadow-xs">
                        Trả góp 0%
                    </span>
                </div>

                {/* Icons on hover */}
                <div className='absolute right-2 top-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20'>
                    {click ? (
                        <div className="w-8 h-8 bg-white/95 rounded-full flex items-center justify-center shadow-md">
                            <AiFillHeart size={18} className="cursor-pointer" onClick={() => removeFromWishlistHandler(cardData)} color="red" title='Bỏ yêu thích' />
                        </div>
                    ) : (
                        <div className="w-8 h-8 bg-white/95 rounded-full flex items-center justify-center shadow-md">
                            <AiOutlineHeart size={18} className="cursor-pointer" onClick={() => addToWishlistHandler(cardData)} color="#333" title='Thêm yêu thích' />
                        </div>
                    )}
                    <div className="w-8 h-8 bg-white/95 rounded-full flex items-center justify-center shadow-md">
                        <AiOutlineEye size={18} className="cursor-pointer" onClick={() => setOpen(!open)} color="#333" title='Xem nhanh' />
                    </div>
                    <div className="w-8 h-8 bg-white/95 rounded-full flex items-center justify-center shadow-md">
                        <AiOutlineShoppingCart size={18} className="cursor-pointer" onClick={addToCartHandler} color="#ee4d2d" title='Thêm giỏ hàng' />
                    </div>
                </div>

                <Link to={`${isEventItem ? `/product/${cardData._id}?isEvent=true` : `/product/${cardData._id}`}`} className="w-full relative pt-[90%] bg-gray-50 flex items-center justify-center overflow-hidden">
                    <img
                        src={getImageUrl(cardData.images && cardData.images[0])}
                        alt={cardData.name}
                        className='absolute top-0 left-0 w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-105'
                        onError={(e) => {
                            e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                        }}
                    />
                </Link>

                <div className='p-3 flex flex-col flex-1 justify-between bg-white'>
                    <div>
                        <Link to={`${isEventItem ? `/product/${cardData._id}?isEvent=true` : `/product/${cardData._id}`}`}>
                            <h4 className='text-xs font-semibold text-gray-800 line-clamp-2 h-[36px] leading-4 hover:text-[#ee4d2d] transition-colors mb-1'>
                                {cardData.name}
                            </h4>
                        </Link>

                        {/* Extra Badge Tags */}
                        <div className="flex items-center gap-1 my-1 flex-wrap">
                            <span className="text-[9px] bg-orange-50 text-[#ee4d2d] border border-orange-200 px-1 rounded font-medium">
                                {cardData.category || "Chính hãng"}
                            </span>
                            {cardData.brand && (
                                <span className="text-[9px] bg-gray-100 text-gray-600 px-1 rounded">
                                    {cardData.brand}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="mt-2">
                        {/* Rating & Sold count */}
                        <div className='flex items-center justify-between text-[11px] text-gray-500 mb-1'>
                            <Ratings rating={cardData?.ratings || 5} />
                            <span className="font-medium">Đã bán {soldCount}</span>
                        </div>

                        {/* Price Row */}
                        <div className='flex items-baseline justify-between'>
                            <div className='flex items-baseline gap-1 flex-wrap'>
                                <h5 className='text-sm sm:text-base text-[#ee4d2d] font-medium'>
                                    {price ? Number(price).toLocaleString("vi-VN") : 0} ₫
                                </h5>
                                {cardData.originalPrice && cardData.originalPrice > price ? (
                                    <h4 className='text-[11px] text-gray-400 line-through font-normal'>
                                        {Number(cardData.originalPrice).toLocaleString("vi-VN")} ₫
                                    </h4>
                                ) : null}
                            </div>
                        </div>

                        {/* Flash Sale Progress Bar if requested */}
                        {(isFlashSale || showProgress) && (
                            <div className="mt-2 relative w-full h-3.5 bg-red-100 rounded-full overflow-hidden flex items-center justify-center">
                                <div
                                    className="absolute left-0 top-0 h-full bg-gradient-to-r from-orange-500 to-[#ee4d2d] rounded-full transition-all duration-500"
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                                <span className="relative z-10 text-[9px] font-medium text-white uppercase tracking-tight flex items-center gap-0.5">
                                    <AiOutlineThunderbolt size={10} /> ĐÃ BÁN {soldCount}
                                </span>
                            </div>
                        )}

                        {/* Buy Now Button */}
                        {showBuyNow && (
                            <button
                                onClick={handleBuyNow}
                                className="mt-2.5 w-full bg-[#ee4d2d] hover:bg-[#d73211] active:scale-95 text-white font-bold text-xs py-1.5 px-3 rounded shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <span>Mua Ngay</span>
                            </button>
                        )}
                    </div>
                </div>

                {open ? <ProductDetailsCard setOpen={setOpen} data={cardData} /> : null}
                <VariantSelectionModal
                    open={variantModalOpen}
                    product={cardData}
                    actionLabel={purchaseMode === "buy" ? "Mua ngay" : "Thêm vào giỏ hàng"}
                    onClose={() => setVariantModalOpen(false)}
                    onConfirm={saveToCart}
                />
            </div>
        </>
    );
};

export default ProductCard;