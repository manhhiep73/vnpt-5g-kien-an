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
const JWT_SECRET = process.env.JWT_SECRET || 'vnpt-5g-kien-an-secret-key';

app.use(cors());
app.use(express.json());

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

// 1. ĐĂNG KÝ & ĐĂNG NHẬP
app.post('/api/auth/register', async (req, res) => {
  const { full_name, phone, username, password, address } = req.body;
  if (!full_name || !phone || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập đủ họ tên, SĐT và mật khẩu!' });
  }
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE phone = ? OR username = ?', [phone, username || phone]);
    if (existing.length > 0) return res.status(400).json({ message: 'SĐT hoặc tên đăng nhập đã tồn tại!' });

    const password_hash = await bcrypt.hash(password, 10);
    const [userResult] = await pool.query(
      'INSERT INTO users (role_id, username, phone, password_hash, full_name) VALUES (3, ?, ?, ?, ?)',
      [username || phone, phone, password_hash, full_name]
    );
    await pool.query(
      'INSERT INTO customers (user_id, full_name, phone, address) VALUES (?, ?, ?, ?)',
      [userResult.insertId, full_name, phone, address || 'Kiến An, Hải Phòng']
    );
    res.status(201).json({ message: 'Đăng ký thành công!' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi máy chủ khi đăng ký', error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { identifier, password } = req.body;
  try {
    const [rows] = await pool.query(
      'SELECT u.*, r.role_code FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ? OR u.phone = ?',
      [identifier, identifier]
    );
    if (rows.length === 0) return res.status(401).json({ message: 'Tài khoản không tồn tại!' });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Mật khẩu không chính xác!' });

    const token = jwt.sign(
      { id: user.id, role: user.role_code, phone: user.phone, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({
      token,
      user: { id: user.id, username: user.username, phone: user.phone, full_name: user.full_name, role: user.role_code }
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi đăng nhập', error: err.message });
  }
});

// 2. QUẢN LÝ GÓI CƯỚC (XEM, THÊM, SỬA, XÓA)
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
  try {
    await pool.query(
      'INSERT INTO service_packages (package_code, package_name, category, price, speed_or_data, benefits, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [package_code, package_name, category, price, speed_or_data, benefits, is_featured ? 1 : 0]
    );
    res.status(201).json({ message: 'Thêm gói cước mới thành công!' });
  } catch {
    res.status(400).json({ message: 'Mã gói cước bị trùng hoặc dữ liệu chưa hợp lệ!' });
  }
});

app.put('/api/packages/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { package_name, category, price, speed_or_data, benefits, is_featured } = req.body;
  try {
    await pool.query(
      'UPDATE service_packages SET package_name=?, category=?, price=?, speed_or_data=?, benefits=?, is_featured=? WHERE id=?',
      [package_name, category, price, speed_or_data, benefits, is_featured ? 1 : 0, req.params.id]
    );
    res.json({ message: 'Cập nhật gói cước thành công!' });
  } catch {
    res.status(400).json({ message: 'Lỗi cập nhật gói cước!' });
  }
});

app.delete('/api/packages/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    await pool.query('UPDATE service_packages SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Đã ẩn/xóa gói cước!' });
  } catch {
    res.status(400).json({ message: 'Không thể xóa gói cước này!' });
  }
});

// 3. ĐẶT GÓI CƯỚC NHANH (ĐÃ SỬA LỖI HOÀN TOÀN)
app.post('/api/requests/quick', async (req, res) => {
  const { package_id, full_name, phone, install_address, note, user_id } = req.body;
  if (!package_id || !full_name || !phone || !install_address) {
    return res.status(400).json({ message: 'Vui lòng điền đủ Họ tên, SĐT và Địa chỉ!' });
  }
  try {
    let customer_id;
    const cleanPhone = String(phone).trim().slice(0, 15);
    const [existingCust] = await pool.query('SELECT id FROM customers WHERE phone = ? LIMIT 1', [cleanPhone]);
    if (existingCust.length > 0) {
      customer_id = existingCust[0].id;
      await pool.query('UPDATE customers SET full_name = ?, address = ? WHERE id = ?', [full_name, install_address, customer_id]);
    } else {
      const [newCust] = await pool.query(
        'INSERT INTO customers (user_id, full_name, phone, address) VALUES (?, ?, ?, ?)',
        [user_id || null, full_name, cleanPhone, install_address]
      );
      customer_id = newCust.insertId;
    }

    const request_code = 'REQ-2026-' + Math.floor(1000 + Math.random() * 9000);
    const [result] = await pool.query(
      'INSERT INTO service_requests (request_code, customer_id, package_id, install_address, note) VALUES (?, ?, ?, ?, ?)',
      [request_code, customer_id, package_id, install_address, note || 'Đặt trực tuyến trên Website']
    );

    await pool.query(
      'INSERT INTO request_history (request_id, actor_user_id, old_status, new_status, action_note) VALUES (?, ?, NULL, ?, ?)',
      [result.insertId, user_id || null, 'CHO_TIEP_NHAN', `Khách hàng ${full_name} (${cleanPhone}) gửi yêu cầu`]
    );

    await pool.query(
      'INSERT INTO notifications (user_id, title, content) VALUES (1, ?, ?)',
      [`Đơn mới ${request_code}`, `${full_name} (${cleanPhone}) đăng ký tại ${install_address}`]
    ).catch(() => {});

    res.status(201).json({ message: 'Đăng ký thành công!', request_code });
  } catch (err) {
    console.error('Lỗi đặt hàng:', err);
    res.status(500).json({ message: 'Lỗi tạo đơn: ' + err.message });
  }
});

// 4. TRA CỨU ĐƠN HÀNG CÔNG KHAI
app.get('/api/requests/lookup', async (req, res) => {
  const { keyword } = req.query;
  if (!keyword) return res.status(400).json({ message: 'Vui lòng nhập SĐT hoặc Mã đơn!' });
  try {
    const [rows] = await pool.query(`
      SELECT sr.id, sr.request_code, sr.install_address, sr.note, sr.status, sr.created_at,
             c.full_name AS customer_name, c.phone AS customer_phone,
             sp.package_name, sp.price, sp.speed_or_data, u.full_name AS staff_name
      FROM service_requests sr
      JOIN customers c ON sr.customer_id = c.id
      JOIN service_packages sp ON sr.package_id = sp.id
      LEFT JOIN users u ON sr.assigned_staff_id = u.id
      WHERE c.phone = ? OR sr.request_code = ?
      ORDER BY sr.created_at DESC
    `, [keyword.trim(), keyword.trim().toUpperCase()]);

    for (const item of rows) {
      const [hist] = await pool.query(
        'SELECT new_status, action_note, created_at FROM request_history WHERE request_id = ? ORDER BY created_at ASC',
        [item.id]
      );
      item.history = hist;
    }
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Lỗi tra cứu đơn hàng' });
  }
});

// 5. QUẢN LÝ ĐƠN HÀNG & LỊCH SỬ CHI TIẾT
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
    res.status(500).json({ message: 'Lỗi tải danh sách đơn' });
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
    await pool.query('DELETE FROM service_requests WHERE id = ?', [req.params.id]);
    res.json({ message: 'Đã xóa đơn hàng!' });
  } catch {
    res.status(400).json({ message: 'Lỗi xóa đơn hàng' });
  }
});

