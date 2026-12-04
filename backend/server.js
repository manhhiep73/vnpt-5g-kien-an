const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const pool = require('./db');
const { verifyToken, requireRole } = require('./authMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'vnpt-5g-kien-an-secret-key';
const VALID_REQUEST_STATUSES = ['CHO_TIEP_NHAN', 'DANG_XU_LY', 'HOAN_TAT', 'TU_CHOI'];

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const normalizeText = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const getCategoryGroup = (rawCategory = '') => {
  const norm = normalizeText(rawCategory);
  if (!norm) return '';
  if (norm.includes('combo') || norm.includes('gia dinh') || norm.includes('gia nh')) {
    return 'COMBO_GIA_DINH';
  }
  if (norm.includes('doanh nghiep') || norm.includes('doanh nghip') || norm.includes('biz') || norm.includes('kcn')) {
    return 'DOANH_NGHIEP';
  }
  if (norm.includes('home') || norm.includes('wifi') || norm.includes('mesh') || norm.includes('fiber')) {
    return 'HOME_WIFI';
  }
  if (norm.includes('di dong') || norm.includes('di ng') || norm.includes('5g') || norm.includes('vip')) {
    return 'DI_DONG_5G';
  }
  return norm;
};

const isValidPhone = (phone = '') => /^[0-9]{9,12}$/.test(String(phone).trim());

// 1. ĐĂNG KÝ & ĐĂNG NHẬP
app.post('/api/auth/register', async (req, res) => {
  const { full_name, phone, username, password, address } = req.body;
  if (!full_name || !phone || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập đủ họ tên, SĐT và mật khẩu!' });
  }
  if (!isValidPhone(phone)) {
    return res.status(400).json({ message: 'Số điện thoại không hợp lệ (9-12 chữ số)!' });
  }
  try {
    const cleanPhone = String(phone).trim();
    const cleanUsername = String(username || cleanPhone).trim();
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE phone = ? OR username = ?',
      [cleanPhone, cleanUsername]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'SĐT hoặc tên đăng nhập đã tồn tại!' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [userResult] = await pool.query(
      'INSERT INTO users (role_id, username, phone, password_hash, full_name) VALUES (3, ?, ?, ?, ?)',
      [cleanUsername, cleanPhone, password_hash, String(full_name).trim()]
    );
    await pool.query(
      'INSERT INTO customers (user_id, full_name, phone, address) VALUES (?, ?, ?, ?)',
      [userResult.insertId, String(full_name).trim(), cleanPhone, String(address || 'Kiến An, Hải Phòng').trim()]
    );
    res.status(201).json({ message: 'Đăng ký tài khoản thành công!' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi máy chủ khi đăng ký', error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập tên đăng nhập/SĐT và mật khẩu!' });
  }
  try {
    const cleanId = String(identifier).trim();
    const [rows] = await pool.query(
      'SELECT u.*, r.role_code FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ? OR u.phone = ?',
      [cleanId, cleanId]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Tài khoản hoặc mật khẩu không chính xác!' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Tài khoản hoặc mật khẩu không chính xác!' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role_code, phone: user.phone, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        phone: user.phone,
        full_name: user.full_name,
        role: user.role_code
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi đăng nhập', error: err.message });
  }
});

// 2. QUẢN LÝ GÓI CƯỚC (XEM, THÊM, SỬA, ẨN)
app.get('/api/packages', async (req, res) => {
  const { category, search } = req.query;
  try {
    let sql = 'SELECT * FROM service_packages WHERE is_active = 1';
    const params = [];

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      sql += ' AND (package_name LIKE ? OR package_code LIKE ? OR category LIKE ?)';
      params.push(q, q, q);
    }

    sql += ' ORDER BY is_featured DESC, price ASC';
    let [rows] = await pool.query(sql, params);

    if (category && category !== 'ALL') {
      const targetGroup = getCategoryGroup(category);
      const targetNorm = normalizeText(category);
      rows = rows.filter((row) => {
        const rowGroup = getCategoryGroup(row.category);
        const rowNorm = normalizeText(row.category);
        return (targetGroup && rowGroup === targetGroup) || rowNorm === targetNorm || rowNorm.includes(targetNorm);
      });
    }

    res.json(rows);
  } catch (err) {
    console.error('Lỗi lấy danh sách gói cước:', err);
    res.status(500).json({ message: 'Lỗi tải danh sách gói cước' });
  }
});

app.post('/api/packages', verifyToken, requireRole('admin'), async (req, res) => {
  const { package_code, package_name, category, price, speed_or_data, benefits, is_featured } = req.body;
  const numericPrice = Number(price);
  if (!package_code || !package_name || !category || !Number.isFinite(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ message: 'Vui lòng nhập đầy đủ mã gói, tên gói, danh mục và giá cước > 0!' });
  }
  try {
    const cleanCode = String(package_code).trim().toUpperCase();
    const [dup] = await pool.query('SELECT id FROM service_packages WHERE package_code = ?', [cleanCode]);
    if (dup.length > 0) {
      return res.status(400).json({ message: 'Mã gói cước đã tồn tại!' });
    }

    await pool.query(
      'INSERT INTO service_packages (package_code, package_name, category, price, speed_or_data, benefits, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
      [
        cleanCode,
        String(package_name).trim(),
        String(category).trim(),
        numericPrice,
        String(speed_or_data || '').trim(),
        String(benefits || '').trim(),
        is_featured ? 1 : 0
      ]
    );
    res.status(201).json({ message: 'Thêm gói cước mới thành công!' });
  } catch (err) {
    res.status(400).json({ message: 'Dữ liệu gói cước chưa hợp lệ!', error: err.message });
  }
});

