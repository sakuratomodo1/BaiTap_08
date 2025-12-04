const { createOrderService, getOrdersByUserService } = require("../services/orderService");

const createOrder = async (req, res) => {
  try {
    // Lấy thông tin từ Body
    const { items, address, phone, paymentMethod } = req.body;

    // Lấy ID người dùng từ Token (được Auth Middleware đảm bảo)
    const userId = req.user.id;

    // Validate
    if (!items || items.length === 0) {
      return res.status(200).json({ EC: 1, EM: "Giỏ hàng trống!" });
    }
    if (!address || !phone) {
      return res
        .status(200)
        .json({ EC: 1, EM: "Vui lòng nhập địa chỉ và số điện thoại!" });
    }

    const data = await createOrderService({
      userId,
      items, // Mảng [{ productId, quantity }]
      address,
      phone,
      paymentMethod,
    });

    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Lỗi hệ thống" });
  }
};

// --- HÀM MỚI ---
const handleGetOrdersByUser = async (req, res) => {
  try {
    const userId = req.user.id; // Lấy ID từ Token
    const data = await getOrdersByUserService(userId);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ EC: -1, EM: "Lỗi hệ thống" });
  }
};

module.exports = {
  createOrder,
  handleGetOrdersByUser,
};
