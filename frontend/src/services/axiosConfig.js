import axios from "axios";
import { toast } from "react-toastify";

const instance = axios.create({
  baseURL: "http://localhost:8080/v1/api/"
});

// Gắn Token vào Header cho mọi request
instance.interceptors.request.use(
  function (config) {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

// Xử lý Response trả về
instance.interceptors.response.use(
  function (response) {
    // Backend trả về: { EC, EM, DT }
    return response.data;
  },
  function (error) {
    const status = error && error.response && error.response.status;
    if (status === 401 || status === 403) {
      toast.error("Phiên đăng nhập hết hạn hoặc không có quyền!");
      // Có thể force logout tại đây
    }
    return Promise.reject(error);
  },
);

export default instance;
