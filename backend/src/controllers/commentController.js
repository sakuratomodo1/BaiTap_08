const commentService = require("../services/commentService");

// 1. Tạo bình luận
const handleCreateComment = async (req, res) => {
  try {
    const { content, productId } = req.body;

    // Lấy userId từ token đã giải mã (do middleware 'auth' xử lý)
    const userId = req.user.id;

    if (!content || !productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Thiếu thông tin bắt buộc (content, productId).",
        DT: "",
      });
    }

    const data = await commentService.createCommentService(content, userId, productId);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server create comment",
      DT: "",
    });
  }
};

// 2. Lấy danh sách bình luận theo Product ID
const handleGetComments = async (req, res) => {
  try {
    const { productId } = req.params; // Lấy từ URL: /comments/:productId
    const { page, limit } = req.query; // Lấy từ query params: ?page=1&limit=5

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Thiếu productId.",
        DT: "",
      });
    }

    const data = await commentService.getCommentsByProductIdService(productId, page, limit);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server get comments",
      DT: "",
    });
  }
};

// 3. Cập nhật bình luận
const handleUpdateComment = async (req, res) => {
  try {
    const { id } = req.params; // Lấy commentId từ URL
    const { content } = req.body; // Nội dung mới
    const userId = req.user.id; // Người đang thực hiện request

    if (!content) {
      return res.status(400).json({
        EC: 1,
        EM: "Nội dung bình luận không được để trống.",
        DT: "",
      });
    }

    const data = await commentService.updateCommentService(id, content, userId);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server update comment",
      DT: "",
    });
  }
};

// 4. Xóa bình luận
const handleDeleteComment = async (req, res) => {
  try {
    const { id } = req.params; // commentId
    const userId = req.user.id;
    const userRole = req.user.role; // Để check quyền Admin trong service

    const data = await commentService.deleteCommentService(id, userId, userRole);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server delete comment",
      DT: "",
    });
  }
};

// 5. Đếm số lượng bình luận
const handleCountComments = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Thiếu productId.",
        DT: "",
      });
    }

    const data = await commentService.countCommentsByProductIdService(productId);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server count comments",
      DT: "",
    });
  }
};

module.exports = {
  handleCreateComment,
  handleGetComments,
  handleUpdateComment,
  handleDeleteComment,
  handleCountComments
};