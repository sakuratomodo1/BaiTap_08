import { useEffect, useState } from "react";
import { getProducts, getCategories, searchProducts } from "../services/apiService";
import { Link } from "react-router-dom";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); // State lưu danh sách danh mục
  const [pagination, setPagination] = useState({
    totalPages: 0,
    currentPage: 1,
  });
  const [loading, setLoading] = useState(false);

  // State lưu trữ tất cả các query params (page, limit, category, sort, minPrice, maxPrice)
  const [queryParams, setQueryParams] = useState({
    page: 1,
    limit: 12,
    category: "", // ID của Category
    sort: "createdAt-desc", // Mặc định: mới nhất
    minPrice: "",
    maxPrice: "",
    keyword: "", // Dùng cho search (tuy nhiên, search API thường là endpoint riêng)
  });

  // --- HÀM GỌI API ---

  const fetchCategories = async () => {
    let res = await getCategories();
    if (res && res.EC === 0) {
      setCategories(res.DT || []); // res.DT là mảng categories
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    const { keyword, ...filterParams } = queryParams;
    let res = await getProducts(filterParams);

    if (res && res.EC === 0) {
      setProducts(res.DT.products || []);
      setPagination({
        totalPages: res.DT.totalPages,
        currentPage: filterParams.page,
      });
    } else {
      setProducts([]);
    }
    setLoading(false);
  };

  // --- HANDLER CHO CÁC THAY ĐỔI ---

  // Xử lý khi có thay đổi trong ô input/select
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setQueryParams((prev) => ({
      ...prev,
      [name]: value,
      page: 1, // Reset về trang 1 khi filter/sort thay đổi
    }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    const keyword = queryParams.keyword;
    if (!keyword) {
      // Nếu không có từ khóa, gọi hàm lọc/sort mặc định
      fetchProducts();
      return;
    }

    setLoading(true);
    try {
      // 1. Gọi API tìm kiếm riêng
      let res = await searchProducts(keyword);

      if (res && res.EC === 0) {
        // Dữ liệu từ Elastic search trả về mảng sản phẩm, không có pagination
        setProducts(res.DT || []);
        setPagination({ totalPages: 1, currentPage: 1 }); // Xóa pagination khi search
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setProducts([]);
    }
    setLoading(false);
  };

  const handlePageChange = (newPage) => {
    setQueryParams((prev) => ({ ...prev, page: newPage }));
  };

  // --- USE EFFECT ---

  useEffect(() => {
    // Gọi API lấy danh mục 1 lần
    fetchCategories();
  }, []);

  useEffect(() => {
    // Gọi API lấy sản phẩm khi queryParams thay đổi (kể cả page, filter, sort)
    fetchProducts();
  }, [
    queryParams.page,
    queryParams.limit,
    queryParams.category,
    queryParams.sort,
    queryParams.minPrice,
    queryParams.maxPrice,
  ]);

  // --- GIAO DIỆN HIỂN THỊ ---

  return (
    <div className="container mx-auto p-4">
      <h1 className="mb-6 text-2xl font-bold">Danh sách sản phẩm</h1>

      {/* --- KHU VỰC LỌC VÀ TÌM KIẾM --- */}
      <div className="mb-6 flex flex-wrap items-end gap-4 rounded-lg border bg-gray-50 p-4">
        {/* Tìm kiếm */}
        <div className="w-full flex-grow sm:w-auto">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              name="keyword"
              placeholder="Tìm kiếm theo tên..."
              className="w-full rounded border p-2"
              value={queryParams.keyword}
              onChange={handleFilterChange}
            />
            <button
              type="submit"
              className="rounded bg-green-600 p-2 text-white hover:bg-green-700"
              disabled={loading}
            >
              Tìm
            </button>
          </form>
        </div>

        {/* Lọc theo Danh mục */}
        <div className="w-full sm:w-auto">
          <label className="block text-sm font-medium text-gray-700">
            Danh mục
          </label>
          <select
            name="category"
            value={queryParams.category}
            onChange={handleFilterChange}
            className="w-full rounded border p-2"
          >
            <option value="">Tất cả</option>
            {categories.map((cat) => (
              // Category ID sẽ được truyền vào
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sắp xếp */}
        <div className="w-full sm:w-auto">
          <label className="block text-sm font-medium text-gray-700">
            Sắp xếp
          </label>
          <select
            name="sort"
            value={queryParams.sort}
            onChange={handleFilterChange}
            className="w-full rounded border p-2"
          >
            <option value="createdAt-desc">Mới nhất</option>
            <option value="price-asc">Giá: Thấp đến Cao</option>
            <option value="price-desc">Giá: Cao đến Thấp</option>
            <option value="views-desc">Lượt xem nhiều nhất</option>
            <option value="sold-desc">Bán chạy nhất</option>
          </select>
        </div>

        {/* Lọc theo Giá */}
        <div className="flex w-full gap-2 sm:w-auto">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700">
              Giá từ
            </label>
            <input
              type="number"
              name="minPrice"
              placeholder="Tối thiểu"
              className="w-full rounded border p-2"
              value={queryParams.minPrice}
              onChange={handleFilterChange}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700">
              Giá đến
            </label>
            <input
              type="number"
              name="maxPrice"
              placeholder="Tối đa"
              className="w-full rounded border p-2"
              value={queryParams.maxPrice}
              onChange={handleFilterChange}
            />
          </div>
        </div>
      </div>

      {/* --- HIỂN THỊ SẢN PHẨM --- */}
      {loading ? (
        <div className="p-8 text-center text-xl">Đang tải sản phẩm...</div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((item) => (
            <div
              key={item.id}
              className="relative rounded-lg border p-4 transition duration-300 hover:shadow-xl"
            >
              {/* Hiển thị Tên danh mục từ categoryData */}
              <span className="absolute top-2 right-2 rounded bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                {item.categoryData ? item.categoryData.name : "N/A"}
              </span>

              <img
                // Dữ liệu trả về có thể là categoryData.image (nested)
                src={item.image || "https://via.placeholder.com/150"}
                alt={item.name}
                className="mb-4 h-48 w-full rounded-md object-cover"
              />
              <h2 className="h-12 overflow-hidden text-lg font-semibold">
                {item.name}
              </h2>
              <p className="text-sm text-gray-500 line-through">
                {item.originalPrice
                  ? item.originalPrice.toLocaleString() + " đ"
                  : ""}
              </p>
              <p className="mb-3 text-xl font-bold text-red-600">
                {item.price.toLocaleString()} đ
              </p>

              {/* Thông tin phụ */}
              <div className="mb-3 flex justify-between text-xs text-gray-500">
                <span>Lượt xem: {item.views}</span>
                <span>Đã bán: {item.sold}</span>
              </div>

              <Link
                to={`/product/${item.id}`}
                className="mt-auto block rounded bg-blue-600 py-2 text-center text-white transition hover:bg-blue-700"
              >
                Xem chi tiết
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center text-xl text-gray-500">
          Không tìm thấy sản phẩm nào.
        </div>
      )}

      {/* --- PHÂN TRANG (PAGINATION) --- */}
      {pagination.totalPages > 1 && (
        <div className="mt-6 flex justify-center space-x-2">
          {[...Array(pagination.totalPages).keys()].map((index) => {
            const pageNumber = index + 1;
            return (
              <button
                key={pageNumber}
                onClick={() => handlePageChange(pageNumber)}
                className={`rounded-lg border px-4 py-2 ${
                  pageNumber === pagination.currentPage
                    ? "bg-blue-600 text-white"
                    : "bg-white hover:bg-gray-100"
                }`}
                disabled={loading}
              >
                {pageNumber}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductList;
