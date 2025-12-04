"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      Order.belongsTo(models.User, { foreignKey: "userId", as: "user" });
      Order.hasMany(models.OrderDetail, { foreignKey: "orderId", as: "orderDetails" });
    }
  }

  Order.init(
    {
      userId: { type: DataTypes.INTEGER, allowNull: false },
      status: {
        type: DataTypes.STRING,
        defaultValue: "PENDING" // PENDING, PAID, SHIPPED, CANCELLED
      },
      totalPrice: { type: DataTypes.INTEGER, defaultValue: 0 },
      paymentMethod: { type: DataTypes.STRING, defaultValue: "COD" }, // COD, BANKING
      address: { type: DataTypes.STRING }, // Địa chỉ giao hàng
      phone: { type: DataTypes.STRING },   // SĐT người nhận
      note: { type: DataTypes.TEXT },
    },
    {
      sequelize,
      modelName: "Order",
      tableName: "orders",
    }
  );
  return Order;
};