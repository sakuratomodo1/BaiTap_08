"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Comment extends Model {
    static associate(models) {
      // Comment thuộc về 1 User
      Comment.belongsTo(models.User, { foreignKey: "userId", as: "user" });

      // Comment thuộc về 1 Product
      Comment.belongsTo(models.Product, { foreignKey: "productId", as: "product" });
    }
  }

  Comment.init(
    {
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      // userId và productId sẽ được Sequelize tự động thêm 
      // khi chạy migration hoặc sync, nhưng khai báo ở đây cũng tốt cho rõ ràng
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      }
    },
    {
      sequelize,
      modelName: "Comment",
      tableName: "comments",
    }
  );

  return Comment;
};