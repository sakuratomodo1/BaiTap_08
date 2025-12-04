const { Op } = require("sequelize");
const db = require("../models/index");
const { addDocument, searchDocuments } = require("./elasticService");

// 1. LẤY DANH SÁCH SẢN PHẨM (Filter + Sort + Pagination + Category Name)
const getAllProductsService = async (queryParams) => {
  try {
    const { page, limit, category, sort, minPrice, maxPrice } = queryParams;

    // a. Pagination
    const pageNumber = page ? +page : 1;
    const limitNumber = limit ? +limit : 10;
    const offset = (pageNumber - 1) * limitNumber;

    // b. Filter
    let whereClause = {};

    // Lọc theo Category ID (Client gửi lên id của danh mục, ví dụ: ?category=1)
    if (category) {
      whereClause.categoryId = category;
    }

    // Lọc theo khoảng giá
    if (minPrice || maxPrice) {
      whereClause.price = {
        [Op.and]: [
          minPrice ? { [Op.gte]: minPrice } : {},
          maxPrice ? { [Op.lte]: maxPrice } : {},
        ],
      };
    }

    // c. Sort
    let orderClause = [["createdAt", "DESC"]];
    if (sort) {
      switch (sort) {
        case "price-asc": orderClause = [["price", "ASC"]]; break;
        case "price-desc": orderClause = [["price", "DESC"]]; break;
        case "views-desc": orderClause = [["views", "DESC"]]; break;
        case "sold-desc": orderClause = [["sold", "DESC"]]; break;
        default: orderClause = [["createdAt", "DESC"]];
      }
    }

    // d. Query DB
    const { count, rows } = await db.Product.findAndCountAll({
      where: whereClause,
      order: orderClause,
      offset: offset,
      limit: limitNumber,
      // Include Category để lấy tên danh mục hiển thị ra UI
      include: [
        {
          model: db.Category,
          as: "categoryData", // Alias phải khớp với trong model Product.js
          attributes: ["id", "name", "image"]
        }
      ],
      raw: true,
      nest: true, // Để gom dữ liệu category vào object categoryData
    });

    return {
      EC: 0,
      EM: "Get products success",
      DT: {
        totalRows: count,
        totalPages: Math.ceil(count / limitNumber),
        products: rows,
      },
    };
  } catch (error) {
    console.log(">>> Error in service: ", error);
    return { EC: 1, EM: "Error from service", DT: [] };
  }
};

// 2. TÌM KIẾM SẢN PHẨM (Elasticsearch)
const searchProductService = async (keyword) => {
  try {
    const results = await searchDocuments(keyword);
    return {
      EC: 0,
      EM: "Search success",
      DT: results,
    };
  } catch (error) {
    console.log(error);
    return { EC: 1, EM: "Error searching products", DT: [] };
  }
};

