const db = require("../models/index");

const createOrderService = async (data) => {
  const transaction = await db.sequelize.transaction();
  try {
    let calculatedTotalPrice = 0; // Tính lại tổng tiền từ DB cho chắc ăn

    // 1. Tạo Đơn hàng trước (Status PENDING)
    const newOrder = await db.Order.create({
      userId: data.userId,
      address: data.address,
      phone: data.phone,
      paymentMethod: data.paymentMethod,
      totalPrice: 0, // Tạm thời để 0, update sau khi tính xong
      status: "PENDING"
    }, { transaction });

    // 2. Duyệt qua từng sản phẩm để check kho và lấy giá chuẩn
    for (const item of data.items) {
      const product = await db.Product.findByPk(item.productId, { transaction });

      // Check 1: Sản phẩm có tồn tại không?
      if (!product) {
        throw new Error(`Sản phẩm ID ${item.productId} không tồn tại`);
      }

      // Check 2: Đủ hàng tồn kho không?
      if (product.stock < item.quantity) {
        throw new Error(`Sản phẩm ${product.name} chỉ còn ${product.stock}, không đủ bán ${item.quantity}`);
      }

      // 3. Tạo OrderDetail (Lấy giá từ DB Product, KHÔNG lấy từ Client gửi lên)
      await db.OrderDetail.create({
        orderId: newOrder.id,
        productId: item.productId,
        price: product.price, // <--- AN TOÀN TUYỆT ĐỐI
        quantity: item.quantity
      }, { transaction });

      // 4. Update Product (Trừ kho, Tăng sold)
      product.sold += item.quantity;
      product.stock -= item.quantity;
      await product.save({ transaction });

      // Cộng dồn tổng tiền
      calculatedTotalPrice += product.price * item.quantity;
    }

    // 5. Cập nhật lại tổng tiền chính xác cho Order
    newOrder.totalPrice = calculatedTotalPrice;
    await newOrder.save({ transaction });

    await transaction.commit();
    return { EC: 0, EM: "Đặt hàng thành công", DT: newOrder };

  } catch (error) {
    await transaction.rollback();
    console.log(error);
    // Trả về thông báo lỗi cụ thể (ví dụ: Không đủ hàng)
    return { EC: 1, EM: error.message || "Lỗi tạo đơn hàng", DT: "" };
  }
};

const getOrdersByUserService = async (userId) => {
  try {
    const orders = await db.Order.findAll({
      where: { userId: userId },
      order: [["createdAt", "DESC"]], // Đơn mới nhất lên đầu
      include: [
        {
          model: db.OrderDetail,
          as: "orderDetails", // Phải khớp với alias trong model Order
          include: [
            {
              model: db.Product,
              as: "product", // Phải khớp với alias trong model OrderDetail
              attributes: ["id", "name", "image"], // Chỉ lấy tên và ảnh
            },
          ],
        },
      ],
    });

    return {
      EC: 0,
      EM: "Lấy lịch sử đơn hàng thành công",
      DT: orders,
    };
  } catch (error) {
    console.log(error);
    return { EC: -1, EM: "Lỗi lấy danh sách đơn hàng", DT: [] };
  }
};

module.exports = {
  createOrderService,
  getOrdersByUserService,
};
