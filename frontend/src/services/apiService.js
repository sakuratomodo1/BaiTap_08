import axios from "./axiosConfig";

// --- AUTH ---
export const registerUser = (name, email, password) => {
  return axios.post("/register", { name, email, password });
};

export const loginUser = (email, password) => {
  return axios.post("/login", { email, password });
};

export const forgotPassword = (email) => {
  return axios.post("/forgot-password", { email });
};

export const resetPassword = (token, password) => {
  return axios.post("/reset-password", { token, password });
};

// --- CATEGORY ---
export const getCategories = () => {
  return axios.get("/categories");
};

export const getAccount = () => {
  return axios.get("/account");
};

// --- PRODUCT ---
export const getProducts = (params) => {
  return axios.get("/products", { params });
};

export const getProductDetail = (id) => {
  return axios.get(`/products/${id}`);
};

export const searchProducts = (keyword) => {
  return axios.get("/products/search", { params: { keyword } });
};

// --- ORDER & FAVORITE ---
export const createOrder = (data) => {
  return axios.post("/orders", data);
};

export const getOrderHistory = () => {
  return axios.get("/orders/history");
};

export const toggleFavorite = (productId) => {
  return axios.post("/favorites/toggle", { productId });
};

export const getFavorites = () => {
  return axios.get("/favorites");
};


// --- COMMENT ---
export const getComments = (productId, page = 1, limit = 5) => {
  return axios.get(`/comments/${productId}`, { params: { page, limit } });
};

export const createComment = (content, productId) => {
  return axios.post("/comments", { content, productId });
};

export const updateComment = (commentId, content) => {
  return axios.put(`/comments/${commentId}`, { content });
};

export const deleteComment = (commentId) => {
  return axios.delete(`/comments/${commentId}`);
};