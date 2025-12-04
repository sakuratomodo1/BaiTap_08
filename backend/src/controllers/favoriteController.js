const {
  toggleFavoriteService,
  getFavoritesByUserService,
} = require("../services/favoriteService");

const toggleFavorite = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.id; // Lấy từ Token

    if (!productId) {
      return res.status(200).json({ EC: 1, EM: "Thiếu ID sản phẩm!" });
    }

    const data = await toggleFavoriteService(userId, productId);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Lỗi hệ thống" });
  }
};

const getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await getFavoritesByUserService(userId);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Lỗi hệ thống" });
  }
};

module.exports = { toggleFavorite, getFavorites };
