const db = require("../models/index");
// 1. TẠO COMMENT (CREATE)
const createCommentService = async (content, userId, productId) => {
  try {
    const product = await db.Product.findByPk(productId);
    if (!product) {
      return { EC: 1, EM: "Sản phẩm không tồn tại." };
    }

    const newComment = await db.Comment.create({
      content,
      userId,
      productId,
    });

    return {
      EC: 0,
      EM: "Bình luận được tạo thành công.",
      DT: newComment,
    };
  } catch (error) {
    console.error("Lỗi tạo comment:", error);
    return { EC: -1, EM: "Lỗi server khi tạo bình luận.", DT: error };
  }
};

// 2. LẤY COMMENT THEO PRODUCT (READ)
const getCommentsByProductIdService = async (
  productId,
  page = 1,
  limit = 10,
) => {
  try {
    // Đảm bảo page và limit là số nguyên dương
    const p = Math.max(1, parseInt(page));
    const l = Math.max(1, parseInt(limit));
    const offset = (p - 1) * l;

    const { count, rows } = await db.Comment.findAndCountAll({
      where: { productId },
      limit: l,
      offset: offset,
      order: [["createdAt", "DESC"]], // Sắp xếp mới nhất lên đầu
      include: [
        {
          model: db.User,
          as: "user",
          attributes: ["id", "name", "email", "role"], // Thêm role để hiển thị cấp bậc (tùy chọn)
        },
      ],
    });

    return {
      EC: 0,
      EM: "Lấy danh sách bình luận thành công.",
      DT: {
        total: count,
        comments: rows,
        currentPage: p,
        totalPages: Math.ceil(count / l),
      },
    };
  } catch (error) {
    console.error("Lỗi lấy danh sách comment:", error);
    return { EC: -1, EM: "Lỗi server khi lấy bình luận.", DT: error };
  }
};

// 3. CẬP NHẬT COMMENT (UPDATE)
const updateCommentService = async (commentId, newContent, currentUserId) => {
  try {
    const comment = await db.Comment.findByPk(commentId);

    if (!comment) {
      return { EC: 1, EM: "Bình luận không tồn tại." };
    }

    // Kiểm tra quyền sở hữu (Chỉ người tạo mới được sửa)
    if (comment.userId !== currentUserId) {
      return { EC: 2, EM: "Bạn không có quyền sửa bình luận này." };
    }

    comment.content = newContent;
    await comment.save();

    return { EC: 0, EM: "Cập nhật bình luận thành công.", DT: comment };
  } catch (error) {
    console.error("Lỗi cập nhật comment:", error);
    return { EC: -1, EM: "Lỗi server khi cập nhật bình luận.", DT: error };
  }
};

// ----------------------------------------------------
// 4. XÓA COMMENT (DELETE) - Tích hợp phân quyền
// ----------------------------------------------------
const deleteCommentService = async (
  commentId,
  currentUserId,
  currentUserRole,
) => {
  try {
    const comment = await db.Comment.findByPk(commentId);

    if (!comment) {
      return { EC: 1, EM: "Bình luận không tồn tại." };
    }

    // Kiểm tra quyền:
    // 1. Phải là chủ sở hữu (comment.userId === currentUserId)
    // 2. HOẶC phải là Admin
    const isOwner = comment.userId === currentUserId;
    const isAdmin = currentUserRole === "Admin";

    if (!isOwner && !isAdmin) {
      // Chỉ cần kiểm tra Admin vì bạn không đề cập đến Mod trong authorize.js
      return { EC: 2, EM: "Bạn không có quyền xóa bình luận này." };
    }

    await comment.destroy();

    return { EC: 0, EM: "Xóa bình luận thành công." };
  } catch (error) {
    console.error("Lỗi xóa comment:", error);
    return { EC: -1, EM: "Lỗi server khi xóa bình luận.", DT: error };
  }
};

const countCommentsByProductIdService = async (productId) => {
  try {
    const count = await db.Comment.count({
      where: { productId },
    });

    return {
      EC: 0,
      EM: "Đếm số lượng bình luận thành công.",
      DT: count,
    };
  } catch (error) {
    console.error("Lỗi đếm comment:", error);
    return { EC: -1, EM: "Lỗi server khi đếm bình luận.", DT: error };
  }
};

module.exports = {
  createCommentService,
  getCommentsByProductIdService,
  updateCommentService,
  deleteCommentService,
  countCommentsByProductIdService,
};
