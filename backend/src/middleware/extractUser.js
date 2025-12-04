const jwt = require("jsonwebtoken");
require("dotenv").config();

const extractUser = (req, res, next) => {
  if (req.headers && req.headers.authorization) {
    const token = req.headers.authorization.split(" ")[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // Gán user vào request nếu token hợp lệ
    } catch (error) {
      // Nếu lỗi token (hết hạn/sai), cứ cho qua (req.user sẽ là undefined)
      console.log("Token invalid or expired (Optional Auth)");
    }
  }
  next();
};

module.exports = extractUser;