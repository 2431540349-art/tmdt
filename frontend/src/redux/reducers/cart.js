import { createReducer } from "@reduxjs/toolkit";
import { safeGetItem } from "../../utils/storageHelper";

const savedCart = safeGetItem("cartItems");

const initialState = {
  cart: savedCart ? JSON.parse(savedCart) : [],
};

export const cartReducer = createReducer(initialState, {
  addToCart: (state, action) => {
    const item = action.payload;
    const getItemKey = (i) => i.cartItemId || i._id;
    const targetKey = getItemKey(item);
    const isItemExist = state.cart.find((i) => getItemKey(i) === targetKey);
    if (isItemExist) {
      return {
        ...state,
        cart: state.cart.map((i) => (getItemKey(i) === targetKey ? item : i)),
      };
    } else {
      return {
        ...state,
        cart: [...state.cart, item],
      };
    }
  },

  // Remove from cart
  removeFromCart: (state, action) => {
    const target = action.payload;
    return {
      ...state,
      cart: state.cart.filter((i) => (i.cartItemId || i._id) !== target && i._id !== target),
    };
  },
});