// 6. QUẢN LÝ NHÂN SỰ (ADMIN)
app.get('/api/users', verifyToken, requireRole('admin'), async (req, res) => {
  const [rows] = await pool.query('SELECT u.id, u.username, u.phone, u.full_name, r.role_code, u.created_at FROM users u JOIN roles r ON u.role_id = r.id ORDER BY u.id ASC');
  res.json(rows);
});

app.post('/api/users/staff', verifyToken, requireRole('admin'), async (req, res) => {
  const { username, phone, full_name, password, role_id } = req.body;
  try {
    const hash = await bcrypt.hash(password || '123456', 10);
    await pool.query('INSERT INTO users (role_id, username, phone, password_hash, full_name) VALUES (?, ?, ?, ?, ?)', [role_id || 2, username, phone, hash, full_name]);
    res.status(201).json({ message: 'Tạo tài khoản nội bộ thành công!' });
  } catch {
    res.status(400).json({ message: 'Tên đăng nhập hoặc SĐT đã tồn tại!' });
  }
});

// 7. THỐNG KÊ & THÔNG BÁO & CHAT AI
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
  const [rows] = await pool.query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10', [req.user.id]);
  res.json(rows);
});

app.put('/api/notifications/read-all', verifyToken, async (req, res) => {
  await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
  res.json({ success: true });
});

