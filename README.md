# Cổng Thông Tin & Quản Lý Dịch Vụ VNPT 5G Kiến An – Hải Phòng

Hệ thống web hỗ trợ tra cứu gói cước VinaPhone 5G & Home WiFi 6, kiểm tra vùng phủ sóng 5G theo khu vực tại Kiến An – Hải Phòng, đặt gói trực tuyến kèm tạo mã thanh toán VietQR tự động và trang điều phối cho quản trị viên.

## Công nghệ sử dụng
- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons, Leaflet (bản đồ vùng phủ sóng).
- **Backend:** Node.js, Express, RESTful API.
- **Database:** MySQL (`vnpt_5g_kien_an` quản lý qua phpMyAdmin).

## Chức năng chính
- **Trang chủ & Gói cước:** Hiển thị danh mục gói cước 5G/WiFi, so sánh gói, đo tốc độ mẫu và đăng ký nhanh.
- **Bản đồ vùng phủ sóng 5G:** Tra cứu khu vực phủ sóng tại Kiến An và các khu vực lân cận ở Hải Phòng.
- **Đặt gói & VietQR:** Tạo mã đơn hàng, lưu thông tin vào MySQL và sinh mã VietQR thanh toán theo gói cước.
- **Quản trị 2026:** Quản lý danh sách/Kanban đơn hàng, thống kê doanh thu theo tháng, Top khách hàng VIP, quản lý gói cước và nhân sự.

## Hướng dẫn chạy dự án cục bộ

### 1. Cơ sở dữ liệu MySQL
1. Khởi động MySQL/phpMyAdmin và tạo database tên `vnpt_5g_kien_an`.
2. Import file SQL hoặc chạy các câu lệnh khởi tạo bảng và dữ liệu mẫu.

### 2. Chạy Backend
```bash
cd backend
npm install
node server.js