app.put('/api/packages/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { package_name, category, price, speed_or_data, benefits, is_featured } = req.body;
  const numericPrice = Number(price);
  if (!package_name || !category || !Number.isFinite(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ message: 'Tên gói, danh mục và giá cước (> 0) không hợp lệ!' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE service_packages SET package_name=?, category=?, price=?, speed_or_data=?, benefits=?, is_featured=? WHERE id=?',
      [
        String(package_name).trim(),
        String(category).trim(),
        numericPrice,
        String(speed_or_data || '').trim(),
        String(benefits || '').trim(),
        is_featured ? 1 : 0,
        req.params.id
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Không tìm thấy gói cước cần cập nhật!' });
    }
    res.json({ message: 'Cập nhật gói cước thành công!' });
  } catch {
    res.status(400).json({ message: 'Lỗi cập nhật gói cước!' });
  }
});

app.delete('/api/packages/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const [result] = await pool.query('UPDATE service_packages SET is_active = 0 WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Không tìm thấy gói cước!' });
    }
    res.json({ message: 'Đã ngừng hiển thị gói cước trên trang bán hàng (vẫn giữ nguyên lịch sử yêu cầu cũ)!' });
  } catch {
    res.status(400).json({ message: 'Không thể cập nhật trạng thái gói cước này!' });
  }
});

// 3. GỬI YÊU CẦU ĐĂNG KÝ GÓI CƯỚC
app.post('/api/requests/quick', async (req, res) => {
  const { package_id, full_name, phone, install_address, note, user_id } = req.body;
  if (!package_id || !full_name || !phone || !install_address) {
    return res.status(400).json({ message: 'Vui lòng điền đủ Họ tên, SĐT và Địa chỉ!' });
  }
  if (!isValidPhone(phone)) {
    return res.status(400).json({ message: 'Số điện thoại không hợp lệ (9-12 chữ số)!' });
  }
  try {
    const [pkgRows] = await pool.query(
      'SELECT id, package_name FROM service_packages WHERE id = ? AND is_active = 1 LIMIT 1',
      [package_id]
    );
    if (pkgRows.length === 0) {
      return res.status(400).json({ message: 'Gói cước không tồn tại hoặc đã ngừng hiển thị!' });
    }

    let customer_id;
    const cleanPhone = String(phone).trim().slice(0, 15);
    const cleanName = String(full_name).trim();
    const cleanAddr = String(install_address).trim();

    const [existingCust] = await pool.query('SELECT id FROM customers WHERE phone = ? LIMIT 1', [cleanPhone]);
    if (existingCust.length > 0) {
      customer_id = existingCust[0].id;
      await pool.query('UPDATE customers SET full_name = ?, address = ? WHERE id = ?', [cleanName, cleanAddr, customer_id]);
    } else {
      const [newCust] = await pool.query(
        'INSERT INTO customers (user_id, full_name, phone, address) VALUES (?, ?, ?, ?)',
        [user_id || null, cleanName, cleanPhone, cleanAddr]
      );
      customer_id = newCust.insertId;
    }

    const request_code = 'REQ-2026-' + Math.floor(1000 + Math.random() * 9000);
    const [result] = await pool.query(
      'INSERT INTO service_requests (request_code, customer_id, package_id, install_address, note) VALUES (?, ?, ?, ?, ?)',
      [request_code, customer_id, package_id, cleanAddr, String(note || 'Gửi yêu cầu trực tuyến trên website').trim()]
    );

    await pool.query(
      'INSERT INTO request_history (request_id, actor_user_id, old_status, new_status, action_note) VALUES (?, ?, NULL, ?, ?)',
      [result.insertId, user_id || null, 'CHO_TIEP_NHAN', `${cleanName} (${cleanPhone}) gửi yêu cầu hỗ trợ gói ${pkgRows[0].package_name}`]
    );

    await pool.query(
      'INSERT INTO notifications (user_id, title, content) VALUES (1, ?, ?)',
      [`Yêu cầu mới ${request_code}`, `${cleanName} (${cleanPhone}) gửi yêu cầu tại ${cleanAddr}`]
    ).catch(() => {});

    res.status(201).json({
      message: 'Đã ghi nhận yêu cầu hỗ trợ! Việc gửi yêu cầu chưa đồng nghĩa dịch vụ đã được kích hoạt.',
      request_code
    });
  } catch (err) {
    console.error('Lỗi tạo yêu cầu:', err);
    res.status(500).json({ message: 'Lỗi tạo yêu cầu: ' + err.message });
  }
});