// 3. CHI TIẾT SẢN PHẨM (Kèm đếm comment, sản phẩm tương tự)
const getProductDetailService = async (id, userId = null) => {
  try {
    // 1. TRUY VẤN SẢN PHẨM CHÍNH (Sử dụng raw: true, nest: true)
    const product = await db.Product.findOne({
      where: { id: id },
      include: [
        { model: db.Category, as: "categoryData", attributes: ["id", "name"] },
      ],
      // --- THÊM raw: true, nest: true VÀO ĐÂY ---
      raw: true,
      nest: true,
      // ------------------------------------------
    });

    if (!product) {
      return { EC: 1, EM: "Product not found", DT: "" };
    }

    // 2. TĂNG LƯỢT XEM (Sử dụng update trực tiếp vì object product đã là JSON)
    // Sửa product.increment() thành db.Product.increment()
    await db.Product.increment("views", { by: 1, where: { id: id } });

    // 3. ĐẾM COMMENT (Thực hiện query riêng để lấy số lượng)
    const commentCount = await db.Comment.count({
      where: { productId: id }
    });

    // 4. KIỂM TRA IS LIKED
    let isLiked = false;
    if (userId) {
      const favorite = await db.Favorite.findOne({
        where: { productId: id, userId: userId },
        raw: true, // Thêm raw: true để đảm bảo
      });
      if (favorite) isLiked = true;
    }

    // Gắn các thuộc tính tính toán vào object product
    const productData = product;
    productData.totalComments = commentCount;
    productData.isLiked = isLiked;

    // 5. TRUY VẤN SẢN PHẨM LIÊN QUAN (Đã có raw: true, nest: true)
    const relatedProducts = await db.Product.findAll({
      where: {
        categoryId: product.categoryId,
        id: { [Op.ne]: id },
      },
      limit: 5,
      order: [["sold", "DESC"]],
      include: [
        { model: db.Category, as: "categoryData", attributes: ["name"] }
      ],
      attributes: ["id", "name", "image", "price", "originalPrice", "sold"],
      raw: true,
      nest: true,
    });

    return {
      EC: 0,
      EM: "Get detail success",
      DT: {
        product: productData,
        relatedProducts: relatedProducts,
      },
    };
  } catch (error) {
    console.log(error);
    return { EC: 1, EM: "Error getting product detail", DT: "" };
  }
};

// 4. TẠO SẢN PHẨM MỚI (Cập nhật logic lấy tên Category cho Elastic)
const createProductService = async (data) => {
  try {
    // data bây giờ sẽ chứa categoryId (số) thay vì category (chuỗi)
    const newProduct = await db.Product.create(data);

    // Để Sync sang Elastic chuẩn (cần tên category dạng chữ), ta cần query lại 1 lần nữa
    const fullProduct = await db.Product.findOne({
      where: { id: newProduct.id },
      include: [{ model: db.Category, as: "categoryData", attributes: ["name"] }]
    });

    // Đẩy sang Elasticsearch
    if (fullProduct) {
      await addDocument({
        id: fullProduct.id,
        name: fullProduct.name,
        description: fullProduct.description,
        // Lấy tên danh mục từ bảng Category, nếu lỗi thì để mặc định
        category: fullProduct.categoryData ? fullProduct.categoryData.name : "Uncategorized",
        price: fullProduct.price,
        image: fullProduct.image,
        sold: 0,
        views: 0
      });
    }

    return {
      EC: 0,
      EM: "Create product success",
      DT: newProduct,
    };
  } catch (error) {
    console.log(error);
    return { EC: 1, EM: "Error creating product", DT: "" };
  }
};

// 5. SYNC ELASTIC (Cập nhật logic lấy tên Category)
const syncElasticService = async () => {
  try {
    // Lấy product kèm Category Name
    const products = await db.Product.findAll({
      include: [{ model: db.Category, as: "categoryData", attributes: ["name"] }],
      // === BỔ SUNG HAI TÙY CHỌN NÀY ===
      raw: true,
      nest: true
      // ================================
    });

    if (!products || products.length === 0) {
      return { EC: 0, EM: "Nothing to sync", DT: [] };
    }

    console.log(`>>> Start syncing ${products.length} products...`);

    const promises = products.map((product) => {
      // Logic addDocument của bạn đã dùng dữ liệu thô (product.categoryData.name)
      return addDocument({
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.categoryData ? product.categoryData.name : "Other",
        price: product.price,
        views: product.views,
        sold: product.sold,
        image: product.image,
        originalPrice: product.originalPrice,
        stock: product.stock // Đã bổ sung trong ElasticService
      });
    });

    await Promise.all(promises);

    return { EC: 0, EM: `Synced ${products.length} products success!`, DT: [] };
  } catch (error) {
    console.log(error);
    return { EC: 1, EM: "Sync error", DT: "" };
  }
};

module.exports = {
  getAllProductsService,
  searchProductService,
  getProductDetailService,
  createProductService,
  syncElasticService,
};