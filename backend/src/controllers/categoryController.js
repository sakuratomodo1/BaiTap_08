const { getAllCategoriesService } = require("../services/categoryService");

/**
 * [GET] /api/categories - Lấy toàn bộ danh sách danh mục
 * @param {object} req - Đối tượng Request
 * @param {object} res - Đối tượng Response
 */
const getCategories = async (req, res) => {
  try {
    // 1. Gọi service và nhận responseData { EC, EM, DT }
    const responseData = await getAllCategoriesService();

    // 2. Luôn trả về HTTP 200 (OK) với dữ liệu { EC, EM, DT }
    return res.status(200).json(responseData);

  } catch (error) {
    console.log(error);

    // 3. Xử lý lỗi hệ thống bất ngờ (Internal Server Error)
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống",
      DT: ""
    });
  }
};

module.exports = {
  getCategories,
};