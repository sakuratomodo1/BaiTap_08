import { useState } from 'react';
import Button from './Button';
import Card from './Card';
import Modal from './Modal';

const Cart = ({ items = [], onRemoveItem, onUpdateQuantity, onCheckout }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  // --- FIX: TÍNH TOÁN TRỰC TIẾP (Derived State) ---
  // Thay vì dùng useEffect để sync, ta lọc trực tiếp mỗi lần render.
  // validSelectedIds sẽ luôn luôn đúng mà không cần setState.
  const validSelectedIds = selectedIds.filter(id => items.some(item => item.id === id));

  // --- LOGIC 2: Xử lý Checkbox ---
  const handleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(itemId => itemId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(items.map(item => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  // --- LOGIC 3: Xử lý Xóa ---
  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setModalOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      onRemoveItem(deleteId);
      // Vẫn giữ dòng này để UX mượt hơn (bỏ check ngay khi xóa)
      setSelectedIds(selectedIds.filter(id => id !== deleteId));
      setModalOpen(false);
      setDeleteId(null);
    }
  };

  // --- LOGIC 4: Tính toán hiển thị ---
  const selectedItems = items.filter(item => validSelectedIds.includes(item.id));
  const total = selectedItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  if (items.length === 0) {
    return (
      <div className="p-10 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 mx-4 my-4">
        {/* ... (giữ nguyên icon/text empty) ... */}
        <p className="text-gray-500 font-medium">Giỏ hàng trống trơn!</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-xl rounded-xl flex flex-col h-full max-h-[85vh] font-sans">

      {/* HEADER */}
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-xl z-10">
        <h2 className="text-xl font-bold text-gray-800">Giỏ hàng <span className="text-gray-500 font-normal text-base">({items.length})</span></h2>
        <label className="text-sm font-medium text-blue-600 cursor-pointer flex items-center gap-2 hover:bg-blue-50 px-2 py-1 rounded transition-colors">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            checked={items.length > 0 && validSelectedIds.length === items.length}
            onChange={handleSelectAll}
          />
          Chọn tất cả
        </label>
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {items.map(item => (
          <Card key={item.id} className="flex gap-4 group hover:shadow-md transition-shadow duration-200 border-none !bg-white">
            <div className="flex items-center justify-center pt-1">
              <input
                type="checkbox"
                // Ở đây dùng selectedIds gốc hay validSelectedIds đều được vì item.id chắc chắn tồn tại
                checked={selectedIds.includes(item.id)}
                onChange={() => handleSelect(item.id)}
                className="w-5 h-5 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            <div className="h-20 w-20 flex-shrink-0 border border-gray-100 rounded-lg overflow-hidden bg-gray-100 relative">
              <img src={item.image || `https://via.placeholder.com/150`} alt={item.name} className="h-full w-full object-cover mix-blend-multiply" />
            </div>

            <div className="flex-1 flex flex-col justify-between py-0.5">
              <div className="flex justify-between items-start gap-2">
                <h4 className="font-semibold text-gray-800 line-clamp-2 text-sm">{item.name}</h4>
                <p className="font-bold text-blue-600">${item.price.toLocaleString()}</p>
              </div>

              <div className="flex justify-between items-end mt-2">
                <div className="flex items-center border border-gray-200 rounded-full w-fit px-2 py-1 space-x-2">
                  <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} className="cursor-pointer w-6 h-6 flex items-center justify-center rounded-full bg-gray-100">-</button>
                  <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
                  <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="cursor-pointer w-6 h-6 flex items-center justify-center rounded-full bg-gray-100">+</button>
                </div>
                <button onClick={() => handleDeleteClick(item.id)} className="cursor-pointer text-gray-400 hover:text-red-500">Xóa</button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* FOOTER */}
      <div className="p-4 border-t border-gray-200 bg-white rounded-b-xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
        <div className="flex justify-between items-end mb-4">
          <div>
            <span className="text-gray-500 text-sm block mb-1">Đã chọn:</span>
            <span className="font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded text-sm">{validSelectedIds.length} sản phẩm</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-400 uppercase font-semibold tracking-wide">Tổng thanh toán</span>
            <div className="text-2xl font-extrabold text-blue-600 leading-none mt-1">
              ${total.toLocaleString()}
            </div>
          </div>
        </div>

        <Button
          onClick={() => onCheckout(selectedItems)}
          variant="primary"
          className={`cursor-pointer w-full py-3.5 text-lg font-bold shadow-blue-200 shadow-lg flex justify-center items-center gap-2 ${validSelectedIds.length === 0 ? 'opacity-50 grayscale cursor-not-allowed shadow-none' : ''}`}
          disabled={validSelectedIds.length === 0}
        >
          <span>Thanh toán ngay</span>
          {validSelectedIds.length > 0 && (
            <span className="bg-white/20 px-2 py-0.5 rounded text-sm font-normal">
              ${total.toLocaleString()}
            </span>
          )}
        </Button>
      </div>

      <Modal isOpen={isModalOpen} title="Xóa sản phẩm?" onCancel={() => setModalOpen(false)} onConfirm={confirmDelete}>
        <p className="text-gray-600">Bạn có chắc chắn muốn bỏ sản phẩm này ra khỏi giỏ hàng không?</p>
      </Modal>
    </div>
  );
};

export default Cart;