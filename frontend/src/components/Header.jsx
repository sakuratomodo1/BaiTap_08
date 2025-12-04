import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { Heart, Package } from "lucide-react";

const Header = ({ onOpenCart }) => {
  // Nhận hàm onOpenCart từ MainLayout
  const { user, logoutContext } = useAuth();
  const { totalItemsCount } = useCart(); // Lấy số lượng từ Context
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutContext();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow">
      {" "}
      {/* Sticky Header */}
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-blue-600">
          MyShop
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-4">
          {/* --- NÚT GIỎ HÀNG --- */}
          <button
            onClick={onOpenCart} // Click để mở Modal
            className="group relative rounded-full p-2 transition-colors hover:bg-gray-100"
            aria-label="Giỏ hàng"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-gray-600 transition-colors group-hover:text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>

            {/* Badge số lượng */}
            {totalItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-6 w-6 animate-bounce items-center justify-center rounded-full border-2 border-white bg-red-500 text-xs font-bold text-white">
                {totalItemsCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-4">
              <Link
                to="/favorites"
                className="group relative rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-red-500"
                title="Sản phẩm yêu thích"
              >
                <Heart size={28} />
              </Link>
              <Link
                to="/order-history"
                className="group relative rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-blue-500"
                title="Lịch sử đơn hàng"
              >
                <Package size={28} />
              </Link>
              <span className="hidden text-sm font-semibold sm:block">
                Chào, {user.name || user.email}
              </span>
              <button
                onClick={handleLogout}
                className="rounded bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link
                to="/login"
                className="rounded border border-blue-600 px-4 py-2 text-blue-600 hover:bg-blue-50"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
