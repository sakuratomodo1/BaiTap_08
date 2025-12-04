import { useEffect, useState } from "react";
import { getOrderHistory } from "../services/apiService";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      let res = await getOrderHistory();
      if (res && res.EC === 0) {
        setOrders(res.DT);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "text-yellow-600 bg-yellow-100";
      case "PAID":
        return "text-blue-600 bg-blue-100";
      case "SHIPPED":
        return "text-green-600 bg-green-100";
      case "CANCELLED":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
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
      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-gray-800">
        <Package /> Lịch sử đơn hàng
      </h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-12">
          <p className="mb-4 text-gray-500">Bạn chưa có đơn hàng nào.</p>
          <Link
            to="/"
            className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
            >
              {/* Header Đơn hàng */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 bg-gray-50 px-6 py-4">
                <div>
                  <p className="text-sm text-gray-500">
                    Mã đơn hàng:{" "}
                    <span className="font-mono font-bold text-gray-800">
                      #{order.id}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Ngày đặt:{" "}
                    {new Date(order.createdAt).toLocaleDateString("vi-VN")}{" "}
                    {new Date(order.createdAt).toLocaleTimeString("vi-VN")}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(order.status)}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-bold text-blue-600">
                    {order.totalPrice?.toLocaleString()}đ
                  </span>
                </div>
              </div>

              {/* Danh sách sản phẩm trong đơn */}
              <div className="p-6">
                {order.orderDetails &&
                  order.orderDetails.map((detail) => (
                    <div
                      key={detail.id}
                      className="mb-4 flex items-center gap-4 last:mb-0"
                    >
                      <img
                        src={
                          detail.product?.image ||
                          "https://via.placeholder.com/80"
                        }
                        alt={detail.product?.name}
                        className="h-16 w-16 rounded border border-gray-100 object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800">
                          {detail.product?.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          x{detail.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">
                        {detail.price?.toLocaleString()}đ
                      </span>
                    </div>
                  ))}
              </div>

              {/* Footer Đơn hàng (Địa chỉ) */}
              <div className="border-t border-gray-100 bg-gray-50 px-6 py-3 text-sm text-gray-600">
                <span className="font-semibold">Giao tới:</span> {order.address}{" "}
                - {order.phone}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
