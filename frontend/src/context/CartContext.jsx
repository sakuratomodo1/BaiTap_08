import { createContext, useState, useContext, useEffect } from "react";
import { toast } from "react-hot-toast";
import { createOrder } from "../services/apiService"; // 1. Import API
import { useAuth } from "./AuthContext"; // 2. Import Auth để lấy thông tin user

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth(); // Lấy user hiện tại

  // Khởi tạo giỏ hàng từ LocalStorage
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("cartItems");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Sync với LocalStorage
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // --- CÁC HÀM CƠ BẢN (Giữ nguyên) ---
  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      } else {
        return [...prevItems, { ...product, quantity: quantity }];
      }
    });
  };

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) return;
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item,
      ),
    );
  };

  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  // --- HÀM THANH TOÁN (LOGIC MỚI) ---
  const checkout = async (selectedItems, closeCartModal) => {
    // 1. Kiểm tra đăng nhập
    if (!user) {
      toast.error("Vui lòng đăng nhập để thanh toán!");
      return;
    }

    // 2. Kiểm tra sản phẩm
    if (!selectedItems || selectedItems.length === 0) {
      toast.error("Vui lòng chọn sản phẩm để thanh toán.");
      return;
    }

    // 3. Chuẩn bị dữ liệu gửi lên Server (Payload)
    // Vì làm basic nên nếu user chưa có địa chỉ/sđt, ta dùng tạm chuỗi mặc định
    const payload = {
      items: selectedItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      address: user.address || "Địa chỉ mặc định (Chưa cập nhật)",
      phone: user.phone || "0909000000",
      paymentMethod: "COD", // Mặc định thanh toán khi nhận hàng
    };

    try {
      // 4. Gọi API
      const res = await createOrder(payload);

      if (res && res.EC === 0) {
        toast.success("🎉 Đặt hàng thành công!");

        // 5. Xóa các món đã mua khỏi giỏ hàng (giữ lại các món chưa chọn)
        const boughtIds = selectedItems.map((item) => item.id);
        setCartItems((prev) =>
          prev.filter((item) => !boughtIds.includes(item.id)),
        );

        // 6. Đóng Modal
        if (closeCartModal) closeCartModal();
      } else {
        // Backend trả về lỗi (ví dụ: hết hàng, thiếu thông tin)
        toast.error(res.EM || "Đặt hàng thất bại.");
      }
    } catch (error) {
      console.error("Lỗi thanh toán:", error);
      toast.error("Lỗi kết nối server.");
    }
  };

  const totalItemsCount = cartItems.reduce(
    (acc, item) => acc + item.quantity,
    0,
  );

  const cartContextValue = {
    cartItems,
    totalItemsCount,
    addToCart,
    updateQuantity,
    removeItem,
    checkout,
  };

  return (
    <CartContext.Provider value={cartContextValue}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
