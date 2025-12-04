import React from 'react';
import { Facebook, Instagram, Twitter, MapPin, Phone, Mail, Send } from 'lucide-react';

const Footer = () => {
  return (
    // Đã giảm pt-16 xuống pt-10 cho gọn hơn
    <footer className="bg-gray-900 text-gray-300 pt-10 pb-6 font-sans border-t-4 border-blue-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">

          {/* Cột 1: Brand */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white tracking-wider">MYSHOP</h3>
            <p className="text-sm leading-relaxed text-gray-400">
              Trao chất lượng - Nhận niềm tin.
              Hệ thống thời trang nam nữ chính hãng hàng đầu Việt Nam.
            </p>
            <div className="flex space-x-4">
              {/* Đồng bộ màu hover với Header (blue-500) */}
              <a href="#" className="hover:text-blue-500 transition-colors"><Facebook size={20} /></a>
              <a href="#" className="hover:text-blue-500 transition-colors"><Instagram size={20} /></a>
              <a href="#" className="hover:text-blue-500 transition-colors"><Twitter size={20} /></a>
            </div>
          </div>

          {/* Cột 2: Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Về Chúng Tôi</h4>
            <ul className="space-y-2 text-sm">
              {['Câu chuyện thương hiệu', 'Tuyển dụng', 'Hệ thống cửa hàng'].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-blue-500 transition-colors hover:translate-x-1 inline-block duration-200">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 3: Hỗ trợ */}
          <div>
            <h4 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Hỗ Trợ</h4>
            <ul className="space-y-2 text-sm">
              {['Hướng dẫn mua hàng', 'Chính sách đổi trả', 'Bảo mật thông tin'].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-blue-500 transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 4: Liên hệ */}
          <div>
            <h4 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Liên Hệ</h4>
            <ul className="space-y-3 text-sm mb-4">
              <li className="flex items-start">
                <MapPin size={16} className="mr-2 mt-1 text-blue-500" />
                <span>1 Võ Văn Ngân, TP. Thủ Đức</span>
              </li>
              <li className="flex items-center">
                <Phone size={16} className="mr-2 text-blue-500" />
                <span>1900 123 456</span>
              </li>
              <li className="flex items-center">
                <Mail size={16} className="mr-2 text-blue-500" />
                <span>support@myshop.com</span>
              </li>
            </ul>

            {/* Form Input đồng bộ màu nút với Header */}
            <div className="relative">
              <input
                type="text"
                placeholder="Email..."
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:outline-none focus:border-blue-500 text-sm"
              />
              <button className="absolute right-1 top-1 bg-blue-600 p-1.5 rounded hover:bg-blue-700 transition-colors text-white">
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 pt-6 text-center">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} MyShop. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;