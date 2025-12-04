const db = require("../models/index");

// 1. Toggle Favorite (Like/Unlike)
const toggleFavoriteService = async (userId, productId) => {
  try {
    // Kiểm tra xem đã like chưa
    const existingFavorite = await db.Favorite.findOne({
      where: { userId, productId }
    });

    if (existingFavorite) {
      // Nếu có rồi -> Xóa (Unlike)
      await existingFavorite.destroy();
      return { EC: 0, EM: "Đã bỏ yêu thích sản phẩm", DT: { isLiked: false } };
    } else {
      // Nếu chưa có -> Tạo mới (Like)
      await db.Favorite.create({ userId, productId });
      return { EC: 0, EM: "Đã thêm vào danh sách yêu thích", DT: { isLiked: true } };
    }
  } catch (error) {
    console.log(error);
    return { EC: 1, EM: "Lỗi hệ thống", DT: "" };
  }
};

// 2. Lấy danh sách sản phẩm yêu thích của User
const getFavoritesByUserService = async (userId) => {
  try {
    const favorites = await db.Favorite.findAll({
      where: { userId },
      include: [
        {
          model: db.Product,
          as: 'product', // Phải khớp với alias trong model Favorite
          include: [
            // Lấy thêm danh mục để hiển thị cho đẹp nếu cần
            { model: db.Category, as: "categoryData", attributes: ["name"] }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return { EC: 0, EM: "Lấy danh sách yêu thích thành công", DT: favorites };
  } catch (error) {
    console.log(error);
    return { EC: 1, EM: "Lỗi hệ thống", DT: "" };
  }
};

module.exports = { toggleFavoriteService, getFavoritesByUserService };