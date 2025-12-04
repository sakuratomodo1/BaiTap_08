import { useEffect, useState } from "react";
import {
  getComments,
  createComment,
  deleteComment,
  updateComment,
} from "../services/apiService";
import { toast } from "react-hot-toast";
import { User, Send, Trash2, Edit2, X, Check } from "lucide-react";

const CommentSection = ({ productId, currentUser }) => {
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // State cho form
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");

  // Thêm log này vào trước đoạn return hoặc trong map
  comments.map((comment) => {
    console.log("Check ID:", currentUser?.id, comment.userId, comment.userID, comment.user_id);
    // ...
  })

  useEffect(() => {
    if (productId) {
      fetchComments(1);
    }
  }, [productId]);

  const fetchComments = async (currentPage) => {
    setIsLoading(true);
    try {
      let res = await getComments(productId, currentPage);
      if (res && res.EC === 0) {
        setComments(res.DT.comments);
        setTotal(res.DT.total);
        setTotalPages(res.DT.totalPages);
        setPage(res.DT.currentPage);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!currentUser) return toast.error("Vui lòng đăng nhập để bình luận.");
    if (!newComment.trim()) return;

    try {
      let res = await createComment(newComment, productId);
      if (res && res.EC === 0) {
        toast.success("Đã gửi bình luận!");
        setNewComment("");
        fetchComments(1); // Load lại trang 1 để thấy comment mới nhất
      } else {
        toast.error(res.EM);
      }
    } catch (error) {
      toast.error("Lỗi kết nối.");
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm("Bạn có chắc muốn xóa bình luận này?")) return;
    try {
      let res = await deleteComment(commentId);
      if (res && res.EC === 0) {
        toast.success("Đã xóa bình luận.");
        fetchComments(page);
      } else {
        toast.error(res.EM);
      }
    } catch (error) {
      toast.error("Lỗi xóa bình luận.");
    }
  };

  const startEdit = (comment) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent("");
  };

  const handleUpdate = async (commentId) => {
    if (!editContent.trim()) return;
    try {
      let res = await updateComment(commentId, editContent);
      if (res && res.EC === 0) {
        toast.success("Đã cập nhật bình luận.");
        setEditingId(null);
        fetchComments(page);
      } else {
        toast.error(res.EM);
      }
    } catch (error) {
      toast.error("Lỗi cập nhật.");
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchComments(newPage);
    }
  };

  return (
    <div className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <h3 className="mb-6 border-b pb-2 text-xl font-bold text-gray-800">
        Đánh giá & Bình luận ({total})
      </h3>

      {/* Input Form */}
      <div className="mb-8 flex gap-4">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-200">
          <User size={20} className="text-gray-500" />
        </div>
        <form onSubmit={handlePostComment} className="w-full">
          <div className="relative">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={
                currentUser
                  ? "Chia sẻ cảm nghĩ của bạn về sản phẩm..."
                  : "Vui lòng đăng nhập để bình luận"
              }
              disabled={!currentUser}
              className="w-full rounded-lg border border-gray-300 p-3 pr-12 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50"
              rows="3"
            ></textarea>
            <button
              type="submit"
              disabled={!currentUser || !newComment.trim()}
              className="absolute bottom-3 right-3 rounded-full bg-blue-600 p-2 text-white transition hover:bg-blue-700 disabled:bg-gray-300"
            >
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>

      {/* Comment List */}
      <div className="space-y-6">
        {isLoading ? (
          <p className="text-center text-gray-500">Đang tải bình luận...</p>
        ) : comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
                {comment.user?.name ? comment.user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">
                    {comment.user?.name || "Người dùng ẩn danh"}
                    {currentUser?.id === comment.userId && (
                      <span className="ml-2 rounded bg-gray-100 px-2 py-0.5 text-xs font-normal text-gray-500">
                        Bạn
                      </span>
                    )}
                  </h4>
                  <span className="text-xs text-gray-400">
                    {new Date(comment.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>

                {/* Edit Mode vs View Mode */}
                {editingId === comment.id ? (
                  <div className="mt-2">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full rounded border p-2 text-sm"
                      rows="2"
                    ></textarea>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleUpdate(comment.id)}
                        className="flex items-center gap-1 rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
                      >
                        <Check size={12} /> Lưu
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="flex items-center gap-1 rounded bg-gray-200 px-3 py-1 text-xs text-gray-700 hover:bg-gray-300"
                      >
                        <X size={12} /> Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-gray-700">{comment.content}</p>
                )}

                {/* Actions (Edit/Delete) - Chỉ hiện nếu là chính chủ hoặc Admin */}
                {currentUser &&
                  (currentUser.id === comment.userId || currentUser.role === "Admin") &&
                  editingId !== comment.id && (
                    <div className="mt-2 flex gap-3">
                      <button
                        onClick={() => startEdit(comment)}
                        className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-blue-600"
                      >
                        <Edit2 size={12} /> Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-600"
                      >
                        <Trash2 size={12} /> Xóa
                      </button>
                    </div>
                  )}
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-center text-gray-500">
            Chưa có bình luận nào. Hãy là người đầu tiên!
          </p>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="rounded border px-3 py-1 text-sm disabled:opacity-50"
          >
            Trước
          </button>
          <span className="flex items-center px-2 text-sm text-gray-600">
            Trang {page} / {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className="rounded border px-3 py-1 text-sm disabled:opacity-50"
          >
            Sau
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentSection;