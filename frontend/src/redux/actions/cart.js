import { safeSetItem } from "../../utils/storageHelper";

// add To cart
export const addTocart = (data) => async (dispatch, getState) => {
  dispatch({
    type: "addToCart",
    payload: data,
  });

  safeSetItem("cartItems", getState().cart.cart);
  return data;
};

// Remove From cart
export const removeFromCart = (data) => async (dispatch, getState) => {
  dispatch({
    type: "removeFromCart",
    payload: data?.cartItemId || data?._id || data,
  });
  safeSetItem("cartItems", getState().cart.cart);
  return data;
};

// Trigger an event , and call reducer
// What is dispatch?
// The dispatch function is typically used to send messages to objects that are part of a larger application