// 4. TRA CỨU YÊU CẦU CÔNG KHAI
app.get('/api/requests/lookup', async (req, res) => {
  const { keyword } = req.query;
  if (!keyword || !String(keyword).trim()) {
    return res.status(400).json({ message: 'Vui lòng nhập SĐT hoặc Mã yêu cầu!' });
  }
  try {
    const rawKey = String(keyword)
      .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '')
      .replace(/[–—−]/g, '-')
      .trim();

    const codeMatch = rawKey.toUpperCase().match(/REQ-[0-9]{4}-[0-9]+/);
    const cleanCode = codeMatch ? codeMatch[0] : rawKey.replace(/^#/, '').trim().toUpperCase();
    const cleanPhone = rawKey.replace(/\s+/g, '');

    const [rows] = await pool.query(`
      SELECT sr.id, sr.request_code, sr.install_address, sr.note, sr.status, sr.created_at,
             c.full_name AS customer_name, c.phone AS customer_phone,
             sp.package_name, sp.price, sp.speed_or_data, u.full_name AS staff_name
      FROM service_requests sr
      JOIN customers c ON sr.customer_id = c.id
      JOIN service_packages sp ON sr.package_id = sp.id
      LEFT JOIN users u ON sr.assigned_staff_id = u.id
      WHERE REPLACE(TRIM(c.phone), ' ', '') = ?
         OR UPPER(TRIM(sr.request_code)) = ?
      ORDER BY sr.created_at DESC
    `, [cleanPhone, cleanCode]);

    for (const item of rows) {
      const [hist] = await pool.query(
        'SELECT new_status, action_note, created_at FROM request_history WHERE request_id = ? ORDER BY created_at ASC',
        [item.id]
      );
      item.history = hist;
    }
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Lỗi tra cứu yêu cầu' });
  }
});

// 5. QUẢN LÝ YÊU CẦU & LỊCH SỬ CHI TIẾT
app.get('/api/requests', verifyToken, async (req, res) => {
  try {
    let sql = `
      SELECT sr.*, c.full_name AS customer_name, c.phone AS customer_phone,
             sp.package_name, sp.price, u.full_name AS staff_name
      FROM service_requests sr
      JOIN customers c ON sr.customer_id = c.id
      JOIN service_packages sp ON sr.package_id = sp.id
      LEFT JOIN users u ON sr.assigned_staff_id = u.id
    `;
    const params = [];
    if (req.user.role === 'customer') {
      sql += ' WHERE c.user_id = ? OR c.phone = ?';
      params.push(req.user.id, req.user.phone);
    }
    sql += ' ORDER BY sr.created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Lỗi tải danh sách yêu cầu' });
  }
});

app.get('/api/requests/:id/history', verifyToken, async (req, res) => {
  const [rows] = await pool.query(`
    SELECT rh.*, u.full_name AS actor_name
    FROM request_history rh
    LEFT JOIN users u ON rh.actor_user_id = u.id
    WHERE rh.request_id = ? ORDER BY rh.created_at ASC
  `, [req.params.id]);
  res.json(rows);
});

