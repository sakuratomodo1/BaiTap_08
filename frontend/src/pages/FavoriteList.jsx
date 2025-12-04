import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFavorites, toggleFavorite } from "../services/apiService";
import { toast } from "react-hot-toast";
import { Trash2, ShoppingCart } from "lucide-react";

const FavoriteList = () => {
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      // Gọi API lấy danh sách
      let res = await getFavorites();
      if (res && res.EC === 0) {
        // Backend thường trả về mảng Favorite, mỗi item chứa thông tin Product
        setFavorites(res.DT);
      } else {
        toast.error(res.EM || "Lỗi tải danh sách yêu thích");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFavorite = async (productId) => {
    try {
      // Gọi toggle để bỏ thích
      let res = await toggleFavorite(productId);
      if (res && res.EC === 0) {
        toast.success("Đã xóa khỏi danh sách yêu thích");
        // Load lại danh sách sau khi xóa
        fetchFavorites();
      } else {
        toast.error(res.EM);
      }
    } catch (error) {
      toast.error("Lỗi kết nối");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto min-h-screen px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-800">
        Sản phẩm yêu thích ❤️
      </h1>

      {favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-12">
          <p className="mb-4 text-gray-500">Bạn chưa thích sản phẩm nào.</p>
          <Link
            to="/"
            className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {favorites.map((item) => {
            // Lưu ý: item là bản ghi Favorite, item.product mới là thông tin sản phẩm
            // Tùy vào backend trả về (include Product as 'product'), hãy check log nếu data không hiện
            const product = item.product || {};

            return (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Ảnh sản phẩm */}
                <Link
                  to={`/product/${product.id}`}
                  className="block aspect-square overflow-hidden"
                >
                  <img
                    src={product.image || "https://via.placeholder.com/300"}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </Link>

                {/* Thông tin */}
                <div className="p-4">
                  <Link to={`/product/${product.id}`}>
                    <h3 className="mb-1 truncate text-base font-semibold text-gray-800 hover:text-blue-600">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="mb-3 font-bold text-red-600">
                    {product.price?.toLocaleString()}đ
                  </p>

                  <div className="flex gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      className="flex flex-1 items-center justify-center gap-1 rounded bg-blue-50 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100"
                    >
                      <ShoppingCart size={16} /> Xem
                    </Link>
                    <button
                      onClick={() => handleRemoveFavorite(product.id)}
                      className="flex items-center justify-center rounded bg-gray-100 px-3 py-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      title="Xóa khỏi yêu thích"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FavoriteList;
