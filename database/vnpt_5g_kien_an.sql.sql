-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 03, 2026 lúc 08:33 PM
-- Phiên bản máy phục vụ: 10.11.19-MariaDB
-- Phiên bản PHP: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `vnpt_5g_kien_an`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `sender_type` enum('CUSTOMER','STAFF','AI_BOT') NOT NULL,
  `sender_user_id` int(11) DEFAULT NULL,
  `message_content` text NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chat_sessions`
--

CREATE TABLE `chat_sessions` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `session_token` varchar(64) NOT NULL,
  `status` enum('OPEN','CLOSED') DEFAULT 'OPEN',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `full_name` varchar(100) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `address` varchar(255) NOT NULL COMMENT 'Địa chỉ tại Kiến An - Hải Phòng',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `customers`
--

INSERT INTO `customers` (`id`, `user_id`, `full_name`, `phone`, `address`, `created_at`) VALUES
(1, 3, 'Phạm Mạnh Hiệp', '0987654321', 'Số 2 Phan Đăng Lưu, Kiến An, Hải Phòng', '2026-12-03 16:48:42'),
(2, 4, 'hiep', '0123456789', 'ka hp', '2026-12-03 17:07:36'),
(3, 5, 'pham manh hiep', 'hiep', 'hp', '2026-12-03 17:27:41'),
(4, 6, 'qewqeqwe', '01234567823', 'qưeqw', '2026-12-03 17:42:04'),
(5, NULL, 'Nguyễn Văn Minh', '0912845102', 'Số 45 Trần Thành Ngọ, Phường Trần Thành Ngọ, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(6, NULL, 'Trần Thị Thu Hương', '0983412908', 'Số 112 Phan Đăng Lưu, Phường Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(7, NULL, 'Lê Hoàng Nam', '0904567231', 'Ngõ 28 Hoàng Quốc Việt, Phường Ngọc Sơn, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(8, NULL, 'Phạm Đức Anh', '0915678342', 'Số 18 Trường Chinh, Phường Lãm Hà, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(9, NULL, 'Vũ Thị Mai Lan', '0946789453', 'Khu dân cư Cựu Viên, Phường Bắc Sơn, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(10, NULL, 'Đặng Quang Huy', '0917890564', 'Số 76 Nguyễn Lương Bằng, Phường Văn Đẩu, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(11, NULL, 'Bùi Thanh Tùng', '0888123456', 'Gần Đồi Thiên Văn, Phường Phù Liễn, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(12, NULL, 'Hoàng Thị Kim Ngân', '0919012675', 'Số 205 Lê Duẩn, Phường Quán Trữ, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(13, NULL, 'Đỗ Minh Quân', '0812345789', 'Cổng Đại học Hải Phòng, Phường Ngọc Sơn, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(14, NULL, 'Ngô Thùy Linh', '0943210987', 'Số 34 Trần Nhân Tông, Phường Quán Trữ, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(15, NULL, 'Công ty TNHH Cơ khí Kiến An', '02253876543', 'Cụm Công nghiệp Quán Trữ, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(16, NULL, 'Trịnh Văn Khánh', '0914567890', 'Số 89 Bùi Viện, Phường Lãm Hà, Kiến An, Hải Phòng', '2026-12-03 18:05:16'),
(17, 7, 'Phạm Văn Tài', '0123456777', 'Tiên Minh, Hải Phòng', '2026-12-03 18:13:03');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `content` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `content`, `is_read`, `created_at`) VALUES
(1, 1, 'Đơn mới REQ-2026-3722', 'hiepa (0123456789) đăng ký tại kiến an- hải phòng', 1, '2026-12-03 17:51:23'),
(2, 1, 'Đơn mới REQ-2026-1946', 'hiep (0123456789) đăng ký tại ka hp', 1, '2026-12-03 17:59:52'),
(3, 1, 'Đơn mới REQ-2026-3031', 'Phạm Văn Tài (0123456777) đăng ký tại Tiên Minh, Hải Phòng', 1, '2026-12-03 18:14:23'),
(4, 1, 'Đơn mới REQ-2026-3979', 'Phạm Văn Tài (0123456777) đăng ký tại Tiên Minh, Hải Phòng', 1, '2026-12-03 18:14:53');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `request_history`
--

CREATE TABLE `request_history` (
  `id` int(11) NOT NULL,
  `request_id` int(11) NOT NULL,
  `actor_user_id` int(11) DEFAULT NULL,
  `old_status` varchar(30) DEFAULT NULL,
  `new_status` varchar(30) NOT NULL,
  `action_note` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `request_history`
--

INSERT INTO `request_history` (`id`, `request_id`, `actor_user_id`, `old_status`, `new_status`, `action_note`, `created_at`) VALUES
(1, 1, NULL, NULL, 'CHO_TIEP_NHAN', 'Khách hàng hiepa (0123456789) gửi yêu cầu', '2026-12-03 17:51:23'),
(2, 2, NULL, NULL, 'CHO_TIEP_NHAN', 'Khách hàng hiep (0123456789) gửi yêu cầu', '2026-12-03 17:59:52'),
(3, 2, 1, 'CHO_TIEP_NHAN', 'DANG_XU_LY', 'Quản trị viên VNPT Kiến An chuyển trạng thái sang DANG_XU_LY', '2026-12-03 18:00:43'),
(4, 2, 1, 'DANG_XU_LY', 'HOAN_TAT', 'Quản trị viên VNPT Kiến An chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:00:44'),
(5, 1, 1, 'CHO_TIEP_NHAN', 'TU_CHOI', 'Quản trị viên VNPT Kiến An chuyển trạng thái sang TU_CHOI', '2026-12-03 18:00:45'),
(6, 1, 1, 'TU_CHOI', 'HOAN_TAT', 'Quản trị viên VNPT Kiến An chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:00:46'),
(7, 16, 7, NULL, 'CHO_TIEP_NHAN', 'Khách hàng Phạm Văn Tài (0123456777) gửi yêu cầu', '2026-12-03 18:14:23'),
(8, 17, 7, NULL, 'CHO_TIEP_NHAN', 'Khách hàng Phạm Văn Tài (0123456777) gửi yêu cầu', '2026-12-03 18:14:53'),
(9, 17, 1, 'CHO_TIEP_NHAN', 'HOAN_TAT', 'Quản trị viên VNPT Kiến An chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:15:19'),
(10, 16, 1, 'CHO_TIEP_NHAN', 'HOAN_TAT', 'Quản trị viên VNPT Kiến An chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:15:20'),
(11, 17, 2, 'HOAN_TAT', 'TU_CHOI', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang TU_CHOI', '2026-12-03 18:16:28'),
(12, 17, 2, 'TU_CHOI', 'HOAN_TAT', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:16:29'),
(13, 17, 2, 'HOAN_TAT', 'TU_CHOI', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang TU_CHOI', '2026-12-03 18:16:30'),
(14, 17, 2, 'TU_CHOI', 'HOAN_TAT', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:16:47'),
(15, 17, 2, 'HOAN_TAT', 'HOAN_TAT', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:16:49'),
(16, 17, 2, 'HOAN_TAT', 'TU_CHOI', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang TU_CHOI', '2026-12-03 18:16:49'),
(17, 17, 2, 'TU_CHOI', 'HOAN_TAT', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:16:50'),
(18, 16, 2, 'HOAN_TAT', 'TU_CHOI', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang TU_CHOI', '2026-12-03 18:16:50'),
(19, 16, 2, 'TU_CHOI', 'HOAN_TAT', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:16:52'),
(20, 17, 2, 'HOAN_TAT', 'TU_CHOI', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang TU_CHOI', '2026-12-03 18:17:01'),
(21, 17, 2, 'TU_CHOI', 'HOAN_TAT', 'Nguyễn Văn An (NV VNPT) chuyển trạng thái sang HOAN_TAT', '2026-12-03 18:17:14');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `role_code` varchar(20) NOT NULL COMMENT 'admin, staff, customer',
  `role_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `roles`
