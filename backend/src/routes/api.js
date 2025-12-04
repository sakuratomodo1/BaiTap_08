const express = require("express");
const {
  createUser,
  handleLogin,
  getUser,
  getAccount,
  handleForgotPassword,
  handleResetPassword,
  validateRegister,
  validateLogin,
} = require("../controllers/userController");

const {
  getProducts,
  searchProducts,
  getProductDetail,
  createProduct,
  syncElastic,
} = require("../controllers/productController");

const {
  handleCreateComment,
  handleGetComments,
  handleUpdateComment,
  handleDeleteComment,
  handleCountComments,
} = require("../controllers/commentController");

// --- IMPORT MỚI ---
const { createOrder, handleGetOrdersByUser } = require("../controllers/orderController");
const {
  toggleFavorite,
  getFavorites,
} = require("../controllers/favoriteController");

const { getCategories } = require("../controllers/categoryController");

const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const delay = require("../middleware/delay");
const apiLimiter = require("../middleware/rateLimiter");
const extractUser = require("../middleware/extractUser"); // <-- Middleware mới

const routerAPI = express.Router();

// --- PUBLIC ROUTES ---
routerAPI.get("/", (req, res) => {
  return res.status(200).json("Server is running...");
});

// Auth
routerAPI.post("/register", apiLimiter, ...validateRegister, createUser);
routerAPI.post("/login", apiLimiter, ...validateLogin, handleLogin);
routerAPI.post("/forgot-password", apiLimiter, handleForgotPassword);
routerAPI.post("/reset-password", apiLimiter, handleResetPassword);

// Product Public
routerAPI.get("/products/search", apiLimiter, searchProducts);
routerAPI.get("/products/sync-elastic", syncElastic);
routerAPI.get("/products", apiLimiter, getProducts);

// Chi tiết sản phẩm: Dùng extractUser để biết user đã like chưa (ko bắt buộc login)
routerAPI.get("/products/:id", apiLimiter, extractUser, getProductDetail);

routerAPI.get("/categories", apiLimiter, getCategories);

// --- COMMENT ROUTES (PUBLIC) ---
routerAPI.get("/comments/:productId", apiLimiter, handleGetComments);
routerAPI.get("/comments/count/:productId", apiLimiter, handleCountComments);

// --- PROTECTED ROUTES (Cần Login) ---
routerAPI.use(auth);

// User
routerAPI.get("/user", authorize(["Admin"]), getUser);
routerAPI.get("/account", authorize(["Admin", "User"]), delay, getAccount);

// Order (Đặt hàng)
routerAPI.post("/orders", authorize(["Admin", "User"]), createOrder);
routerAPI.get("/orders/history", authorize(["Admin", "User"]), handleGetOrdersByUser);
// Favorite (Yêu thích)
routerAPI.post(
  "/favorites/toggle",
  authorize(["Admin", "User"]),
  toggleFavorite,
);
routerAPI.get("/favorites", authorize(["Admin", "User"]), getFavorites);

// Product Admin
routerAPI.post("/products", authorize(["Admin"]), createProduct);

// Phải đăng nhập mới được bình luận, sửa, xóa
routerAPI.post("/comments", handleCreateComment); // Tạo
routerAPI.put("/comments/:id", handleUpdateComment); // Sửa (Service sẽ check chính chủ)
routerAPI.delete("/comments/:id", handleDeleteComment); // Xóa (Service sẽ check chính chủ hoặc Admin)

module.exports = routerAPI;
