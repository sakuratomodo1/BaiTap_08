import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  getProductDetail,
  toggleFavorite,
  createOrder,
} from "../services/apiService";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx"; // Import useCart
import { toast } from "react-hot-toast";
import {
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Star,
  ShieldCheck,
  Truck,
  RefreshCw,
  Share2,
} from "lucide-react";

// Import Component Comment
import CommentSection from "../components/CommentSection";

const ProductDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart(); // Lấy hàm addToCart từ Context
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchDetail = async () => {
    setIsLoading(true);
    try {
      let res = await getProductDetail(id);
      if (res && res.EC === 0) {
        setProduct(res.DT.product);
        setIsLiked(res.DT.product.isLiked);
        setRelatedProducts(res.DT.relatedProducts || []);
      } else {
        toast.error(res.EM || "Không tìm thấy sản phẩm");
        navigate("/");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuantityChange = (type) => {
    if (type === "minus") {
      if (quantity > 1) setQuantity(quantity - 1);
    } else {
      setQuantity(quantity + 1);
    }
  };

  // --- HÀM THÊM VÀO GIỎ HÀNG ---
  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity); // Gọi hàm từ Context
    toast.success(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
  };

  const handleToggleFavorite = async () => {
    if (!user) return toast.error("Vui lòng đăng nhập để thích sản phẩm!");
    let res = await toggleFavorite(product.id);
    if (res && res.EC === 0) {
      setIsLiked(!isLiked);
      toast.success(res.EM);
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để mua hàng!");
      return navigate("/login");
    }
    // Logic mua ngay (hoặc thêm vào giỏ rồi chuyển hướng sang thanh toán)
    const payload = {
      items: [{ productId: product.id, quantity: quantity }],
      address: user.address || "Địa chỉ mặc định",
      phone: user.phone || "0999999999",
      paymentMethod: "COD",
      totalPrice: product.price * quantity,
    };

    try {
      let res = await createOrder(payload);
      if (res && res.EC === 0) {
        toast.success("Đặt hàng thành công!");
      } else {
        toast.error(res.EM);
      }
    } catch (error) {
      console.log(error);
      toast.error("Lỗi kết nối server");
    }
  };

  if (isLoading)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );

  if (!product) return null;

  const discountPercentage = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100,
      )
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto max-w-6xl px-4">
        {/* --- SECTION 1: PRODUCT INFO --- */}
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
            {/* Ảnh sản phẩm */}
            <div className="flex flex-col items-center justify-center border-b border-gray-100 bg-white p-6 md:border-r md:border-b-0">
              <div className="group relative aspect-square w-full max-w-md overflow-hidden rounded-lg">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {discountPercentage > 0 && (
                  <span className="absolute top-4 left-4 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white shadow-md">
                    -{discountPercentage}%
                  </span>
                )}
              </div>
            </div>

            {/* Chi tiết bên phải */}
            <div className="flex flex-col p-8">
              <div className="mb-4">
                <div className="flex items-start justify-between">
                  <h1 className="mb-2 text-3xl leading-tight font-bold text-gray-800">
                    {product.name}
                  </h1>
                  <button className="text-gray-400 hover:text-gray-600">
                    <Share2 size={20} />
                  </button>
                </div>
                {/* Rating... */}
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center text-yellow-400">
                    <span className="mr-1 font-bold text-black">4.9</span>
                    <Star size={14} fill="currentColor" />
                  </div>
                  <span className="h-4 w-px bg-gray-300"></span>
                  <span>
                    Đã bán:{" "}
                    <span className="font-semibold text-gray-700">
                      {product.sold || 100}+
                    </span>
                  </span>
                  <span className="h-4 w-px bg-gray-300"></span>
                  <span className="font-medium text-green-600">Còn hàng</span>
                </div>
              </div>

              {/* Giá */}
              <div className="mb-6 rounded-lg bg-gray-50 p-4">
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-red-600">
                    {product.price?.toLocaleString()}đ
                  </span>
                  {product.originalPrice && (
                    <span className="mb-1 text-xl text-gray-400 line-through">
                      {product.originalPrice.toLocaleString()}đ
                    </span>
                  )}
                </div>
              </div>

              {/* Mô tả ngắn */}
              <p className="mb-6 line-clamp-3 text-gray-600">
                {product.description || "Sản phẩm chất lượng cao..."}
              </p>

              {/* Actions */}
              <div className="mt-auto space-y-6">
                {/* Số lượng */}
                <div className="flex items-center gap-4">
                  <span className="font-medium text-gray-700">Số lượng:</span>
                  <div className="flex items-center rounded-lg border border-gray-300">
                    <button
                      onClick={() => handleQuantityChange("minus")}
                      className="p-2 text-gray-600 hover:bg-gray-100"
                    >
                      <Minus size={16} />
                    </button>
                    <input
                      type="text"
                      value={quantity}
                      readOnly
                      className="w-12 border-x border-gray-300 py-1 text-center font-medium text-gray-700 outline-none"
                    />
                    <button
                      onClick={() => handleQuantityChange("plus")}
                      className="p-2 text-gray-600 hover:bg-gray-100"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <span className="text-sm text-gray-500">
                    {product.stock} có sẵn
                  </span>
                </div>

                {/* Các nút bấm */}
                <div className="flex gap-4">
                  <button
                    onClick={handleAddToCart}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-blue-600 py-3 font-bold text-blue-600 transition hover:bg-blue-50"
                  >
                    <ShoppingCart size={20} />
                    Thêm vào giỏ
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 rounded-lg bg-blue-600 py-3 font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
                  >
                    Mua Ngay
                  </button>
                  <button
                    onClick={handleToggleFavorite}
                    className={`rounded-lg border-2 p-3 transition ${isLiked ? "border-red-500 bg-red-50 text-red-500" : "border-gray-300 text-gray-400 hover:border-red-500 hover:text-red-500"}`}
                  >
                    <Heart size={24} fill={isLiked ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>

              {/* Policy Icons */}
              <div className="mt-8 grid grid-cols-3 gap-2 border-t pt-6">
                {/* ... (Giữ nguyên phần icon policy) */}
                <div className="flex flex-col items-center gap-2 text-center">
                  <ShieldCheck size={20} className="text-blue-600" />
                  <span className="text-xs">Chính hãng 100%</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-center">
                  <Truck size={20} className="text-green-600" />
                  <span className="text-xs">Freeship</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-center">
                  <RefreshCw size={20} className="text-orange-600" />
                  <span className="text-xs">Đổi trả 7 ngày</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- SECTION 2: DESCRIPTION --- */}
        <div className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 border-b pb-2 text-xl font-bold text-gray-800">
            Mô tả sản phẩm
          </h3>
          <div className="leading-relaxed whitespace-pre-line text-gray-600">
            {product.description || "Đang cập nhật..."}
          </div>
        </div>

        {/* --- SECTION 3: COMMENT --- */}
        <CommentSection productId={product.id} currentUser={user} />

        {/* --- SECTION 4: RELATED PRODUCTS --- */}
        {relatedProducts.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-6 border-b pb-2 text-2xl font-bold text-gray-800">
              Sản phẩm liên quan
            </h3>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
              {relatedProducts.map((item) => (
                <Link
                  to={`/product/${item.id}`}
                  key={item.id}
                  className="group block overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* ... (Code render thẻ sản phẩm giữ nguyên) */}
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <h4 className="truncate font-medium">{item.name}</h4>
                    <span className="font-bold text-red-600">
                      {item.price.toLocaleString()}đ
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
