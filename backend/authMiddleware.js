const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'vnpt-5g-kien-an-secret-key';

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'] || '';
  const [scheme, token] = authHeader.trim().split(/\s+/);

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục!' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn!' });
    }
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