app.put('/api/requests/:id/status', verifyToken, requireRole('admin', 'staff'), async (req, res) => {
  const { status, assigned_staff_id, action_note } = req.body;
  const requestId = req.params.id;
  if (!VALID_REQUEST_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Trạng thái yêu cầu không hợp lệ!' });
  }
  try {
    const [oldRows] = await pool.query('SELECT status, customer_id, request_code FROM service_requests WHERE id = ?', [requestId]);
    if (oldRows.length === 0) return res.status(404).json({ message: 'Không tìm thấy yêu cầu!' });

    const oldStatus = oldRows[0].status;
    await pool.query(
      'UPDATE service_requests SET status = ?, assigned_staff_id = COALESCE(?, assigned_staff_id) WHERE id = ?',
      [status, assigned_staff_id || null, requestId]
    );
    await pool.query(
      'INSERT INTO request_history (request_id, actor_user_id, old_status, new_status, action_note) VALUES (?, ?, ?, ?, ?)',
      [requestId, req.user.id, oldStatus, status, action_note || `${req.user.full_name} chuyển trạng thái sang ${status}`]
    );
    res.json({ message: 'Cập nhật trạng thái thành công!' });
  } catch {
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái' });
  }
});

app.delete('/api/requests/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM service_requests WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Không tìm thấy yêu cầu cần xóa!' });
    }
    res.json({ message: 'Đã xóa yêu cầu!' });
  } catch {
    res.status(400).json({ message: 'Lỗi xóa yêu cầu' });
  }
});

// 6. VÙNG PHỦ SÓNG KIẾN AN
app.get('/api/coverage-zones', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM coverage_zones ORDER BY id ASC');
    res.json(rows);
  } catch {
    res.status(404).json({ message: 'Chưa cấu hình bảng coverage_zones' });
  }
});

app.post('/api/coverage-zones', verifyToken, requireRole('admin'), async (req, res) => {
  const { zone_code, zone_name, latitude, longitude, coverage_type, radius_meters, status, description } = req.body;
  const lat = Number(latitude);
  const lng = Number(longitude);
  const rad = Number(radius_meters);
  if (
    !zone_code || !zone_name ||
    !Number.isFinite(lat) || lat < -90 || lat > 90 ||
    !Number.isFinite(lng) || lng < -180 || lng > 180 ||
    !Number.isFinite(rad) || rad <= 0 || rad > 50000
  ) {
    return res.status(400).json({ message: 'Tọa độ hoặc bán kính vùng phủ sóng không hợp lệ!' });
  }
  try {
    await pool.query(
      'INSERT INTO coverage_zones (zone_code, zone_name, latitude, longitude, coverage_type, radius_meters, status, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [String(zone_code).trim().toUpperCase(), String(zone_name).trim(), lat, lng, coverage_type || 'phuong', rad, status || 'HOAT_DONG', String(description || '').trim()]
    );
    res.status(201).json({ message: 'Đã lưu vùng phủ sóng!' });
  } catch (err) {
    res.status(400).json({ message: 'Không thể lưu vùng phủ sóng', error: err.message });
  }
});

app.patch('/api/coverage-zones/:id/status', verifyToken, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['HOAT_DONG', 'AN'].includes(status)) {
    return res.status(400).json({ message: 'Trạng thái vùng phủ sóng không hợp lệ!' });
  }
  try {
    await pool.query('UPDATE coverage_zones SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Đã cập nhật trạng thái vùng phủ sóng!' });
  } catch {
    res.status(400).json({ message: 'Lỗi cập nhật trạng thái vùng phủ sóng!' });
  }
});

app.delete('/api/coverage-zones/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM coverage_zones WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Không tìm thấy điểm phủ sóng cần xóa!' });
    }
    res.json({ message: 'Đã xóa điểm vùng phủ sóng!' });
  } catch {
    res.status(400).json({ message: 'Lỗi xóa điểm vùng phủ sóng!' });
  }
});

// 7. QUẢN LÝ NHÂN SỰ (ADMIN)
app.get('/api/users', verifyToken, requireRole('admin'), async (req, res) => {
  const [rows] = await pool.query(
    'SELECT u.id, u.username, u.phone, u.full_name, r.role_code, u.created_at FROM users u JOIN roles r ON u.role_id = r.id ORDER BY u.id ASC'
  );
  res.json(rows);
});

