const { Category } = require("../models");

/**
 * Lấy tất cả các danh mục (Categories)
 * @returns {Promise<Object>} Object chứa EC, EM, và DT (danh sách Category)
 */
const getAllCategoriesService = async () => {
  try {
    const categories = await Category.findAll({
      order: [
        ['name', 'ASC']
      ]
    });

    return {
      EC: 0,
      EM: "Lấy danh sách danh mục thành công",
      DT: categories
    };

  } catch (error) {
    console.error("Error in getAllCategoriesService:", error);

    // Trả về lỗi hệ thống
    return {
      EC: 1,
      EM: "Lỗi hệ thống khi lấy danh mục",
      DT: ""
    };
  }
};

module.exports = {
  getAllCategoriesService,
};