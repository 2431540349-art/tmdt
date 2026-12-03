import axios from "axios";
import { toast } from "react-toastify";
import { getErrorMessage, server } from "../../server";

const syncCart = (dispatch, items) => {
  dispatch({ type: "setCart", payload: items });
};

export const loadCart = () => async (dispatch) => {
  try {
    const { data } = await axios.get(`${server}/cart`, {
      withCredentials: true,
    });
    syncCart(dispatch, data.items);
    return true;
  } catch (error) {
    syncCart(dispatch, []);
    toast.error(getErrorMessage(error) || "Không thể tải giỏ hàng.");
    return false;
  }
};

export const addTocart = (cartData) => async (dispatch) => {
  const itemType =
    cartData.type === "event" || cartData.type === "Event"
      ? "Event"
      : "Product";
  const itemId = cartData._id;

  try {
    const { data } = await axios.put(
      `${server}/cart/items`,
      {
        itemId,
        itemType,
        quantity: Number(cartData.qty) || 1,
        selectedAttributes: cartData.selectedAttributes || {},
      },
      { withCredentials: true }
    );
    syncCart(dispatch, data.items);
    return true;
  } catch (error) {
    toast.error(getErrorMessage(error) || "Không thể cập nhật giỏ hàng.");
    return false;
  }
};

export const removeFromCart = (cartData) => async (dispatch) => {
  const itemType =
    cartData.type === "event" || cartData.type === "Event"
      ? "Event"
      : "Product";

  try {
    const selectedAttributes = encodeURIComponent(
      JSON.stringify(cartData.selectedAttributes || {})
    );
    const { data } = await axios.delete(
      `${server}/cart/items/${itemType}/${cartData._id}?selectedAttributes=${selectedAttributes}`,
      { withCredentials: true }
    );
    syncCart(dispatch, data.items);
    return true;
  } catch (error) {
    toast.error(getErrorMessage(error) || "Không thể xóa sản phẩm khỏi giỏ.");
    return false;
  }
};

export const clearCart = () => async (dispatch) => {
  try {
    const { data } = await axios.delete(`${server}/cart`, {
      withCredentials: true,
    });
    syncCart(dispatch, data.items);
    return true;
  } catch (error) {
    toast.error(getErrorMessage(error) || "Không thể làm trống giỏ hàng.");
    return false;
  }
};