--

INSERT INTO `roles` (`id`, `role_code`, `role_name`) VALUES
(1, 'admin', 'Quản trị viên VNPT'),
(2, 'staff', 'Nhân viên tư vấn / kỹ thuật'),
(3, 'customer', 'Khách hàng');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `service_packages`
--

CREATE TABLE `service_packages` (
  `id` int(11) NOT NULL,
  `package_code` varchar(30) NOT NULL,
  `package_name` varchar(100) NOT NULL,
  `category` enum('Di động 5G','Home 5G / WiFi','Combo Gia đình','Doanh nghiệp') NOT NULL,
  `price` decimal(12,0) NOT NULL,
  `speed_or_data` varchar(100) NOT NULL,
  `benefits` text NOT NULL,
  `is_featured` tinyint(1) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `service_packages`
--

INSERT INTO `service_packages` (`id`, `package_code`, `package_name`, `category`, `price`, `speed_or_data`, `benefits`, `is_featured`, `is_active`, `created_at`) VALUES
(1, '5G150', 'VinaPhone 5G150', 'Di động 5G', 150000, '180GB (6GB/ngày) • Tốc độ 5G', 'Miễn phí data truy cập TikTok, YouTube, Facebook; tặng kèm gói truyền hình MyTV và 30GB MyBox.', 1, 1, '2026-12-03 16:48:42'),
(2, 'VIP199', 'Gói VIP199 Ưu Đãi', 'Di động 5G', 199000, '8GB/ngày + Thoại', '240GB data 5G/tháng, 1.500 phút nội mạng, tặng kèm MyTV.', 1, 1, '2026-12-03 16:48:42'),
(3, 'HOME5G_PRO', 'Home 5G Nâng Cao', 'Home 5G / WiFi', 250000, 'Không giới hạn (Tới 1 Gbps)', 'Trang bị bộ phát WiFi 6 thế hệ mới tại khu vực Kiến An.', 1, 1, '2026-12-03 16:48:42'),
(4, '5G_BIZ', '5G Doanh Nghiệp KCN', 'Doanh nghiệp', 500000, 'IP Tĩnh + 500GB tốc độ cao', 'Ưu tiên băng thông tại các cụm công nghiệp Kiến An.', 0, 1, '2026-12-03 16:48:42'),
(5, '5G125', 'VinaPhone 5G125', 'Di động 5G', 125000, '120GB (4GB/ngày) • Tốc độ 5G', 'Miễn phí truy cập MyTV Mobile, 20GB lưu trữ MyBox, hết tốc độ cao hạ băng thông không phát sinh cước.', 1, 1, '2026-12-03 17:23:44'),
(6, 'HOME5G_STD', 'Home 5G Cơ Bản', 'Home 5G / WiFi', 190000, '300 Mbps + WiFi 6', 'Trang bị Modem WiFi 6 2 băng tần, miễn phí lắp đặt tại Kiến An.', 0, 1, '2026-12-03 17:23:44'),
(7, 'COMBO_GD', 'Combo 5G Gia Đình 2026', 'Combo Gia đình', 269000, '500 Mbps + 60GB Data 5G', 'Internet cáp quang + Truyền hình MyTV 180 kênh + Data 5G nhóm gia đình.', 1, 1, '2026-12-03 17:23:44'),
(8, '5G180', 'VinaPhone 5G180', 'Di động 5G', 180000, '240GB (8GB/ngày) • Tốc độ 5G', 'Miễn phí 1.500 phút gọi nội mạng VinaPhone, 80 phút ngoại mạng + miễn phí TikTok, YouTube.', 1, 1, '2026-12-03 18:05:16'),
(9, '5G230', 'VinaPhone 5G230', 'Di động 5G', 230000, '300GB (10GB/ngày) • Tốc độ 5G', '1.500 phút nội mạng, 150 phút ngoại mạng, miễn phí giải trí MyTV VIP + 50GB MyBox.', 0, 1, '2026-12-03 18:05:16'),
(10, '5G280', 'VinaPhone 5G280', 'Di động 5G', 280000, '450GB (15GB/ngày) • Tốc độ 5G', 'Gói 5G cao cấp nhất: 1.500 phút nội mạng, 200 phút ngoại mạng, MyTV VIP, 100GB MyBox.', 0, 1, '2026-12-03 18:05:16'),
(11, 'D159V', 'VinaPhone D159V', 'Di động 5G', 159000, '180GB (6GB/ngày) • 1.500p nội mạng', '1.500 phút gọi nội mạng, 200 phút ngoại mạng, 200 SMS nội mạng + MyTV Mobile.', 0, 1, '2026-12-03 18:05:16'),
(12, 'HOMENET1', 'Home Net 1 (WiFi 6)', 'Home 5G / WiFi', 165000, '150 Mbps • Modem WiFi 6', 'Trang bị miễn phí Modem WiFi 6 băng tần kép, tặng 1 tháng cước khi đóng trước 12 tháng.', 1, 1, '2026-12-03 18:05:16'),
(13, 'HOMENET2', 'Home Net 2 (WiFi 6)', 'Home 5G / WiFi', 180000, '200 Mbps • Modem WiFi 6', 'Phù hợp hộ gia đình 4-6 thiết bị, ưu tiên băng thông học tập & làm việc online.', 1, 1, '2026-12-03 18:05:16'),
(14, 'HOMENET3', 'Home Net 3 (Siêu tốc)', 'Home 5G / WiFi', 210000, '300 Mbps • Modem WiFi 6', 'Tốc độ tải 300Mbps đối xứng, hỗ trợ kỹ thuật tận nhà tại Kiến An trong 2 giờ.', 0, 1, '2026-12-03 18:05:16'),
(15, 'HOMEMESH2', 'Home Mesh 2+ (Phủ toàn nhà)', 'Home 5G / WiFi', 210000, '200 Mbps + 01 WiFi Mesh 6', 'Tặng kèm 01 thiết bị khuếch đại sóng WiFi Mesh 6 xuyên tường cho nhà 2-3 tầng.', 1, 1, '2026-12-03 18:05:16'),
(16, 'HOMEMESH3', 'Home Mesh 3+ (Nhà nhiều tầng)', 'Home 5G / WiFi', 240000, '300 Mbps + 01 WiFi Mesh 6', 'Phủ sóng WiFi liền mạch không điểm chết, tặng đến 2 tháng cước khi đóng 12 tháng.', 0, 1, '2026-12-03 18:05:16'),
(17, 'HOMEDINH2', 'Home Đỉnh 2 (Internet + TV + 5G)', 'Combo Gia đình', 269000, '200 Mbps + MyTV + 60GB/tháng', 'Combo 3 trong 1: Internet cáp quang + Truyền hình MyTV 180 kênh + 1.000 phút gọi VinaPhone.', 1, 1, '2026-12-03 18:05:16'),
(18, 'HOMEDINH3', 'Home Đỉnh 3 (Full Giải Trí)', 'Combo Gia đình', 319000, '300 Mbps + MyTV VIP + 90GB/tháng', 'Trọn gói Internet 300Mbps + Truyền hình K+ / MyTV VIP + SIM 5G 3GB/ngày cho cả nhà.', 0, 1, '2026-12-03 18:05:16'),
(19, 'HOMEGIAITRI', 'Home Giải Trí 2 (WiFi + MyTV)', 'Combo Gia đình', 200000, '200 Mbps + Truyền hình MyTV', 'Tích hợp sẵn ứng dụng MyTV trên SmartTV xem bóng đá và phim chiếu rạp 4K.', 0, 1, '2026-12-03 18:05:16'),
(20, 'FIBER100P', 'Fiber100+ (Văn phòng nhỏ)', 'Doanh nghiệp', 352000, '200 Mbps • Cam kết quốc tế', 'Băng thông quốc tế tối thiểu 2 Mbps, trang bị Modem chuyên dụng chịu tải 30 user.', 0, 1, '2026-12-03 18:05:16'),
(21, 'FIBER200P', 'Fiber200+ (Doanh nghiệp KCN)', 'Doanh nghiệp', 550000, '300 Mbps • Tặng 01 IP Tĩnh', 'Cam kết tốc độ quốc tế, miễn phí 01 địa chỉ IP tĩnh cho hệ thống Camera / Server doanh nghiệp.', 1, 1, '2026-12-03 18:05:16');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `service_requests`
--

CREATE TABLE `service_requests` (
  `id` int(11) NOT NULL,
  `request_code` varchar(20) NOT NULL COMMENT 'VD: REQ-2026-0001',
  `customer_id` int(11) NOT NULL,
  `package_id` int(11) NOT NULL,
  `assigned_staff_id` int(11) DEFAULT NULL COMMENT 'Nhân viên VNPT được phân công',
  `install_address` varchar(255) NOT NULL,
  `note` text DEFAULT NULL,
  `status` enum('CHO_TIEP_NHAN','DANG_XU_LY','HOAN_TAT','TU_CHOI') DEFAULT 'CHO_TIEP_NHAN',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `service_requests`
--

INSERT INTO `service_requests` (`id`, `request_code`, `customer_id`, `package_id`, `assigned_staff_id`, `install_address`, `note`, `status`, `created_at`, `updated_at`) VALUES
(1, 'REQ-2026-3722', 2, 2, 1, 'kiến an- hải phòng', '12h nhé', 'HOAN_TAT', '2026-12-03 17:51:23', '2026-12-03 18:00:46'),
(2, 'REQ-2026-1946', 2, 2, 1, 'ka hp', '123', 'HOAN_TAT', '2026-12-03 17:59:52', '2026-12-03 18:00:44'),
(3, 'REQ-2026-8001', 5, 17, NULL, 'Số 45 Trần Thành Ngọ, Phường Trần Thành Ngọ, Kiến An, Hải Phòng', 'Đã bàn giao Modem WiFi 6 tận nhà', 'HOAN_TAT', '2026-07-15 02:30:00', '2026-12-03 18:05:16'),
(4, 'REQ-2026-8002', 6, 1, NULL, 'Số 112 Phan Đăng Lưu, Phường Kiến An, Hải Phòng', 'Kích hoạt eSIM 5G thành công', 'HOAN_TAT', '2026-08-10 07:15:00', '2026-12-03 18:05:16'),
(5, 'REQ-2026-8003', 15, 21, NULL, 'Cụm Công nghiệp Quán Trữ, Kiến An, Hải Phòng', 'Lắp đặt gói doanh nghiệp + IP tĩnh', 'HOAN_TAT', '2026-09-05 03:00:00', '2026-12-03 18:05:16'),
(6, 'REQ-2026-8004', 7, 15, NULL, 'Ngõ 28 Hoàng Quốc Việt, Phường Ngọc Sơn, Kiến An, Hải Phòng', 'Nhà 3 tầng lắp thêm 1 cục Mesh 6', 'HOAN_TAT', '2026-09-22 09:20:00', '2026-12-03 18:05:16'),
(7, 'REQ-2026-8005', 8, 13, NULL, 'Số 18 Trường Chinh, Phường Lãm Hà, Kiến An, Hải Phòng', 'Khách đóng trước 12 tháng tặng 1 tháng', 'HOAN_TAT', '2026-10-11 04:10:00', '2026-12-03 18:05:16'),
(8, 'REQ-2026-8006', 13, 8, NULL, 'Cổng Đại học Hải Phòng, Phường Ngọc Sơn, Kiến An, Hải Phòng', 'Đăng ký gói 5G chơi game ping thấp', 'HOAN_TAT', '2026-10-25 08:45:00', '2026-12-03 18:05:16'),
(9, 'REQ-2026-8007', 9, 18, NULL, 'Khu dân cư Cựu Viên, Phường Bắc Sơn, Kiến An, Hải Phòng', 'Đã nghiệm thu đường truyền 300Mbps', 'HOAN_TAT', '2026-11-08 01:50:00', '2026-12-03 18:05:16'),
(10, 'REQ-2026-8008', 10, 19, NULL, 'Số 76 Nguyễn Lương Bằng, Phường Văn Đẩu, Kiến An, Hải Phòng', 'Lắp WiFi + MyTV cho ông bà', 'HOAN_TAT', '2026-11-19 07:00:00', '2026-12-03 18:05:16'),
(11, 'REQ-2026-8009', 5, 17, NULL, 'Số 45 Trần Thành Ngọ, Phường Trần Thành Ngọ, Kiến An, Hải Phòng', 'Gia hạn thêm gói Home Đỉnh 2', 'HOAN_TAT', '2026-12-01 03:30:00', '2026-12-03 18:05:16'),
(12, 'REQ-2026-8010', 11, 16, NULL, 'Gần Đồi Thiên Văn, Phường Phù Liễn, Kiến An, Hải Phòng', 'Kỹ thuật viên đang kéo cáp tại Phù Liễn', 'DANG_XU_LY', '2026-12-03 09:00:00', '2026-12-03 18:05:16'),
(13, 'REQ-2026-8011', 12, 14, NULL, 'Số 205 Lê Duẩn, Phường Quán Trữ, Kiến An, Hải Phòng', 'Đang xác nhận cổng quang tại Quán Trữ', 'DANG_XU_LY', '2026-12-03 10:15:00', '2026-12-03 18:05:16'),
(14, 'REQ-2026-8012', 14, 5, NULL, 'Số 34 Trần Nhân Tông, Phường Quán Trữ, Kiến An, Hải Phòng', 'Khách hẹn lắp buổi tối sau 18h', 'CHO_TIEP_NHAN', '2026-12-03 17:15:00', '2026-12-03 18:05:16'),
(15, 'REQ-2026-8013', 16, 20, NULL, 'Số 89 Bùi Viện, Phường Lãm Hà, Kiến An, Hải Phòng', 'Đăng ký gói doanh nghiệp xưởng cơ khí', 'CHO_TIEP_NHAN', '2026-12-03 17:40:00', '2026-12-03 18:05:16'),
(16, 'REQ-2026-3031', 17, 18, 2, 'Tiên Minh, Hải Phòng', '2h nhé các anh chị', 'HOAN_TAT', '2026-12-03 18:14:23', '2026-12-03 18:16:52'),
(17, 'REQ-2026-3979', 17, 10, 2, 'Tiên Minh, Hải Phòng', 'Đặt trực tuyến trên Website', 'HOAN_TAT', '2026-12-03 18:14:53', '2026-12-03 18:17:14');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `password_hash` varchar(255) NOT NULL COMMENT 'Lưu mật khẩu đã băm bằng bcrypt',
  `full_name` varchar(100) NOT NULL,
  `status` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `role_id`, `username`, `phone`, `password_hash`, `full_name`, `status`, `created_at`) VALUES
(1, 1, 'admin', '02253876111', '$2b$10$xgN/nl65/.rOf7I8RD1rcuKxjZVRCVdzij.1R7WIm78OaQFz.5R.6', 'Quản trị viên VNPT Kiến An', 1, '2026-12-03 16:48:42'),
(2, 2, 'nhanvien1', '0912345601', '$2b$10$xgN/nl65/.rOf7I8RD1rcuKxjZVRCVdzij.1R7WIm78OaQFz.5R.6', 'Nguyễn Văn An (NV VNPT)', 1, '2026-12-03 16:48:42'),
(3, 3, 'khachhang1', '0987654321', '$2b$10$xgN/nl65/.rOf7I8RD1rcuKxjZVRCVdzij.1R7WIm78OaQFz.5R.6', 'Phạm Mạnh Hiệp', 1, '2026-12-03 16:48:42'),
(4, 3, '0123456789', '0123456789', '$2b$10$xgN/nl65/.rOf7I8RD1rcuKxjZVRCVdzij.1R7WIm78OaQFz.5R.6', 'phạm mạnh tài', 1, '2026-12-03 17:07:36'),
(5, 3, 'hiep', 'hiep', '$2b$10$xgN/nl65/.rOf7I8RD1rcuKxjZVRCVdzij.1R7WIm78OaQFz.5R.6', 'pham manh hiep', 1, '2026-12-03 17:27:41'),
(6, 3, '01234567823', '01234567823', '$2b$10$xgN/nl65/.rOf7I8RD1rcuKxjZVRCVdzij.1R7WIm78OaQFz.5R.6', 'qewqeqwe', 1, '2026-12-03 17:42:04'),
(7, 3, '0123456777', '0123456777', '$2b$10$PIt7.i2.uGL10p9TrnErmef7xDhXvOlpPSQOhSc5Q/wk90IZbe5Fi', 'Phạm Văn Tài', 1, '2026-12-03 18:13:03');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `session_id` (`session_id`),
  ADD KEY `sender_user_id` (`sender_user_id`);

--
-- Chỉ mục cho bảng `chat_sessions`
--
ALTER TABLE `chat_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_token` (`session_token`),
  ADD KEY `customer_id` (`customer_id`);

--
-- Chỉ mục cho bảng `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_customer_phone` (`phone`);

--
-- Chỉ mục cho bảng `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Chỉ mục cho bảng `request_history`
--
ALTER TABLE `request_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `request_id` (`request_id`),
  ADD KEY `actor_user_id` (`actor_user_id`);

--
-- Chỉ mục cho bảng `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `role_code` (`role_code`);

--
-- Chỉ mục cho bảng `service_packages`
--
ALTER TABLE `service_packages`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `package_code` (`package_code`),
  ADD KEY `idx_package_category` (`category`,`is_active`);

--
-- Chỉ mục cho bảng `service_requests`
--
ALTER TABLE `service_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `request_code` (`request_code`),
  ADD KEY `idx_request_status` (`status`),
  ADD KEY `idx_request_created` (`created_at`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `package_id` (`package_id`),
  ADD KEY `assigned_staff_id` (`assigned_staff_id`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `phone` (`phone`),
  ADD KEY `role_id` (`role_id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `chat_sessions`
--
ALTER TABLE `chat_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `customers`
--
ALTER TABLE `customers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT cho bảng `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `request_history`
--
ALTER TABLE `request_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT cho bảng `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `service_packages`
--
ALTER TABLE `service_packages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT cho bảng `service_requests`
--
ALTER TABLE `service_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Ràng buộc đối với các bảng kết xuất
--

--
-- Ràng buộc cho bảng `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD CONSTRAINT `chat_messages_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `chat_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `chat_messages_ibfk_2` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ràng buộc cho bảng `chat_sessions`
--
ALTER TABLE `chat_sessions`
  ADD CONSTRAINT `chat_sessions_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL;

--
-- Ràng buộc cho bảng `customers`
--
ALTER TABLE `customers`
  ADD CONSTRAINT `customers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ràng buộc cho bảng `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ràng buộc cho bảng `request_history`
--
ALTER TABLE `request_history`
  ADD CONSTRAINT `request_history_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `request_history_ibfk_2` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ràng buộc cho bảng `service_requests`
--
ALTER TABLE `service_requests`
  ADD CONSTRAINT `service_requests_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  ADD CONSTRAINT `service_requests_ibfk_2` FOREIGN KEY (`package_id`) REFERENCES `service_packages` (`id`),
  ADD CONSTRAINT `service_requests_ibfk_3` FOREIGN KEY (`assigned_staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ràng buộc cho bảng `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
