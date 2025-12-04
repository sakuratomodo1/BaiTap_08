const { Client } = require("@elastic/elasticsearch");
require("dotenv").config();

// 1. Khởi tạo Client kết nối tới ElasticSearch
const client = new Client({
  node: process.env.ELASTIC_NODE || "http://localhost:9200",
  auth: {
    username: process.env.ELASTIC_USERNAME || "elastic",
    password: process.env.ELASTIC_PASSWORD || "changeme",
  },
});

const INDEX_NAME = "products"; // Đổi tên index thành 'products'

/**
 * 1. KHỞI TẠO INDEX (SCHEMA)
 * Định nghĩa các trường dữ liệu để Elastic hiểu cách tìm kiếm
 */
const initIndex = async () => {
  try {
    const indexExists = await client.indices.exists({ index: INDEX_NAME });

    if (!indexExists) {
      await client.indices.create({
        index: INDEX_NAME,
        body: {
          mappings: {
            properties: {
              id: { type: "integer" },
              name: { type: "text" },
              description: { type: "text" },
              category: { type: "keyword" },
              price: { type: "integer" },
              originalPrice: { type: "integer" },
              stock: { type: "integer" },
              views: { type: "integer" },
              sold: { type: "integer" },
              image: { type: "keyword" },
            },
          },
        },
      });
      console.log(`✅ Đã tạo Index Elasticsearch mới: ${INDEX_NAME}`);
    } else {
      console.log(`☑️ Index "${INDEX_NAME}" đã tồn tại.`);
    }
  } catch (error) {
    console.error("❌ Lỗi khởi tạo Index ES:", error);
  }
};
/**
 * 2. THÊM SẢN PHẨM VÀO ELASTIC (SYNC)
 * Hàm này được gọi trong productController khi Admin tạo/sửa món hàng
 */
const addDocument = async (product) => {
  try {
    await client.index({
      index: INDEX_NAME,
      id: product.id.toString(),
      body: {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        // === BỔ SUNG FIELDS MỚI ===
        originalPrice: product.originalPrice || 0,
        stock: product.stock || 0,
        // ===========================
        image: product.image,
        views: product.views || 0,
        sold: product.sold || 0,
      },
      refresh: true,
    });
    console.log(`>>> Đã sync sản phẩm "${product.name}" sang Elastic`);
  } catch (error) {
    console.error("❌ Lỗi sync sản phẩm sang ES:", error);
  }
};
/**
 * 3. TÌM KIẾM SẢN PHẨM (FUZZY SEARCH)
 * Đáp ứng yêu cầu: Tìm kiếm sản phẩm bằng Fuzzy Search
 */
const searchDocuments = async (keyword) => {
  try {
    // Nếu không có keyword thì trả về rỗng (hoặc trả về all tùy logic)
    if (!keyword) return [];

    const result = await client.search({
      index: INDEX_NAME,
      body: {
        query: {
          multi_match: {
            query: keyword,
            fields: ["name^3", "description"], // ^3 nghĩa là ưu tiên tên gấp 3 lần mô tả
            fuzziness: "AUTO", // <--- ĐÂY LÀ FUZZY SEARCH (Sai chính tả vẫn tìm ra)
            operator: "AND",
          },
        },
      },
    });

    // Map kết quả cho gọn gàng trước khi trả về Controller
    return result.hits.hits.map((hit) => {
      const product = hit._source;

      return {
        ...product, // Giữ lại tất cả các trường từ Elastic (id, name, price, category, sold, views, etc.)
        // === BỔ SUNG categoryData ĐỂ UI (ProductList.jsx) NHẬN DIỆN ===
        categoryData: {
          // Lấy tên danh mục đã được lưu vào trường 'category' trong Elastic
          name: product.category || 'Uncategorized'
        }
        // =============================================================
      };
    });
  } catch (error) {
    console.error("❌ Lỗi tìm kiếm ES:", error);
    return [];
  }
};

module.exports = {
  initIndex,
  addDocument,
  searchDocuments,
};
