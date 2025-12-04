import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import Cart from "../components/Cart.jsx"; // Import UI Giỏ hàng
import { useCart } from "../context/CartContext.jsx"; // Import Logic Giỏ hàng
import { X } from "lucide-react";

function MainLayout() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();

  // Đóng giỏ hàng khi chuyển trang
  useEffect(() => {
    setIsCartOpen(false);
  }, [location]);

  // Lấy hàm xử lý từ Context
  const { cartItems, removeItem, updateQuantity, checkout } = useCart();

  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50">
      {/* Truyền hàm mở giỏ hàng xuống Header */}
      <Header onOpenCart={() => setIsCartOpen(true)} />

      <main className="container mx-auto flex-grow px-4 py-8">
        <Outlet />
      </main>

      <Footer />

      {/* --- CART MODAL OVERLAY --- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Lớp nền tối (Click vào để đóng) */}
          <div
            className="animate-fade-in absolute inset-0 bg-black/50 transition-opacity"
            onClick={() => setIsCartOpen(false)}
          ></div>

          {/* Panel Giỏ hàng (Trượt từ phải sang) */}
          <div className="animate-slide-in-right relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            {/* Nút Đóng (X) */}
            <button
              onClick={() => setIsCartOpen(false)}
              className="absolute top-4 right-4 z-50 rounded-full bg-gray-100 p-2 text-gray-600 transition-colors hover:bg-gray-200"
            >
              <X size={20} />
            </button>

            {/* Component Cart */}
            <div className="h-full px-2 pt-12 pb-4">
              <Cart
                items={cartItems}
                onRemoveItem={removeItem}
                onUpdateQuantity={updateQuantity}
                onCheckout={(selectedItems) =>
                  checkout(selectedItems, () => setIsCartOpen(false))
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MainLayout;
