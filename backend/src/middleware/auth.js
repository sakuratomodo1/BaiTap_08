require("dotenv").config();
const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  try {
    // Chỉ cần check token, không cần check whitelist nữa
    if (req?.headers?.authorization?.split(" ")?.[1]) {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
      };
      return next();
    } else {
      return res.status(401).json({
        EC: 1,
        EM: "Bạn chưa truyền Access Token ở header",
        DT: "",
      });
    }
  } catch (error) {
    return res.status(401).json({
      EC: 2,
      EM: "Token bị hết hạn hoặc không hợp lệ",
      DT: "",
    });
  }
};

module.exports = auth;