app.post('/api/users/staff', verifyToken, requireRole('admin'), async (req, res) => {
  const { username, phone, full_name, password, role_id } = req.body;
  if (!username || !phone || !full_name || !isValidPhone(phone)) {
    return res.status(400).json({ message: 'Vui lòng nhập đủ tên đăng nhập, họ tên và SĐT hợp lệ!' });
  }
  try {
    const hash = await bcrypt.hash(password || '123456', 10);
    await pool.query(
      'INSERT INTO users (role_id, username, phone, password_hash, full_name) VALUES (?, ?, ?, ?, ?)',
      [role_id || 2, String(username).trim(), String(phone).trim(), hash, String(full_name).trim()]
    );
    res.status(201).json({ message: 'Tạo tài khoản nội bộ thành công!' });
  } catch {
    res.status(400).json({ message: 'Tên đăng nhập hoặc SĐT đã tồn tại!' });
  }
});

// 8. THỐNG KÊ & THÔNG BÁO & CHAT AI
app.get('/api/stats', verifyToken, requireRole('admin', 'staff'), async (req, res) => {
  const [byStatus] = await pool.query('SELECT status, COUNT(*) as total FROM service_requests GROUP BY status');
  const [revenue] = await pool.query(`
    SELECT COALESCE(SUM(sp.price), 0) AS total_revenue
    FROM service_requests sr JOIN service_packages sp ON sr.package_id = sp.id
    WHERE sr.status = 'HOAN_TAT'
  `);
  res.json({ byStatus, totalRevenue: revenue[0].total_revenue });
});

app.get('/api/notifications', verifyToken, async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
    [req.user.id]
  );
  res.json(rows);
});

app.put('/api/notifications/read-all', verifyToken, async (req, res) => {
  await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
  res.json({ success: true });
});

app.post('/api/chat/ai', async (req, res) => {
  const { message, session_token } = req.body;
  if (!message || !String(message).trim()) {
    return res.status(400).json({ reply: 'Vui lòng nhập nội dung câu hỏi.' });
  }
  try {
    let tokenStr = session_token || crypto.randomBytes(16).toString('hex');
    let [sessions] = await pool.query('SELECT id FROM chat_sessions WHERE session_token = ?', [tokenStr]);
    let sessionId = sessions.length === 0
      ? (await pool.query('INSERT INTO chat_sessions (session_token) VALUES (?)', [tokenStr]))[0].insertId
      : sessions[0].id;

    await pool.query(
      'INSERT INTO chat_messages (session_id, sender_type, message_content) VALUES (?, "CUSTOMER", ?)',
      [sessionId, String(message).trim()]
    );
    const [packages] = await pool.query(
      'SELECT package_code, package_name, category, price, speed_or_data, benefits FROM service_packages WHERE is_active = 1'
    );

    let replyText = '';
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'DAN_API_KEY_MOI_CUA_BAN_VAO_DAY') {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Bạn là trợ lý hỗ trợ thông tin dịch vụ 5G VNPT Kiến An – Hải Phòng. Trả lời rõ ràng, ngắn gọn, khách quan. Chỉ tư vấn dựa trên danh sách gói cước này: ${JSON.stringify(packages)}. Lưu ý việc gửi yêu cầu trên website chỉ ghi nhận nhu cầu hỗ trợ, chưa đồng nghĩa dịch vụ đã được kích hoạt. Câu hỏi: "${String(message).trim()}"`;
      const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
      replyText = response.text;
    } else {
      const pkgSummary = packages
        .map((p) => `• ${p.package_name} (${p.package_code}): ${Number(p.price).toLocaleString('vi-VN')}đ — ${p.speed_or_data}`)
        .join('\n');
      replyText = `Danh sách gói cước tham khảo tại VNPT Kiến An hiện tại:\n\n${pkgSummary}\n\nBạn có thể gửi yêu cầu hỗ trợ đăng ký trên trang hoặc gọi 1800 1166 để biết thêm chi tiết.`;
    }

    await pool.query(
      'INSERT INTO chat_messages (session_id, sender_type, message_content) VALUES (?, "AI_BOT", ?)',
      [sessionId, replyText]
    );
    res.json({ reply: replyText, session_token: tokenStr });
  } catch {
    res.status(500).json({ reply: 'Hệ thống hỗ trợ tạm bận, bạn vui lòng gọi tổng đài 1800 1166.' });
  }
});

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'VNPT 5G Kien An Backend'
  });
});

app.listen(PORT, () => console.log(`Backend VNPT 5G Kien An chạy tại cổng ${PORT}`));