import React, { useEffect, useState } from 'react'
import { Link } from "react-router-dom";
import styles from "../../../styles/styles";
import {
    AiFillHeart,
    AiFillStar,
    AiOutlineEye,
    AiOutlineHeart,
    AiOutlineShoppingCart,
    AiOutlineStar,
} from "../../../Assests/phosphorIcons";
import { backend_url } from "../../../server";
import ProductDetailsCard from "../ProductDetailsCard/ProductDetailsCard.jsx";
import { useDispatch, useSelector } from 'react-redux'
import { addToWishlist, removeFromWishlist } from '../../../redux/actions/wishlist';
import { addTocart } from '../../../redux/actions/cart';
import { toast } from 'react-toastify';
import Ratings from "../../Products/Ratings";

const ProductCard = ({ data, isEvent }) => {
    const { wishlist } = useSelector((state) => state.wishlist);
    const { cart } = useSelector((state) => state.cart);
    const [click, setClick] = useState(false);
    const [open, setOpen] = useState(false);
    const dispatch = useDispatch();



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

    // Add to cart
    const addToCartHandler = (id) => {
        const isItemExists = cart && cart.find((i) => i._id === id);

        if (isItemExists) {
            toast.error("item already in cart!")
        } else {
            if (data.stock < 1) {
                toast.error("Product stock limited!");
            } else {
                const cartData = { ...data, qty: 1 };
                dispatch(addTocart(cartData));
                toast.success("Item added to cart Successfully!")
            }
        }
    }


    return (
        <>
            <div className='w-full bg-white border-[1px] border-transparent hover:border-shopee-orange hover:-translate-y-[2px] transition-all duration-300 shadow-sm rounded-sm relative cursor-pointer group flex flex-col'>
                {/* Icons - hidden by default, show on hover */}
                <div className='absolute right-2 top-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10'>
                    {
                        click ? (
                            <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-sm">
                                <AiFillHeart size={20} className="cursor-pointer" onClick={() => removeFromWishlistHandler(data)} color="red" title='Remove from wishlist' />
                            </div>
                        ) : (
                            <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-sm">
                                <AiOutlineHeart size={20} className="cursor-pointer" onClick={() => addToWishlistHandler(data)} color="#333" title='Add to wishlist' />
                            </div>
                        )}
                    <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-sm">
                        <AiOutlineEye size={20} className="cursor-pointer" onClick={() => setOpen(!open)} color="#333" title='Quick view' />
                    </div>
                    <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-sm">
                        <AiOutlineShoppingCart size={20} className="cursor-pointer" onClick={() => addToCartHandler(data._id)} color="#444" title='Add to cart' />
                    </div>
                </div>

                <Link to={`${isEvent === true ? `/product/${data._id}?isEvent=true` : `/product/${data._id}`}`} className="w-full relative pt-[100%]">
                    <img
                        src={`${backend_url}${data.images && data.images[0]}`}
                        alt="prd"
                        className='absolute top-0 left-0 w-full h-full object-cover rounded-t-sm'
                    />
                </Link>

                <div className='p-2 flex flex-col flex-1'>
                    <Link to={`${isEvent === true ? `/product/${data._id}?isEvent=true` : `/product/${data._id}`}`}>
                        <h4 className='text-sm text-gray-800 line-clamp-2 h-[40px] leading-5 mb-1'>
                            {data.name}
                        </h4>
                    </Link>

                    {/* Star Rating & Shop name */}
                    <div className='flex items-center justify-between mb-2 mt-auto'>
                        <Ratings rating={data?.ratings} />
                        <Link to={`${isEvent === true ? `/product/${data._id}?isEvent=true` : `/product/${data._id}`}`}>
                           <span className='text-[10px] text-gray-500 border border-gray-300 px-1 rounded-sm line-clamp-1 max-w-[80px]'>
                              {data.shop.name}
                           </span>
                        </Link>
                    </div>

                    <div className='flex items-center justify-between mt-1'>
                        <div className='flex items-center gap-1'>
                            {data.originalPrice ? (
                                <h4 className='text-xs text-gray-400 line-through'>
                                    đ{data.originalPrice}
                                </h4>
                            ) : null}
                            <h5 className='text-base text-shopee-orange font-medium'>
                                đ{data.discountPrice || data.originalPrice}
                            </h5>
                        </div>
                        <span className="text-[12px] text-gray-500">
                            Đã bán {data?.sold_out || 0}
                        </span>
                    </div>
                </div>

                {open ? <ProductDetailsCard setOpen={setOpen} data={data} /> : null}
            </div>
        </>
    )
}

export default ProductCard