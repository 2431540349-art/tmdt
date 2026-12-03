import React, { useState, useEffect } from "react";
import { RxCross1, AiOutlineDelete } from "../../Assests/phosphorIcons";
import { useNavigate } from "react-router-dom";
import { IoBagHandleOutline } from "../../Assests/phosphorIcons";
import { HiOutlineMinus, HiPlus } from "../../Assests/phosphorIcons";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { backend_url } from "../../server";
import { addTocart, removeFromCart } from "../../redux/actions/cart";

import { safeSetItem } from "../../utils/storageHelper";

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

const getCartItemKey = (item) =>
  item.cartItemId || `${item.type || item.itemType || "Product"}:${item._id || item.id}`;

const Cart = ({ setOpenCart }) => {
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Selected item IDs for checkout
  const [selectedIds, setSelectedIds] = useState([]);

  // Initialize selected IDs with all items when cart opens or updates
  useEffect(() => {
    if (cart && cart.length > 0) {
      setSelectedIds(cart.map(getCartItemKey));
    } else {
      setSelectedIds([]);
    }
  }, [cart]);

  const toggleSelectItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (!cart || cart.length === 0) return;
    if (selectedIds.length === cart.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cart.map(getCartItemKey));
    }
  };

  // Remove from cart
  const removeFromCartHandler = async (data) => {
    if (await dispatch(removeFromCart(data))) {
      const itemId = getCartItemKey(data);
      setSelectedIds((prev) => prev.filter((id) => id !== itemId));
    }
  };

  // Filter selected items and calculate total
  const selectedCartItems = cart
    ? cart.filter((item) => selectedIds.includes(getCartItemKey(item)))
    : [];

  const totalPrice = selectedCartItems.reduce(
    (acc, item) => acc + item.qty * (item.discountPrice || item.originalPrice || 0),
    0
  );

  const quantityChangeHandler = (data) => {
    return dispatch(addTocart(data));
  };

  const handleCheckoutClick = (e) => {
    if (selectedCartItems.length === 0) {
      e.preventDefault();
      toast.error("Vui lòng tích chọn ít nhất 1 sản phẩm để thanh toán!");
      return;
    }
    safeSetItem("selectedCartItems", selectedCartItems);
    setOpenCart(false);
    navigate("/checkout");
  };

  const isAllSelected = cart && cart.length > 0 && selectedIds.length === cart.length;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[9999] flex justify-end transition-opacity duration-300">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between z-[10000] relative overflow-hidden animate-slideInRight">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ee4d2d] via-[#f05333] to-[#ff5722] text-white p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <IoBagHandleOutline size={24} className="text-white" />
            <h3 className="text-base font-bold tracking-tight">Giỏ Hàng Của Bạn</h3>
            <span className="bg-white text-[#ee4d2d] text-xs font-black px-2 py-0.5 rounded-full shadow-xs">
              {cart ? cart.length : 0}
            </span>
          </div>
          <button
            onClick={() => setOpenCart(false)}
            className="p-1 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-transform cursor-pointer"
            title="Đóng giỏ hàng"
          >
            <RxCross1 size={20} />
          </button>
        </div>

        {/* Cart Body */}
        {!cart || cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50">
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center text-[#ee4d2d] mb-4 shadow-inner">
              <IoBagHandleOutline size={40} />
            </div>
            <h4 className="text-base font-bold text-gray-800">Giỏ hàng của bạn đang trống!</h4>
            <p className="text-xs text-gray-500 mt-1 mb-6">Hãy khám phá hàng ngàn sản phẩm ưu đãi hấp dẫn ngay hôm nay.</p>
            <button
              onClick={() => setOpenCart(false)}
              className="bg-[#ee4d2d] hover:bg-[#d73211] text-white font-bold text-xs px-6 py-2.5 rounded shadow-sm transition-all cursor-pointer"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <>
            {/* Select All Bar */}
            <div className="bg-orange-50/70 border-b border-orange-100 px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-gray-700">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 accent-[#ee4d2d] rounded cursor-pointer"
                />
                <span>Chọn tất cả ({cart.length} sản phẩm)</span>
              </label>
              <span className="text-gray-500 text-[11px]">
                Đã chọn: <strong className="text-[#ee4d2d]">{selectedIds.length}</strong>
              </span>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100 p-4 space-y-3">
              {cart.map((item, index) => {
                const itemId = getCartItemKey(item);
                const isSelected = selectedIds.includes(itemId);
                return (
                  <CartSingle
                    data={item}
                    key={itemId || index}
                    isSelected={isSelected}
                    toggleSelectItem={() => toggleSelectItem(itemId)}
                    quantityChangeHandler={quantityChangeHandler}
                    removeFromCartHandler={removeFromCartHandler}
                  />
                );
              })}
            </div>

            {/* Footer Checkout Summary */}
            <div className="border-t border-gray-200 p-4 bg-white shadow-lg space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 font-medium">
                  Tổng thanh toán ({selectedCartItems.length} sản phẩm):
                </span>
                <span className="text-base font-normal text-[#ee4d2d]">
                  {Number(totalPrice).toLocaleString("vi-VN")} ₫
                </span>
              </div>

              <button
                onClick={handleCheckoutClick}
                disabled={selectedCartItems.length === 0}
                className={`w-full py-3 px-4 rounded font-bold text-white text-center transition-all shadow-md text-sm tracking-wide uppercase ${
                  selectedCartItems.length > 0
                    ? "bg-[#ee4d2d] hover:bg-[#d73211] active:scale-98 cursor-pointer"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Thanh Toán Ngay ({selectedCartItems.length})
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const CartSingle = ({
  data,
  isSelected,
  toggleSelectItem,
  quantityChangeHandler,
  removeFromCartHandler,
}) => {
  const [value, setValue] = useState(data.qty || 1);
  const price = data.discountPrice || data.originalPrice || 0;
  const totalPrice = price * value;

  const increment = async (data) => {
    if (data.stock && data.stock <= value) {
      toast.error("Số lượng sản phẩm trong kho có hạn!");
    } else {
      const nextQty = value + 1;
      if (await quantityChangeHandler({ ...data, qty: nextQty })) {
        setValue(nextQty);
      }
    }
  };

  const decrement = async (data) => {
    if (value > 1) {
      const nextQty = value - 1;
      if (await quantityChangeHandler({ ...data, qty: nextQty })) {
        setValue(nextQty);
      }
    }
  };

  return (
    <div className={`flex items-center gap-2.5 pt-3 first:pt-0 p-2 rounded-lg transition-colors ${isSelected ? "bg-orange-50/30" : ""}`}>
      {/* Checkbox item select */}
      <input
        type="checkbox"
        checked={isSelected}
        onChange={toggleSelectItem}
        className="w-4 h-4 accent-[#ee4d2d] rounded cursor-pointer shrink-0"
        title="Chọn sản phẩm này"
      />

      {/* Quantity Adjuster */}
      <div className="flex flex-col items-center gap-1 bg-gray-50 border border-gray-200 rounded p-1 shrink-0">
        <button
          onClick={() => increment(data)}
          className="w-5 h-5 rounded flex items-center justify-center bg-white text-gray-700 hover:bg-[#ee4d2d] hover:text-white transition-colors border border-gray-200 cursor-pointer"
          title="Tăng số lượng"
        >
          <HiPlus size={10} />
        </button>
        <span className="text-xs font-normal text-gray-800 py-0.5">{value}</span>
        <button
          onClick={() => decrement(data)}
          className="w-5 h-5 rounded flex items-center justify-center bg-white text-gray-700 hover:bg-[#ee4d2d] hover:text-white transition-colors border border-gray-200 cursor-pointer disabled:opacity-40"
          disabled={value <= 1}
          title="Giảm số lượng"
        >
          <HiOutlineMinus size={10} />
        </button>
      </div>

      {/* Image */}
      <img
        src={getImageUrl(data?.images && data.images[0])}
        className="w-14 h-14 object-cover rounded border border-gray-200 shrink-0"
        alt={data.name}
      />

      {/* Item info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight hover:text-[#ee4d2d] transition-colors">
          {data.name}
        </h4>
        {Object.keys(data.selectedAttributes || {}).length > 0 && (
          <p className="mt-1 text-[10px] text-gray-500">
            {Object.entries(data.selectedAttributes)
              .map(([name, value]) => `${name}: ${value}`)
              .join(" • ")}
          </p>
        )}
        <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
          <span className="text-xs font-normal text-[#ee4d2d]">
            {Number(totalPrice).toLocaleString("vi-VN")} ₫
          </span>
          <span className="text-[10px] text-gray-400">
            ({Number(price).toLocaleString("vi-VN")} ₫ x {value})
          </span>
        </div>
      </div>

      {/* Remove Icon */}
      <button
        onClick={() => removeFromCartHandler(data)}
        className="text-gray-400 hover:text-red-500 p-1.5 rounded-full hover:bg-red-50 transition-colors cursor-pointer shrink-0"
        title="Xóa sản phẩm"
      >
        <AiOutlineDelete size={18} />
      </button>
    </div>
  );
};

export default Cart;