app.post('/api/chat/ai', async (req, res) => {
  const { message, session_token } = req.body;
  try {
    let tokenStr = session_token || crypto.randomBytes(16).toString('hex');
    let [sessions] = await pool.query('SELECT id FROM chat_sessions WHERE session_token = ?', [tokenStr]);
    let sessionId = sessions.length === 0
      ? (await pool.query('INSERT INTO chat_sessions (session_token) VALUES (?)', [tokenStr]))[0].insertId
      : sessions[0].id;

    await pool.query('INSERT INTO chat_messages (session_id, sender_type, message_content) VALUES (?, "CUSTOMER", ?)', [sessionId, message]);
    const [packages] = await pool.query('SELECT package_code, package_name, category, price, speed_or_data, benefits FROM service_packages WHERE is_active = 1');

    let replyText = '';
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'DAN_API_KEY_MOI_CUA_BAN_VAO_DAY') {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Bạn là trợ lý ảo CSKH Gen Z thân thiện của VNPT Kiến An – Hải Phòng. Trả lời ngắn gọn, súc tích, dùng emoji tinh tế. Chỉ tư vấn dựa trên danh sách gói cước thật này: ${JSON.stringify(packages)}. Câu hỏi: "${message}"`;
      const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
      replyText = response.text;
    } else {
      const pkgSummary = packages.map(p => `✨ ${p.package_name} (${p.package_code}): ${Number(p.price).toLocaleString('vi-VN')}đ/tháng — ${p.speed_or_data}`).join('\n');
      replyText = `Chào bạn! 👋 Các gói 5G hot nhất tại VNPT Kiến An hiện tại:\n\n${pkgSummary}\n\nBạn bấm "Đăng ký ngay" để nhận ưu đãi hoặc gọi 1800 1166 nhé!`;
    }

    await pool.query('INSERT INTO chat_messages (session_id, sender_type, message_content) VALUES (?, "AI_BOT", ?)', [sessionId, replyText]);
    res.json({ reply: replyText, session_token: tokenStr });
  } catch {
    res.status(500).json({ reply: 'Hệ thống AI đang bận, bạn gọi hotline VNPT Kiến An 1800 1166 nhé!' });
  }
});

// ROUTE TẠM SỬA CHÍNH TẢ & DANH MỤC TRÊN DB RAILWAY
app.get('/api/fix-spelling-now', async (req, res) => {
  try {
    await pool.query(`UPDATE service_packages SET category = 'Di động 5G' WHERE category LIKE 'Di%5G%' OR category LIKE 'Di%ng%'`);
    await pool.query(`UPDATE service_packages SET category = 'Combo Gia đình' WHERE category LIKE '%Combo%Gia%'`);
    await pool.query(`UPDATE service_packages SET category = 'Doanh nghiệp' WHERE category LIKE '%Doanh%nghi%' OR category LIKE '%Doanh%Biz%'`);
    await pool.query(`UPDATE service_packages SET category = 'Home 5G / WiFi' WHERE category LIKE '%Home%5G%' OR category LIKE '%WiFi%'`);

    const updates = [
      ['5G125', 'VinaPhone 5G125', 'Di động 5G', '120GB (4GB/ngày) Tốc độ 5G', 'Miễn phí truy cập MyTV Mobile, 20GB lưu trữ MyBox, hết tốc độ cao hạ băng thông không phát sinh cước.'],
      ['5G150', 'VinaPhone 5G150', 'Di động 5G', '180GB (6GB/ngày) Tốc độ 5G', 'Miễn phí data truy cập TikTok, YouTube, Facebook; tặng kèm gói truyền hình MyTV và 30GB MyBox.'],
      ['HOMENET1', 'Home Net 1 (WiFi 6)', 'Home 5G / WiFi', '150 Mbps Modem WiFi 6', 'Trang bị miễn phí Modem WiFi 6 băng tần kép, tặng 1 tháng cước khi đóng trước 12 tháng.'],
      ['5G180', 'VinaPhone 5G180', 'Di động 5G', '240GB (8GB/ngày) Tốc độ 5G', 'Miễn phí 1.500 phút gọi nội mạng VinaPhone, 80 phút ngoại mạng + miễn phí TikTok, YouTube.'],
      ['HOMENET2', 'Home Net 2 (WiFi 6)', 'Home 5G / WiFi', '200 Mbps Modem WiFi 6', 'Phù hợp hộ gia đình 4-6 thiết bị, ưu tiên băng thông học tập & làm việc online.'],
      ['VIP199', 'Gói VIP199 Ưu đãi', 'Di động 5G', '8GB/ngày + Thoại', '240GB data 5G/tháng, 1.500 phút nội mạng, tặng kèm MyTV.'],
      ['HOMEMESH2', 'Home Mesh 2+ (Phủ toàn nhà)', 'Home 5G / WiFi', '200 Mbps + 01 WiFi Mesh 6', 'Tặng kèm 01 thiết bị khuếch đại sóng WiFi Mesh 6 xuyên tầng cho nhà 2-3 tầng.'],
      ['HOME5G_PRO', 'Home 5G Nâng Cao', 'Home 5G / WiFi', 'Không giới hạn (Tới 1 Gbps)', 'Trang bị bộ phát WiFi 6 thế hệ mới tại khu vực Kiến An.'],
      ['HOMEDINH2', 'Home Đỉnh 2 (Internet + TV + 5G)', 'Combo Gia đình', '200 Mbps + MyTV + 60GB/tháng', 'Combo 3 trong 1: Internet cáp quang + Truyền hình MyTV 180 kênh + 1.000 phút gọi VinaPhone.'],
      ['COMBO_GD', 'Combo 5G Gia đình 2026', 'Combo Gia đình', '500 Mbps + 60GB Data 5G', 'Internet cáp quang + Truyền hình MyTV 180 kênh + Data 5G nhóm gia đình.'],
      ['FIBER200P', 'Fiber200+ (Doanh nghiệp KCN)', 'Doanh nghiệp', '300 Mbps Tặng 01 IP Tĩnh', 'Cam kết tốc độ quốc tế, miễn phí 01 địa chỉ IP tĩnh cho hệ thống Camera / Server doanh nghiệp.'],
      ['D159V', 'VinaPhone D159V', 'Di động 5G', '180GB (6GB/ngày) + 1.500p nội mạng', '1.500 phút gọi nội mạng, 200 phút ngoại mạng, 200 SMS nội mạng + MyTV Mobile.'],
      ['HOME5G_STD', 'Home 5G Cơ Bản', 'Home 5G / WiFi', '300 Mbps + WiFi 6', 'Trang bị Modem WiFi 6 2 băng tần, miễn phí lắp đặt tại Kiến An.'],
      ['HOMEGIAITRI', 'Home Giải Trí 2 (WiFi + MyTV)', 'Combo Gia đình', '200 Mbps + Truyền hình MyTV', 'Tích hợp sẵn ứng dụng MyTV trên SmartTV xem bóng đá và phim chiếu rạp 4K.'],
      ['HOMENET3', 'Home Net 3 (Siêu tốc)', 'Home 5G / WiFi', '300 Mbps Modem WiFi 6', 'Tốc độ tới 300Mbps đối xứng, hỗ trợ kỹ thuật tận nhà tại Kiến An trong 2 giờ.'],
      ['5G230', 'VinaPhone 5G230', 'Di động 5G', '300GB (10GB/ngày) Tốc độ 5G', '1.500 phút nội mạng, 150 phút ngoại mạng, miễn phí giải trí MyTV VIP + 50GB MyBox.'],
      ['HOMEMESH3', 'Home Mesh 3+ (Nhà nhiều tầng)', 'Home 5G / WiFi', '300 Mbps + 01 WiFi Mesh 6', 'Phủ sóng WiFi liền mạch không điểm chết, tặng đến 2 tháng cước khi đóng 12 tháng.'],
      ['5G280', 'VinaPhone 5G280', 'Di động 5G', '450GB (15GB/ngày) Tốc độ 5G', 'Gói 5G cao cấp nhất: 1.500 phút nội mạng, 200 phút ngoại mạng, MyTV VIP, 100GB MyBox.'],
      ['HOMEDINH3', 'Home Đỉnh 3 (Full Giải Trí)', 'Combo Gia đình', '300 Mbps + MyTV VIP + 90GB/tháng', 'Trọn gói Internet 300Mbps + Truyền hình K+ / MyTV VIP + SIM 5G 3GB/ngày cho cả nhà.'],
      ['FIBER100P', 'Fiber100+ (Văn phòng nhỏ)', 'Doanh nghiệp', '200 Mbps Cam kết quốc tế', 'Băng thông quốc tế tối thiểu 2 Mbps, trang bị Modem chuyên dụng chịu tải 30 user.'],
      ['5G_BIZ', '5G Doanh Nghiệp KCN', 'Doanh nghiệp', 'IP Tĩnh + 500GB tốc độ cao', 'Ưu tiên băng thông tại các cụm công nghiệp Kiến An.']
    ];

    let totalUpdated = 0;
    for (const [code, name, cat, data, benefits] of updates) {
      const [result] = await pool.query(
        `UPDATE service_packages
         SET package_name = ?, category = ?, speed_or_data = ?, benefits = ?
         WHERE package_code = ?`,
        [name, cat, data, benefits, code]
      );
      totalUpdated += result.affectedRows || 0;
    }

    res.json({ success: true, message: `Đã cập nhật xong ${totalUpdated} gói cước trên Railway!` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'VNPT 5G Kien An Backend'
  });
});

app.listen(process.env.PORT, () => console.log(`Backend VNPT 5G GenZ Pro chạy tại http://localhost:${process.env.PORT}`));