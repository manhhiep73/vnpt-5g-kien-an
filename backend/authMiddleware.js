const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục!' });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Phiên đăng nhập không hợp lệ!' });
    req.user = decoded;
    next();
  });
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Từ chối truy cập: Bạn không có quyền thực hiện chức năng này!' });
    }
    next();
  };
};

module.exports = { verifyToken, requireRole };