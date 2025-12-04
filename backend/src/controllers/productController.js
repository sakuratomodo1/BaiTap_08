const {
  getAllProductsService,
  searchProductService,
  getProductDetailService,
  createProductService,
  syncElasticService,
} = require("../services/productService");

// 1. Lấy danh sách sản phẩm
const getProducts = async (req, res) => {
  try {
    const { page, limit, category, sort, minPrice, maxPrice } = req.query;
    const data = await getAllProductsService({
      page: page || 1,
      limit: limit || 10,
      category,
      sort,
      minPrice,
      maxPrice,
    });
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Error from server", DT: "" });
  }
};

// 2. Tìm kiếm
const searchProducts = async (req, res) => {
  try {
    const { keyword } = req.query;
    if (!keyword) {
      return res.status(200).json({ EC: 1, EM: "Vui lòng nhập từ khóa!", DT: [] });
    }
    const data = await searchProductService(keyword);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Error from server", DT: "" });
  }
};

// 3. Chi tiết sản phẩm (CÓ SỬA ĐỔI)
const getProductDetail = async (req, res) => {
  try {
    const { id } = req.params;

    // Lấy userId từ middleware extractUser (nếu có)
    const userId = req.user ? req.user.id : null;

    if (!id) {
      return res.status(200).json({ EC: 1, EM: "Thiếu ID sản phẩm", DT: "" });
    }

    // Truyền thêm userId để check isLiked
    const data = await getProductDetailService(id, userId);
    return res.status(200).json(data);

  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Error from server", DT: "" });
  }
};

// 4. Tạo sản phẩm
const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, originalPrice, stock } = req.body;
    if (!name || !price || !category) {
      return res.status(200).json({ EC: 1, EM: "Vui lòng điền tên, giá và danh mục!", DT: "" });
    }
    const data = await createProductService({
      name, description, price, category, image, originalPrice, stock
    });
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Error from server", DT: "" });
  }
};

// 5. Sync Elastic
const syncElastic = async (req, res) => {
  try {
    const data = await syncElasticService();
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Error from server", DT: "" });
  }
}

module.exports = {
  getProducts,
  searchProducts,
  getProductDetail,
  createProduct,
  syncElastic
};