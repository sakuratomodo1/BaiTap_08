"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      // 1. Quan hệ: Sản phẩm thuộc về 1 Danh mục (MỚI)
      // Dùng 'as: categoryData' để sau này include lấy tên dễ dàng
      Product.belongsTo(models.Category, { foreignKey: "categoryId", as: "categoryData" });

      // 2. Quan hệ: Sản phẩm có nhiều Bình luận
      Product.hasMany(models.Comment, { foreignKey: "productId", as: "comments" });

      // 3. Quan hệ: Sản phẩm được nhiều người Yêu thích
      Product.hasMany(models.Favorite, { foreignKey: "productId", as: "favorites" });
      Product.hasMany(models.OrderDetail, { foreignKey: "productId", as: "orderDetails" });
    }
  }

  Product.init(
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      originalPrice: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      // --- THAY ĐỔI QUAN TRỌNG Ở ĐÂY ---
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false, // Bắt buộc phải chọn danh mục
      },
      // ---------------------------------
      image: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      views: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      sold: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      stock: {
        type: DataTypes.INTEGER,
        defaultValue: 100,
      },
    },
    {
      sequelize,
      modelName: "Product",
      tableName: "products",
    }
  );

  return Product;
};