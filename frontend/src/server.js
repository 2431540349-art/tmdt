import axios from "axios";

export const server = "http://localhost:8000/api/v2";

export const backend_url = "http://localhost:8000/";

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  if (typeof error === "string") return error;

  const responseData = error?.response?.data;
  if (responseData) {
    if (typeof responseData.message === "string") return responseData.message;
    if (typeof responseData.error === "string") return responseData.error;
  }

  if (typeof error?.message === "string") return error.message;

  return fallback;
};

const authTokenKey = "eshop_auth_token";

export const setAuthToken = (token) => {
  if (typeof token === "string" && token) {
    sessionStorage.setItem(authTokenKey, token);
  } else {
    sessionStorage.removeItem(authTokenKey);
  }
};

axios.defaults.withCredentials = true;
axios.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(authTokenKey);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
