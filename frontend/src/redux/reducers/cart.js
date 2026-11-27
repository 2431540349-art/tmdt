import { createReducer } from "@reduxjs/toolkit";

const initialState = {
  cart: [],
};

export const cartReducer = createReducer(initialState, {
  setCart: (state, action) => {
    state.cart = action.payload;
  },
});
