import React, { useState, useEffect, useRef } from 'react';
import {
  Search, CheckCircle2, AlertCircle, LogOut, Send, Sparkles,
  ArrowRight, X, Bell, Download, Scale, Gauge, PackageSearch,
  QrCode, Zap, Wifi, Edit3, Trash2, Users, BarChart3,
  Clock, MapPin, PhoneCall, Headphones, ChevronRight
} from 'lucide-react';

const resolveApiUrl = () => {
  if (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL.replace(/\/+$/, '');
  }
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return 'https://vnpt-5g-kien-an-production.up.railway.app/api';
  }
  return 'http://localhost:5000/api';
};

const API_URL = resolveApiUrl();

const KHU_VUC_5G = [
  { ten: 'Phường Kiến An (Trần Thành Ngọ)', lat: 20.8086, lng: 106.6361, loai: 'phuong', banKinh: 750, moTa: 'Trung tâm hành chính Quận Kiến An, trục Phan Đăng Lưu - Trần Thành Ngọ, phủ sóng 5G SA 100%.' },
  { ten: 'Phường Phù Liễn (Đồi Thiên Văn)', lat: 20.8120, lng: 106.6380, loai: 'phuong', banKinh: 650, moTa: 'Khu vực Đồi Thiên Văn, bệnh viện Kiến An, trạm BTS 5G tốc độ 1.8 Gbps.' },
  { ten: 'Phường Ngọc Sơn (ĐH Hải Phòng)', lat: 20.8015, lng: 106.6285, loai: 'phuong', banKinh: 700, moTa: 'Khu vực Đại học Hải Phòng, trục Hoàng Quốc Việt, ưu tiên băng thông sinh viên & ký túc xá.' },
  { ten: 'Phường Bắc Sơn & Nam Sơn', lat: 20.8165, lng: 106.6240, loai: 'phuong', banKinh: 700, moTa: 'Khu dân cư Cựu Viên, hạ tầng cáp quang ngầm hóa 100% kèm WiFi 6.' },
  { ten: 'Phường Quán Trữ & Lãm Hà', lat: 20.8240, lng: 106.6450, loai: 'phuong', banKinh: 800, moTa: 'Trục Trường Chinh - Lê Duẩn, Cụm Công nghiệp Quán Trữ, phủ sóng 5G doanh nghiệp.' },
  { ten: 'Phường Văn Đẩu & Đồng Hòa', lat: 20.8180, lng: 106.6520, loai: 'phuong', banKinh: 700, moTa: 'Trục Nguyễn Lương Bằng, ngã 5 Kiến An, vùng phủ sóng 5G liên tục.' },
  { ten: 'Phường Hồng Bàng & Ngô Quyền', lat: 20.8560, lng: 106.6700, loai: 'phuong', banKinh: 800, moTa: 'Trung tâm thành phố Hải Phòng, kết nối liên vùng tốc độ cao.' },
  { ten: 'KCN DEEP C & Sân bay Cát Bi', lat: 20.8350, lng: 106.7350, loai: 'kcn', banKinh: 950, moTa: 'Khu công nghiệp cảng biển & sân bay quốc tế Cát Bi, mạng 5G chuyên dụng.' }
];

const MAU_LOAI = { phuong: '#0066ff', kcn: '#ff6b00', 'giao-thong': '#10b981', xa: '#7c3aed', 'dac-khu': '#ec4899' };
const TEN_LOAI = { phuong: 'Phường', kcn: 'KCN / Cảng biển', 'giao-thong': 'Giao thông', xa: 'Xã', 'dac-khu': 'Đặc khu' };

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const [packages, setPackages] = useState([]);
  const [requests, setRequests] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [stats, setStats] = useState({ byStatus: [], totalRevenue: 0 });
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [compareIds, setCompareIds] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const [quickWard, setQuickWard] = useState('Phường Kiến An (Trần Thành Ngọ)');
  const [testingSpeed, setTestingSpeed] = useState(false);
  const [speedResult, setSpeedResult] = useState(null);

  const [lookupKeyword, setLookupKeyword] = useState('');
  const [lookupResults, setLookupResults] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [selectedZoneIdx, setSelectedZoneIdx] = useState(0);

  const [adminSubTab, setAdminSubTab] = useState('orders');
  const [adminViewMode, setAdminViewMode] = useState('table');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('ALL');
  const [draggedReqId, setDraggedReqId] = useState(null);
  const [orderDetailModal, setOrderDetailModal] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);

  const [editingPkg, setEditingPkg] = useState(null);
  const [pkgForm, setPkgForm] = useState({
    package_code: '', package_name: '', category: 'Di động 5G',
    price: '', speed_or_data: '', benefits: '', is_featured: true
  });
  const [staffForm, setStaffForm] = useState({ username: '', phone: '', full_name: '', password: '', role_id: 2 });

  const [authModal, setAuthModal] = useState(null);
  const [authForm, setAuthForm] = useState({ full_name: '', phone: '', password: '', address: '' });
  const [authError, setAuthError] = useState('');

  const [selectedPkg, setSelectedPkg] = useState(null);
  const [orderForm, setOrderForm] = useState({ full_name: '', phone: '', install_address: '', note: '' });
  const [createdOrderSuccess, setCreatedOrderSuccess] = useState(null);
  const [toast, setToast] = useState(null);

  const [liveBuyerToast, setLiveBuyerToast] = useState(null);
  const [countdown, setCountdown] = useState(899);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadPkgId, setLeadPkgId] = useState('');

  const [chatOpen, setChatOpen] = useState(false);
  const [chatSessionToken, setChatSessionToken] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Xin chào! 👋 Mình là Trợ lý số VNPT 5G Kiến An. Bạn cần tìm gói data VinaPhone 5G hay lắp đặt Home WiFi 6 cho gia đình?' }
  ]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPackages = async () => {
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'ALL') params.append('category', categoryFilter);
      if (searchQuery) params.append('search', searchQuery);
      const res = await fetch(`${API_URL}/packages?${params.toString()}`);
      const data = await res.json();
      setPackages(Array.isArray(data) ? data : []);
    } catch {
      showToast('error', 'Chưa kết nối được tới máy chủ Backend');
    }
  };

  const fetchProtectedData = async (currentToken, currentUser) => {
    if (!currentToken || !currentUser) return;
    try {
      const [reqRes, notifRes] = await Promise.all([
        fetch(`${API_URL}/requests`, { headers: { Authorization: `Bearer ${currentToken}` } }),
        fetch(`${API_URL}/notifications`, { headers: { Authorization: `Bearer ${currentToken}` } })
      ]);
      if (reqRes.ok) setRequests(await reqRes.json());
      if (notifRes.ok) setNotifications(await notifRes.json());

      if (currentUser.role === 'admin' || currentUser.role === 'staff') {
        const statRes = await fetch(`${API_URL}/stats`, { headers: { Authorization: `Bearer ${currentToken}` } });
        if (statRes.ok) setStats(await statRes.json());
      }
      if (currentUser.role === 'admin') {
        const userRes = await fetch(`${API_URL}/users`, { headers: { Authorization: `Bearer ${currentToken}` } });
        if (userRes.ok) setStaffList(await userRes.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [categoryFilter, searchQuery]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 899));
    }, 1000);

    const sampleBuyers = [
      { name: 'Anh Minh (P. Trần Thành Ngọ)', pkg: 'Home Đỉnh 2', time: 'vừa xong' },
      { name: 'Chị Hương (P. Phù Liễn)', pkg: 'VinaPhone 5G150', time: '2 phút trước' },
      { name: 'Anh Nam (P. Ngọc Sơn)', pkg: 'Home Mesh 2+ WiFi 6', time: '4 phút trước' },
      { name: 'Bạn Quân (ĐH Hải Phòng)', pkg: 'VinaPhone 5G180', time: '5 phút trước' }
    ];
    let idx = 0;
    const socialTimer = setInterval(() => {
      setLiveBuyerToast(sampleBuyers[idx % sampleBuyers.length]);
      idx += 1;
      setTimeout(() => setLiveBuyerToast(null), 4500);
    }, 13000);

    return () => {
      clearInterval(timer);
      clearInterval(socialTimer);
    };
  }, []);

  useEffect(() => {
    if (token && user) {
      fetchProtectedData(token, user);
      setOrderForm((prev) => ({ ...prev, full_name: user.full_name, phone: user.phone }));
    }
  }, [token, user, activeTab]);

  useEffect(() => {
    if (activeTab !== 'coverage' || !mapContainerRef.current || !window.L) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    const L = window.L;
    const map = L.map(mapContainerRef.current).setView([20.815, 106.642], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap | VNPT 5G Hải Phòng',
      maxZoom: 19
    }).addTo(map);

    markersRef.current = [];
    KHU_VUC_5G.forEach((kv) => {
      const mau = MAU_LOAI[kv.loai];
      L.circle([kv.lat, kv.lng], { color: mau, fillColor: mau, fillOpacity: 0.14, radius: kv.banKinh, weight: 2, dashArray: '6 4' }).addTo(map);
      const icon = L.divIcon({
        className: 'custom-5g-marker',
        html: `<div style="width:20px;height:20px;background:${mau};border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 3px ${mau}33,0 3px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      const marker = L.marker([kv.lat, kv.lng], { icon }).addTo(map).bindPopup(`
        <div style="font-family:sans-serif;min-width:220px;">
          <strong style="color:#0066ff;font-size:14px;">${kv.ten}</strong><br/>
          <span style="display:inline-block;background:${mau}22;color:${mau};padding:2px 8px;border-radius:10px;font-size:11px;font-weight:700;margin:4px 0;">${TEN_LOAI[kv.loai]}</span>
          <p style="margin:4px 0;font-size:12.5px;color:#475569;">${kv.moTa}</p>
        </div>
      `);
      markersRef.current.push(marker);
    });
    mapInstanceRef.current = map;
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [activeTab]);

  const handleSelectZone = (idx) => {
    setSelectedZoneIdx(idx);
    const kv = KHU_VUC_5G[idx];
    if (mapInstanceRef.current && markersRef.current[idx]) {
      mapInstanceRef.current.flyTo([kv.lat, kv.lng], 14, { duration: 1.1 });
      setTimeout(() => markersRef.current[idx].openPopup(), 1150);
    }
  };

  const runSpeedTest = () => {
    setTestingSpeed(true);
    setSpeedResult(null);
    setTimeout(() => {
      setTestingSpeed(false);
      setSpeedResult({
        download: (1280 + Math.floor(Math.random() * 440)) + ' Mbps',
        upload: (170 + Math.floor(Math.random() * 50)) + ' Mbps',
        ping: (3 + Math.floor(Math.random() * 4)) + ' ms',
        station: 'BTS-5G-SA-KIENAN-01'
      });
    }, 1100);
  };

  const toggleCompare = (pkgId) => {
    if (compareIds.includes(pkgId)) {
      setCompareIds(compareIds.filter((id) => id !== pkgId));
    } else {
      if (compareIds.length >= 3) return showToast('error', 'Chọn tối đa 3 gói để so sánh!');
      setCompareIds([...compareIds, pkgId]);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authModal === 'login' ? '/auth/login' : '/auth/register';
    const payload = authModal === 'login' ? { identifier: authForm.phone, password: authForm.password } : authForm;
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) return setAuthError(data.message || 'Thao tác thất bại');

      if (authModal === 'login') {
        setToken(data.token);
        setUser(data.user);
        setAuthModal(null);
        showToast('success', `Chào mừng ${data.user.full_name} đăng nhập!`);
        if (data.user.role === 'admin' || data.user.role === 'staff') setActiveTab('admin');
      } else {
        showToast('success', 'Tạo tài khoản thành công! Đăng nhập ngay nhé.');
        setAuthModal('login');
      }
    } catch {
      setAuthError('Không kết nối được tới Backend');
    }
  };

  const handleQuickOrderSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/requests/quick`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          package_id: selectedPkg.id,
          full_name: orderForm.full_name,
          phone: orderForm.phone,
          install_address: orderForm.install_address,
          note: orderForm.note,
          user_id: user?.id || null
        })
      });
      const data = await res.json();
      if (!res.ok) return showToast('error', data.message);

      setCreatedOrderSuccess({
        request_code: data.request_code,
        pkg: selectedPkg,
        customer_name: orderForm.full_name,
        phone: orderForm.phone
      });
      setSelectedPkg(null);
      if (token && user) fetchProtectedData(token, user);
    } catch {
      showToast('error', 'Lỗi kết nối máy chủ khi gửi đơn');
    }
  };

  const handleLookupOrder = async (e) => {
    e.preventDefault();
    if (!lookupKeyword.trim()) return;
    try {
      const res = await fetch(`${API_URL}/requests/lookup?keyword=${encodeURIComponent(lookupKeyword)}`);
      const data = await res.json();
      setLookupResults(Array.isArray(data) ? data : []);
    } catch {
      showToast('error', 'Lỗi tra cứu đơn hàng');
    }
  };

  const openOrderDetail = async (reqItem) => {
    setOrderDetailModal(reqItem);
    try {
      const res = await fetch(`${API_URL}/requests/${reqItem.id}/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setOrderHistory(await res.json());
    } catch {
      setOrderHistory([]);
    }
  };

  const handleUpdateStatus = async (reqId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/requests/${reqId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          status: newStatus,
          assigned_staff_id: user.id,
          action_note: `${user.full_name} chuyển trạng thái sang ${newStatus}`
        })
      });
      if (res.ok) {
        showToast('success', 'Đã cập nhật trạng thái & ghi nhật ký MySQL!');
        fetchProtectedData(token, user);
        if (orderDetailModal && orderDetailModal.id === reqId) {
          setOrderDetailModal({ ...orderDetailModal, status: newStatus });
        }
      }
    } catch {
      showToast('error', 'Lỗi cập nhật trạng thái');
    }
  };

  const handleDeleteOrder = async (reqId) => {
    if (!window.confirm('Xóa vĩnh viễn đơn hàng này khỏi MySQL?')) return;
    const res = await fetch(`${API_URL}/requests/${reqId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      showToast('success', 'Đã xóa đơn hàng!');
      setOrderDetailModal(null);
      fetchProtectedData(token, user);
    }
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingPkg);
    const url = isEdit ? `${API_URL}/packages/${editingPkg.id}` : `${API_URL}/packages`;
    const method = isEdit ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...pkgForm, price: Number(pkgForm.price) })
      });
      const data = await res.json();
      if (!res.ok) return showToast('error', data.message);
      showToast('success', data.message);
      setEditingPkg(null);
      setPkgForm({ package_code: '', package_name: '', category: 'Di động 5G', price: '', speed_or_data: '', benefits: '', is_featured: true });
      fetchPackages();
    } catch {
      showToast('error', 'Lỗi lưu gói cước');
    }
  };

  const handleDeletePackage = async (id) => {
    if (!window.confirm('Ẩn gói cước này khỏi trang bán hàng?')) return;
    const res = await fetch(`${API_URL}/packages/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      showToast('success', 'Đã ẩn gói cước!');
      fetchPackages();
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/users/staff`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(staffForm)
    });
    const data = await res.json();
    if (!res.ok) return showToast('error', data.message);
    showToast('success', data.message);
    setStaffForm({ username: '', phone: '', full_name: '', password: '', role_id: 2 });
    fetchProtectedData(token, user);
  };

  const exportOrdersCSV = () => {
    const headers = ['Ma Don', 'Khach Hang', 'So Dien Thoai', 'Goi Cuoc', 'Gia Cuoc', 'Dia Chi', 'Trang Thai'];
    const rows = requests.map((r) => [
      r.request_code, `"${r.customer_name}"`, `"\t${r.customer_phone}"`, `"${r.package_name}"`, r.price, `"${r.install_address}"`, r.status
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao_Cao_VNPT_5G_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const handleSendChat = async (customText) => {
    const textToSend = typeof customText === 'string' ? customText : chatInput;
    if (!textToSend.trim()) return;
    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    if (typeof customText !== 'string') setChatInput('');
    setChatLoading(true);
    try {
      const res = await fetch(`${API_URL}/chat/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, session_token: chatSessionToken })
      });
      const data = await res.json();
      if (data.session_token) setChatSessionToken(data.session_token);
      setMessages((prev) => [...prev, { sender: 'bot', text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'AI đang bận xíu, bạn gọi 1800 1166 nhé!' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const topCustomers = Object.values(
    requests.reduce((acc, r) => {
      const key = r.customer_phone || r.customer_name;
      if (!acc[key]) acc[key] = { name: r.customer_name, phone: r.customer_phone, totalOrders: 0, completedOrders: 0, totalSpent: 0 };
      acc[key].totalOrders += 1;
      if (r.status === 'HOAN_TAT') {
        acc[key].completedOrders += 1;
        acc[key].totalSpent += Number(r.price || 0);
      }
      return acc;
    }, {})
  ).sort((a, b) => b.totalSpent - a.totalSpent || b.totalOrders - a.totalOrders);

  const unreadNotifCount = notifications.filter((n) => !n.is_read).length;
  const comparedPackages = packages.filter((p) => compareIds.includes(p.id));
  const filteredAdminRequests = requests.filter((r) => {
    if (adminStatusFilter !== 'ALL' && r.status !== adminStatusFilter) return false;
    if (adminSearch.trim()) {
      const q = adminSearch.toLowerCase();
      return `${r.request_code} ${r.customer_name} ${r.customer_phone} ${r.package_name} ${r.install_address}`.toLowerCase().includes(q);
    }
    return true;
  });

  const renderStatusPill = (status) => {
    const map = {
      CHO_TIEP_NHAN: { label: 'Chờ tiếp nhận', cls: 'bg-sky-500/15 text-sky-600 border border-sky-200' },
      DANG_XU_LY: { label: 'Đang xử lý', cls: 'bg-amber-500/15 text-amber-700 border border-amber-200' },
      HOAN_TAT: { label: 'Hoàn tất lắp đặt', cls: 'bg-emerald-500/15 text-emerald-700 border border-emerald-200' },
      TU_CHOI: { label: 'Đã hủy', cls: 'bg-rose-500/15 text-rose-700 border border-rose-200' }
    };
    const st = map[status] || { label: status, cls: 'bg-slate-100 text-slate-700' };
    return <span className={`px-3 py-1 rounded-full text-xs font-bold ${st.cls}`}>{st.label}</span>;
  };

  return (
    <div translate="no" className="min-h-screen bg-[#f5f7fb] text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {toast && (
        <div className={`fixed top-20 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-2xl text-white text-sm font-bold flex items-center gap-2.5 backdrop-blur-md ${toast.type === 'error' ? 'bg-rose-600/95' : 'bg-emerald-600/95'}`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.text}
        </div>
      )}

      {/* BANNER KHUYẾN MÃI */}
      <div className="bg-gradient-to-r from-[#0052cc] via-[#2563eb] to-[#0891b2] text-white py-2 text-xs font-bold tracking-wide text-center px-3">
        🔥 ƯU ĐÃI VNPT KIẾN AN 2026: Tặng đến 2 tháng cước & Modem WiFi 6 miễn phí khi đăng ký trực tuyến • Hotline: 1800 1166
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div onClick={() => setActiveTab('home')} className="cursor-pointer flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0052cc] to-[#00b4d8] text-white font-black flex items-center justify-center shadow-md group-hover:scale-105 transition">
              5G
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-900 block leading-none">
                VNPT <span className="text-[#0052cc]">5G</span> Kiến An
              </span>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Hải Phòng Telecom</span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/60 text-xs font-bold">
            {[
              { id: 'home', label: 'Trang chủ' },
              { id: 'packages', label: 'Gói cước 5G' },
              { id: 'coverage', label: 'Vùng phủ sóng' },
              { id: 'lookup', label: 'Tra cứu đơn' },
              ...(user && user.role === 'customer' ? [{ id: 'my-requests', label: 'Đơn của tôi' }] : []),
              ...(user && (user.role === 'admin' || user.role === 'staff') ? [{ id: 'admin', label: '⚡ Quản trị 2026' }] : [])
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl transition ${activeTab === tab.id ? 'bg-white text-[#0052cc] shadow-sm font-extrabold' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {user && (
              <div className="relative">
                <button
                  onClick={async () => {
                    setNotifOpen(!notifOpen);
                    if (!notifOpen && unreadNotifCount > 0) {
                      await fetch(`${API_URL}/notifications/read-all`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } });
                      fetchProtectedData(token, user);
                    }
                  }}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 relative text-slate-700 transition"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border p-3 z-50 space-y-2">
                    <div className="font-black text-xs text-slate-400 uppercase px-2">Thông báo hệ thống</div>
                    {notifications.length === 0 ? (
                      <div className="text-xs text-slate-400 p-4 text-center">Không có thông báo mới</div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3 rounded-xl bg-slate-50 text-xs">
                          <div className="font-bold text-[#0052cc]">{n.title}</div>
                          <div className="text-slate-600 mt-0.5">{n.content}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {user ? (
              <div className="flex items-center gap-2 bg-blue-50/80 pl-3 pr-1.5 py-1 rounded-2xl border border-blue-100">
                <span className="text-xs font-extrabold text-[#0052cc]">{user.full_name}</span>
                <button onClick={() => { setUser(null); setToken(null); setActiveTab('home'); }} className="p-1.5 bg-white rounded-xl text-slate-500 hover:text-rose-600 shadow-sm" title="Đăng xuất">
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={() => { setAuthModal('login'); setAuthError(''); }} className="px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 rounded-xl transition">
                  Đăng nhập
                </button>
                <button onClick={() => { setAuthModal('register'); setAuthError(''); }} className="px-4 py-2 text-xs font-extrabold bg-[#0052cc] text-white rounded-xl hover:bg-blue-700 transition shadow-sm">
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* NỘI DUNG CHÍNH */}
      <main className="flex-1">
        {/* ================= TAB 1: TRANG CHỦ ================= */}
        {activeTab === 'home' && (
          <div className="space-y-14 pb-20">
            <section className="relative overflow-hidden bg-gradient-to-br from-[#061229] via-[#0a2351] to-[#0052cc] text-white pt-14 pb-24 px-4">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-blue-500/25 rounded-full blur-3xl pointer-events-none" />

              <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center relative z-10">
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-cyan-200 backdrop-blur-md">
                    <Sparkles className="w-3.5 h-3.5" /> Hạ tầng 5G Thế hệ mới • VNPT Kiến An – Hải Phòng
                  </div>
                  <h1 className="text-4xl md:text-6xl font-black leading-[1.12] tracking-tight">
                    Kết nối 5G siêu tốc <br />
                    <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-white bg-clip-text text-transparent">
                      Nâng tầm trải nghiệm.
                    </span>
                  </h1>
                  <p className="text-blue-100/90 text-base md:text-lg max-w-xl leading-relaxed">
                    Tốc độ tải lên tới 2 Gbps, độ trễ chỉ 1ms. Đăng ký online gói Di động VinaPhone 5G hoặc Home WiFi 6 chỉ trong 30 giây — Kỹ thuật viên VNPT hỗ trợ lắp đặt tận nhà tại Kiến An.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button onClick={() => setActiveTab('packages')} className="px-7 py-3.5 bg-white text-[#0052cc] hover:bg-blue-50 font-black rounded-2xl shadow-xl flex items-center gap-2 text-sm transition">
                      Khám phá 16+ gói cước <ArrowRight className="w-4 h-4" />
                    </button>
                    <button onClick={() => setActiveTab('lookup')} className="px-7 py-3.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold rounded-2xl text-sm backdrop-blur-md flex items-center gap-2 transition">
                      <PackageSearch className="w-4 h-4" /> Tra cứu đơn hàng
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs tracking-wider uppercase text-cyan-200 flex items-center gap-2">
                        <Gauge className="w-4 h-4" /> Đo tốc độ trạm 5G Kiến An
                      </span>
                      <span className="text-[11px] bg-emerald-400/20 text-emerald-200 px-2.5 py-1 rounded-full font-bold">● Trực tuyến</span>
                    </div>

                    {speedResult ? (
                      <div className="grid grid-cols-3 gap-2.5 text-center">
                        <div className="bg-slate-950/50 border border-white/10 p-3 rounded-2xl">
                          <div className="text-[10px] text-slate-300 font-bold">TẢI XUỐNG</div>
                          <div className="text-base font-black text-cyan-300 mt-1">{speedResult.download}</div>
                        </div>
                        <div className="bg-slate-950/50 border border-white/10 p-3 rounded-2xl">
                          <div className="text-[10px] text-slate-300 font-bold">TẢI LÊN</div>
                          <div className="text-base font-black text-emerald-300 mt-1">{speedResult.upload}</div>
                        </div>
                        <div className="bg-slate-950/50 border border-white/10 p-3 rounded-2xl">
                          <div className="text-[10px] text-slate-300 font-bold">ĐỘ TRỄ</div>
                          <div className="text-base font-black text-amber-300 mt-1">{speedResult.ping}</div>
                        </div>
                        <div className="col-span-3 text-xs text-blue-100">Trạm kết nối: <strong>{speedResult.station}</strong></div>
                      </div>
                    ) : (
                      <div className="py-2 text-center">
                        <div className="text-3xl font-black tracking-tight text-white">2.0 Gbps · 1 ms</div>
                        <p className="text-xs text-blue-100/80 mt-1">Kiểm tra thông số kết nối thực tế tại khu vực của bạn</p>
                      </div>
                    )}

                    <button
                      onClick={runSpeedTest}
                      disabled={testingSpeed}
                      className="w-full py-3 bg-gradient-to-r from-cyan-400 to-sky-400 hover:opacity-95 text-slate-950 font-black rounded-2xl transition text-xs uppercase tracking-wider shadow-lg"
                    >
                      {testingSpeed ? '⚡ Đang đo tốc độ trạm BTS...' : '⚡ Chạy SpeedTest ngay'}
                    </button>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-cyan-300 shrink-0 ml-1" />
                    <select
                      value={quickWard}
                      onChange={(e) => setQuickWard(e.target.value)}
                      className="bg-transparent text-white text-xs font-bold flex-1 outline-none cursor-pointer"
                    >
                      {KHU_VUC_5G.map((kv, i) => (
                        <option key={i} value={kv.ten} className="text-slate-900">{kv.ten} — Đã phủ sóng 5G</option>
                      ))}
                    </select>
                    <button
                      onClick={() => setActiveTab('coverage')}
                      className="px-3.5 py-2 bg-white text-[#0052cc] font-extrabold text-xs rounded-xl whitespace-nowrap hover:bg-blue-50"
                    >
                      Xem bản đồ
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* THẺ THÔNG SỐ NỔI BẬT */}
            <section className="max-w-7xl mx-auto px-4 -mt-12 relative z-20">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: <Wifi className="w-5 h-5 text-[#0052cc]" />, val: '98%', label: 'Dân số phủ sóng' },
                  { icon: <Zap className="w-5 h-5 text-amber-500" />, val: '2 Gbps', label: 'Tốc độ tối đa' },
                  { icon: <Gauge className="w-5 h-5 text-emerald-600" />, val: '1 ms', label: 'Độ trễ cực thấp' },
                  { icon: <Headphones className="w-5 h-5 text-indigo-600" />, val: '24/7', label: 'Hỗ trợ tại Kiến An' }
                ].map((item, idx) => (
                  <div key={idx} className="bg-white rounded-3xl p-5 shadow-lg shadow-slate-200/70 border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">{item.icon}</div>
                    <div>
                      <div className="text-2xl font-black text-slate-900">{item.val}</div>
                      <div className="text-xs font-bold text-slate-500">{item.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* THANH FLASH SALE GIỮ ƯU ĐÃI 1 CHẠM */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="bg-gradient-to-r from-[#ff6b00] via-[#f97316] to-[#ea580c] rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 bg-black/20 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                    ⏰ Ưu đãi kết thúc sau: {String(Math.floor(countdown / 60)).padStart(2, '0')}:{String(countdown % 60).padStart(2, '0')}
                  </div>
                  <h3 className="text-2xl font-black">Tặng 30 ngày dùng miễn phí + Modem WiFi 6</h3>
                  <p className="text-xs md:text-sm text-orange-100">Áp dụng riêng cho khách hàng để lại SĐT đăng ký trực tuyến tại Kiến An hôm nay.</p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const chosen = packages.find((p) => String(p.id) === String(leadPkgId)) || packages[0];
                    if (!chosen) return;
                    setSelectedPkg(chosen);
                    setOrderForm({ full_name: '', phone: leadPhone, install_address: 'Kiến An, Hải Phòng', note: 'Đăng ký nhận ưu đãi Flash Sale' });
                  }}
                  className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto"
                >
                  <select
                    value={leadPkgId}
                    onChange={(e) => setLeadPkgId(e.target.value)}
                    className="px-4 py-3 rounded-2xl text-slate-900 text-xs font-extrabold outline-none bg-white"
                  >
                    <option value="">Chọn gói ưu đãi...</option>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>{p.package_name} ({Number(p.price).toLocaleString('vi-VN')}đ)</option>
                    ))}
                  </select>
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{9,12}"
                    placeholder="Nhập SĐT của bạn..."
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="px-4 py-3 rounded-2xl text-slate-900 text-xs font-bold outline-none bg-white min-w-[180px]"
                  />
                  <button type="submit" className="px-6 py-3 bg-slate-950 hover:bg-slate-900 text-white font-black rounded-2xl text-xs uppercase tracking-wider whitespace-nowrap shadow-lg">
                    Giữ ưu đãi ngay
                  </button>
                </form>
              </div>
            </section>

            {/* DANH SÁCH GÓI CƯỚC THỰC TẾ */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-[#0052cc]">Bảng giá niêm yết VNPT 2026</span>
                  <h2 className="text-3xl font-black text-slate-900 mt-1">Gói cước VinaPhone 5G & Home WiFi 6</h2>
                </div>
                <div className="flex items-center gap-3">
                  {compareIds.length > 0 && (
                    <button onClick={() => setCompareModalOpen(true)} className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-2xl shadow flex items-center gap-2 text-xs">
                      <Scale className="w-4 h-4" /> So sánh ({compareIds.length})
                    </button>
                  )}
                  <button onClick={() => setActiveTab('packages')} className="text-xs font-extrabold text-[#0052cc] hover:underline flex items-center gap-1">
                    Lọc theo danh mục <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {packages.slice(0, 6).map((g, idx) => (
                  <div
                    key={g.id}
                    className={`rounded-3xl p-7 transition duration-300 flex flex-col justify-between relative overflow-hidden ${
                      idx === 0
                        ? 'bg-gradient-to-b from-[#071938] to-[#0d2d66] text-white shadow-2xl shadow-blue-900/20 ring-2 ring-blue-500'
                        : 'bg-white text-slate-900 border border-slate-200/80 shadow-sm hover:shadow-xl'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full ${idx === 0 ? 'bg-cyan-400/20 text-cyan-300' : 'bg-blue-50 text-[#0052cc]'}`}>
                          {idx === 0 ? '🔥 PHỔ BIẾN NHẤT' : g.category}
                        </span>
                        <label className={`text-xs font-bold flex items-center gap-1.5 cursor-pointer ${idx === 0 ? 'text-slate-300' : 'text-slate-500'}`}>
                          <input type="checkbox" checked={compareIds.includes(g.id)} onChange={() => toggleCompare(g.id)} className="rounded" /> So sánh
                        </label>
                      </div>

                      <h3 className="text-2xl font-black mt-4">{g.package_name}</h3>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className={`text-3xl font-black ${idx === 0 ? 'text-cyan-300' : 'text-[#0052cc]'}`}>
                          {Number(g.price).toLocaleString('vi-VN')}đ
                        </span>
                        <span className={`text-xs ${idx === 0 ? 'text-slate-300' : 'text-slate-500'}`}>/ tháng</span>
                      </div>

                      <div className={`mt-4 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold ${idx === 0 ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-800'}`}>
                        ⚡ {g.speed_or_data}
                      </div>
                      <p className={`text-sm mt-4 leading-relaxed ${idx === 0 ? 'text-blue-100' : 'text-slate-600'}`}>
                        {g.benefits}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedPkg(g);
                        setOrderForm({ full_name: user?.full_name || '', phone: user?.phone || '', install_address: '', note: '' });
                      }}
                      className={`mt-7 w-full py-3.5 font-extrabold rounded-2xl text-sm transition ${
                        idx === 0
                          ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 hover:opacity-95 shadow-lg'
                          : 'bg-[#0052cc] hover:bg-blue-700 text-white shadow'
                      }`}
                    >
                      Đăng ký ngay
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* QUY TRÌNH 3 BƯỚC */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 md:p-10 shadow-sm grid md:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black flex items-center justify-center">01</div>
                  <h3 className="text-lg font-black">Chọn gói & Gửi yêu cầu</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Không cần thủ tục rườm rà, chỉ cần nhập họ tên, SĐT và địa chỉ tại Kiến An trong 30 giây.</p>
                </div>
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500 text-white font-black flex items-center justify-center">02</div>
                  <h3 className="text-lg font-black">Xác nhận trong 15 phút</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Nhân viên VNPT Kiến An gọi điện xác nhận hạ tầng trạm 5G / cáp quang và hẹn lịch lắp đặt.</p>
                </div>
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white font-black flex items-center justify-center">03</div>
                  <h3 className="text-lg font-black">Bàn giao & Bảo hành 24/7</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Kỹ thuật viên bàn giao thiết bị WiFi 6 hoặc kích hoạt eSIM/SIM 5G tận nơi, hỗ trợ suốt quá trình dùng.</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 2: TẤT CẢ GÓI CƯỚC ================= */}
        {activeTab === 'packages' && (
          <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
            <div className="bg-white p-5 rounded-3xl border flex flex-col md:flex-row gap-4 justify-between items-center shadow-sm">
              <div className="flex flex-wrap gap-2">
                {['ALL', 'Di động 5G', 'Home 5G / WiFi', 'Combo Gia đình', 'Doanh nghiệp'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition ${categoryFilter === cat ? 'bg-[#0052cc] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {cat === 'ALL' ? 'Tất cả gói' : cat}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                {compareIds.length > 0 && (
                  <button onClick={() => setCompareModalOpen(true)} className="px-4 py-2 bg-amber-500 text-white font-bold rounded-2xl text-xs whitespace-nowrap">
                    So sánh ({compareIds.length})
                  </button>
                )}
                <div className="relative flex-1 md:w-64">
                  <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                  <input type="text" placeholder="Tìm mã hoặc tên gói..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-2xl text-sm outline-none focus:border-[#0052cc]" />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {packages.map((g) => (
                <div key={g.id} className="bg-white rounded-3xl border p-6 shadow-sm hover:shadow-xl transition flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-blue-50 text-[#0052cc]">{g.category}</span>
                      <label className="text-xs font-bold text-slate-500 flex items-center gap-1 cursor-pointer">
                        <input type="checkbox" checked={compareIds.includes(g.id)} onChange={() => toggleCompare(g.id)} /> So sánh
                      </label>
                    </div>
                    <h3 className="text-xl font-black mt-3">{g.package_name}</h3>
                    <div className="text-2xl font-black text-[#0052cc] mt-2">{Number(g.price).toLocaleString('vi-VN')}đ/tháng</div>
                    <div className="mt-3 text-xs font-bold bg-slate-100 px-3 py-2 rounded-xl">{g.speed_or_data}</div>
                    <p className="text-sm text-slate-600 mt-3">{g.benefits}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPkg(g);
                      setOrderForm({ full_name: user?.full_name || '', phone: user?.phone || '', install_address: '', note: '' });
                    }}
                    className="mt-6 w-full py-3 bg-[#0052cc] hover:bg-blue-700 text-white font-bold rounded-2xl transition"
                  >
                    Đăng ký ngay
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: BẢN ĐỒ VÙNG PHỦ SÓNG LEAFLET ================= */}
        {activeTab === 'coverage' && (
          <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-12 gap-6">
            <div className="md:col-span-4 bg-white rounded-3xl border p-5 shadow-sm max-h-[560px] overflow-y-auto space-y-2">
              <h3 className="font-black text-xs uppercase tracking-wider text-slate-500 mb-3">📍 Điểm phủ sóng 5G Kiến An & Hải Phòng</h3>
              {KHU_VUC_5G.map((kv, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectZone(idx)}
                  style={{ borderLeftColor: MAU_LOAI[kv.loai] }}
                  className={`p-3.5 rounded-2xl cursor-pointer border-l-4 transition text-sm ${selectedZoneIdx === idx ? 'bg-blue-50 font-bold' : 'bg-slate-50 hover:bg-slate-100'}`}
                >
                  <div>{kv.ten}</div>
                  <div className="text-xs text-slate-500 font-normal">{TEN_LOAI[kv.loai]} · Bán kính ~{kv.banKinh}m</div>
                </div>
              ))}
            </div>
            <div className="md:col-span-8">
              <div ref={mapContainerRef} className="w-full h-[560px] rounded-3xl shadow-lg border-4 border-white z-10" />
            </div>
          </div>
        )}

        {/* ================= TAB 4: TRA CỨU ĐƠN HÀNG ================= */}
        {activeTab === 'lookup' && (
          <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
            <div className="bg-white p-8 rounded-3xl border shadow-sm text-center space-y-4">
              <h2 className="text-2xl font-black text-slate-900">Tra cứu tiến độ đơn đăng ký</h2>
              <p className="text-sm text-slate-500">Nhập Số điện thoại hoặc Mã đơn (VD: <code>REQ-2026-8001</code>) để kiểm tra trực tiếp trên hệ thống VNPT.</p>
              <form onSubmit={handleLookupOrder} className="flex gap-2 max-w-lg mx-auto">
                <input required value={lookupKeyword} onChange={(e) => setLookupKeyword(e.target.value)} placeholder="Nhập SĐT hoặc Mã đơn..." className="flex-1 border-2 border-slate-200 focus:border-[#0052cc] rounded-2xl px-4 py-3 text-sm font-semibold outline-none" />
                <button type="submit" className="px-6 py-3 bg-[#0052cc] text-white font-bold rounded-2xl hover:bg-blue-700">Tra cứu</button>
              </form>
            </div>

            {lookupResults && (
              <div className="space-y-4">
                {lookupResults.length === 0 ? (
                  <div className="bg-white p-6 rounded-3xl border text-center text-sm text-slate-500">Không tìm thấy đơn hàng nào khớp với "{lookupKeyword}".</div>
                ) : (
                  lookupResults.map((item) => (
                    <div key={item.id} className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
                      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                        <div>
                          <span className="font-mono font-black text-[#0052cc] text-base">{item.request_code}</span>
                          <span className="mx-2 text-slate-300">|</span>
                          <strong>{item.package_name}</strong> ({Number(item.price).toLocaleString('vi-VN')}đ)
                        </div>
                        {renderStatusPill(item.status)}
                      </div>
                      <div className="text-xs text-slate-600 space-y-1">
                        <div>Khách hàng: <strong>{item.customer_name}</strong> ({item.customer_phone})</div>
                        <div>Địa chỉ: <strong>{item.install_address}</strong></div>
                      </div>
                      {item.history && item.history.length > 0 && (
                        <div className="bg-slate-50 p-4 rounded-2xl space-y-2">
                          <div className="text-[11px] font-black text-slate-400 uppercase">Lịch sử xử lý:</div>
                          {item.history.map((h, i) => (
                            <div key={i} className="text-xs flex items-center gap-2 text-slate-700">
                              <span className="w-2 h-2 rounded-full bg-[#0052cc]" />
                              <span>{new Date(h.created_at).toLocaleString('vi-VN')} — <strong>{h.action_note}</strong></span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 5: ĐƠN CỦA TÔI ================= */}
        {activeTab === 'my-requests' && user && (
          <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="bg-white p-6 rounded-3xl border shadow-sm">
              <h2 className="text-xl font-black mb-4">Đơn đăng ký dịch vụ của bạn</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-600">
                    <tr>
                      <th className="p-3.5">Mã đơn</th>
                      <th className="p-3.5">Gói cước</th>
                      <th className="p-3.5">Giá cước</th>
                      <th className="p-3.5">Địa chỉ</th>
                      <th className="p-3.5">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {requests.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3.5 font-mono font-bold text-[#0052cc]">{r.request_code}</td>
                        <td className="p-3.5 font-bold">{r.package_name}</td>
                        <td className="p-3.5">{Number(r.price).toLocaleString('vi-VN')}đ</td>
                        <td className="p-3.5">{r.install_address}</td>
                        <td className="p-3.5">{renderStatusPill(r.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 6: ADMIN HUB NÂNG CẤP ================= */}
        {activeTab === 'admin' && user && (user.role === 'admin' || user.role === 'staff') && (
          <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
            <div className="bg-slate-900 text-white p-4 rounded-3xl flex flex-wrap justify-between items-center gap-4 shadow-xl">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'orders', label: '📋 Điều phối Đơn hàng' },
                  { id: 'analytics', label: '📊 Biểu đồ & Top VIP' },
                  ...(user.role === 'admin' ? [
                    { id: 'packages', label: '📦 Quản lý Gói cước' },
                    { id: 'staff', label: '👥 Nhân sự nội bộ' }
                  ] : [])
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setAdminSubTab(sub.id)}
                    className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition ${adminSubTab === sub.id ? 'bg-[#0066ff] text-white shadow' : 'text-slate-300 hover:bg-white/10'}`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
              <button onClick={exportOrdersCSV} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-2xl text-xs flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Xuất Excel CSV
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">TỔNG ĐƠN ĐĂNG KÝ</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{requests.length} đơn</div>
              </div>
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">DOANH THU HOÀN TẤT</div>
                <div className="text-2xl font-black text-emerald-600 mt-1">{Number(stats.totalRevenue || 0).toLocaleString('vi-VN')}đ</div>
              </div>
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">TỶ LỆ HOÀN TẤT</div>
                <div className="text-2xl font-black text-[#0052cc] mt-1">
                  {requests.length > 0 ? Math.round((requests.filter(r => r.status === 'HOAN_TAT').length / requests.length) * 100) : 0}%
                </div>
              </div>
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">KHÁCH HÀNG VIP #1</div>
                <div className="text-base font-black text-indigo-600 mt-2 truncate">{topCustomers[0]?.name || 'Chưa có'}</div>
              </div>
            </div>

            {adminSubTab === 'orders' && (
              <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h2 className="text-lg font-black">Danh sách Đơn hàng ({filteredAdminRequests.length})</h2>
                  <div className="inline-flex bg-slate-100 p-1 rounded-2xl">
                    <button onClick={() => setAdminViewMode('table')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${adminViewMode === 'table' ? 'bg-white text-[#0052cc] shadow-sm' : 'text-slate-600'}`}>
                      📑 Bảng chi tiết
                    </button>
                    <button onClick={() => setAdminViewMode('kanban')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${adminViewMode === 'kanban' ? 'bg-white text-[#0052cc] shadow-sm' : 'text-slate-600'}`}>
                      🗂️ Kéo thả Kanban
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <input type="text" placeholder="Tìm mã đơn, tên khách, SĐT..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} className="border rounded-2xl px-4 py-2 text-sm min-w-[250px]" />
                  <select value={adminStatusFilter} onChange={(e) => setAdminStatusFilter(e.target.value)} className="border rounded-2xl px-4 py-2 text-sm font-bold">
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="CHO_TIEP_NHAN">🔵 Chờ tiếp nhận</option>
                    <option value="DANG_XU_LY">🟡 Đang xử lý</option>
                    <option value="HOAN_TAT">🟢 Hoàn tất</option>
                    <option value="TU_CHOI">🔴 Đã hủy</option>
                  </select>
                </div>

                {adminViewMode === 'table' ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                        <tr>
                          <th className="p-3.5">Mã đơn</th>
                          <th className="p-3.5">Khách hàng</th>
                          <th className="p-3.5">Gói cước</th>
                          <th className="p-3.5">Địa chỉ</th>
                          <th className="p-3.5">Trạng thái</th>
                          <th className="p-3.5">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {filteredAdminRequests.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50/80">
                            <td className="p-3.5 font-mono font-bold text-[#0052cc]">{r.request_code}</td>
                            <td className="p-3.5"><strong>{r.customer_name}</strong><br /><span className="text-xs text-slate-500">📞 {r.customer_phone}</span></td>
                            <td className="p-3.5 font-bold">{r.package_name}</td>
                            <td className="p-3.5 text-xs max-w-[200px]">{r.install_address}</td>
                            <td className="p-3.5">{renderStatusPill(r.status)}</td>
                            <td className="p-3.5 flex items-center gap-2">
                              <select value={r.status} onChange={(e) => handleUpdateStatus(r.id, e.target.value)} className="border rounded-xl px-2.5 py-1.5 text-xs font-bold bg-white">
                                <option value="CHO_TIEP_NHAN">Chờ tiếp nhận</option>
                                <option value="DANG_XU_LY">Đang xử lý</option>
                                <option value="HOAN_TAT">Hoàn tất</option>
                                <option value="TU_CHOI">Từ chối</option>
                              </select>
                              <button onClick={() => openOrderDetail(r)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold">
                                Chi tiết
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-4 gap-4 pt-2">
                    {[
                      { id: 'CHO_TIEP_NHAN', title: '🔵 Chờ tiếp nhận', border: 'border-sky-500' },
                      { id: 'DANG_XU_LY', title: '🟡 Đang xử lý', border: 'border-amber-500' },
                      { id: 'HOAN_TAT', title: '🟢 Hoàn tất', border: 'border-emerald-500' },
                      { id: 'TU_CHOI', title: '🔴 Đã hủy', border: 'border-rose-500' }
                    ].map((col) => {
                      const colItems = filteredAdminRequests.filter((r) => r.status === col.id);
                      return (
                        <div
                          key={col.id}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (draggedReqId) handleUpdateStatus(draggedReqId, col.id);
                            setDraggedReqId(null);
                          }}
                          className="bg-slate-100/80 rounded-2xl p-3.5 min-h-[380px] border"
                        >
                          <div className="flex justify-between items-center font-extrabold text-xs pb-2.5 mb-3 border-b">
                            <span>{col.title}</span>
                            <span className="bg-slate-900 text-white px-2 py-0.5 rounded-full">{colItems.length}</span>
                          </div>
                          <div className="space-y-2.5">
                            {colItems.map((item) => (
                              <div
                                key={item.id}
                                draggable
                                onDragStart={() => setDraggedReqId(item.id)}
                                onClick={() => openOrderDetail(item)}
                                className={`bg-white p-3.5 rounded-2xl shadow-sm border-l-4 ${col.border} cursor-grab hover:shadow-md transition`}
                              >
                                <div className="text-[11px] font-mono font-bold text-[#0052cc]">{item.request_code}</div>
                                <div className="font-bold text-sm mt-0.5">{item.customer_name}</div>
                                <div className="text-xs text-slate-500">📞 {item.customer_phone}</div>
                                <div className="mt-2 inline-block text-[11px] bg-slate-100 px-2.5 py-0.5 rounded-lg font-bold">{item.package_name}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {adminSubTab === 'analytics' && (
              <div className="grid md:grid-cols-12 gap-6">
                <div className="md:col-span-7 bg-white p-6 rounded-3xl border shadow-sm space-y-5">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <h3 className="text-lg font-black flex items-center gap-2 text-slate-900">
                        <BarChart3 className="w-5 h-5 text-[#0052cc]" /> Phân tích Doanh thu & Đơn hàng 5G (2026)
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">Tổng hợp theo thời gian thực từ cơ sở dữ liệu VNPT Kiến An</p>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-bold">
                      <span className="flex items-center gap-1.5 text-[#0052cc]">
                        <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-[#0052cc] to-[#00d4ff]" /> Doanh thu hoàn tất
                      </span>
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-[9px] font-black">Nđ</span> Số đơn
                      </span>
                    </div>
                  </div>

                  {(() => {
                    const months = [7, 8, 9, 10, 11, 12];
                    const monthlyData = months.map((m) => {
                      const monthReqs = requests.filter((r) => {
                        const d = new Date(r.created_at || Date.now());
                        return d.getMonth() + 1 === m;
                      });
                      const completedReqs = monthReqs.filter((r) => r.status === 'HOAN_TAT');
                      const revenue = completedReqs.reduce((sum, r) => sum + Number(r.price || 0), 0);
                      return {
                        label: `Tháng ${m}`,
                        shortLabel: `T${m}`,
                        revenue,
                        totalCount: monthReqs.length,
                        doneCount: completedReqs.length
                      };
                    });

                    const maxRev = Math.max(...monthlyData.map((d) => d.revenue), 100000);
                    const totalAllOrders = requests.length || 1;
                    const statusBreakdown = [
                      { label: 'Hoàn tất', count: requests.filter((r) => r.status === 'HOAN_TAT').length, color: 'bg-emerald-500', text: 'text-emerald-700' },
                      { label: 'Đang xử lý', count: requests.filter((r) => r.status === 'DANG_XU_LY').length, color: 'bg-amber-500', text: 'text-amber-700' },
                      { label: 'Chờ tiếp nhận', count: requests.filter((r) => r.status === 'CHO_TIEP_NHAN').length, color: 'bg-sky-500', text: 'text-sky-700' },
                      { label: 'Đã hủy', count: requests.filter((r) => r.status === 'TU_CHOI').length, color: 'bg-rose-500', text: 'text-rose-700' }
                    ];

                    return (
                      <>
                        <div className="relative bg-slate-50/90 border border-slate-200/70 rounded-2xl p-4 pt-6">
                          <div className="absolute inset-x-4 top-8 bottom-12 flex flex-col justify-between pointer-events-none">
                            {[100, 50, 0].map((pct) => (
                              <div key={pct} className="border-b border-dashed border-slate-200 flex items-center">
                                <span className="text-[10px] font-bold text-slate-400 -mt-4">
                                  {pct === 0 ? '0đ' : `${Math.round((maxRev * pct) / 100 / 1000).toLocaleString('vi-VN')}k`}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="relative z-10 grid grid-cols-6 gap-2 sm:gap-4 items-end h-56 pl-8 pt-4">
                            {monthlyData.map((b, i) => {
                              const heightPct = b.revenue > 0 ? Math.max(Math.round((b.revenue / maxRev) * 100), 18) : 6;
                              return (
                                <div key={i} className="group flex flex-col items-center h-full justify-end relative">
                                  <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute -top-11 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-xl shadow-lg whitespace-nowrap z-20">
                                    {b.label}: {b.revenue.toLocaleString('vi-VN')}đ ({b.doneCount}/{b.totalCount} đơn)
                                  </div>

                                  <span className="text-[11px] font-black text-[#0052cc] mb-1 whitespace-nowrap">
                                    {b.revenue > 0 ? `${Math.round(b.revenue / 1000)}k` : '0đ'}
                                  </span>

                                  <div className="w-full flex justify-center items-end h-36">
                                    <div
                                      style={{ height: `${heightPct}%` }}
                                      className={`w-full max-w-[38px] rounded-t-xl transition-all duration-500 relative flex items-start justify-center pt-1.5 ${
                                        b.revenue > 0
                                          ? 'bg-gradient-to-t from-[#0052cc] via-[#0284c7] to-[#38bdf8] shadow-md group-hover:brightness-110'
                                          : 'bg-slate-200'
                                      }`}
                                    >
                                      {b.totalCount > 0 && (
                                        <span className="text-[9px] font-black bg-white/95 text-slate-900 px-1.5 py-0.2 rounded-full shadow-sm">
                                          {b.totalCount}đ
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <span className="text-xs font-extrabold text-slate-700 mt-2">{b.shortLabel}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-extrabold text-slate-700">Tỷ trọng trạng thái xử lý ({requests.length} đơn)</span>
                            <span className="text-slate-400 font-semibold">Cập nhật tự động</span>
                          </div>
                          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
                            {statusBreakdown.map((st, idx) => (
                              <div
                                key={idx}
                                style={{ width: `${(st.count / totalAllOrders) * 100}%` }}
                                className={`${st.color} transition-all duration-500`}
                                title={`${st.label}: ${st.count} đơn`}
                              />
                            ))}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                            {statusBreakdown.map((st, idx) => (
                              <div key={idx} className="bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                                <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                                  <span className={`w-2 h-2 rounded-full ${st.color}`} /> {st.label}
                                </span>
                                <strong className={st.text}>{st.count}</strong>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                <div className="md:col-span-5 bg-white p-6 rounded-3xl border shadow-sm space-y-3">
                  <h3 className="text-lg font-black">🏆 Top Khách hàng VIP</h3>
                  {topCustomers.length === 0 ? (
                    <p className="text-xs text-slate-400">Chưa có dữ liệu đơn hàng.</p>
                  ) : (
                    topCustomers.slice(0, 5).map((c, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border flex items-center justify-between">
                        <div>
                          <span className="text-xs font-black px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 mr-2">#{idx + 1}</span>
                          <strong className="text-sm">{c.name}</strong>
                          <div className="text-xs text-slate-500 mt-0.5">📞 {c.phone} · {c.completedOrders}/{c.totalOrders} đơn hoàn tất</div>
                        </div>
                        <div className="text-sm font-black text-[#0052cc]">{c.totalSpent.toLocaleString('vi-VN')}đ</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {adminSubTab === 'packages' && user.role === 'admin' && (
              <div className="space-y-6">
                <form onSubmit={handleSavePackage} className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
                  <h3 className="text-lg font-black">{editingPkg ? `✏️ Sửa gói: ${editingPkg.package_name}` : '+ Thêm gói cước 5G mới'}</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <input required disabled={Boolean(editingPkg)} placeholder="Mã gói (VD: 5G250)" value={pkgForm.package_code} onChange={(e) => setPkgForm({ ...pkgForm, package_code: e.target.value })} className="border p-2.5 rounded-2xl text-sm disabled:bg-slate-100" />
                    <input required placeholder="Tên gói cước" value={pkgForm.package_name} onChange={(e) => setPkgForm({ ...pkgForm, package_name: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                    <select value={pkgForm.category} onChange={(e) => setPkgForm({ ...pkgForm, category: e.target.value })} className="border p-2.5 rounded-2xl text-sm">
                      <option value="Di động 5G">Di động 5G</option>
                      <option value="Home 5G / WiFi">Home 5G / WiFi</option>
                      <option value="Combo Gia đình">Combo Gia đình</option>
                      <option value="Doanh nghiệp">Doanh nghiệp</option>
                    </select>
                    <input required type="number" placeholder="Giá cước (VNĐ)" value={pkgForm.price} onChange={(e) => setPkgForm({ ...pkgForm, price: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                    <input required placeholder="Tốc độ / Dung lượng" value={pkgForm.speed_or_data} onChange={(e) => setPkgForm({ ...pkgForm, speed_or_data: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                    <input required placeholder="Ưu đãi kèm theo" value={pkgForm.benefits} onChange={(e) => setPkgForm({ ...pkgForm, benefits: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="px-6 py-2.5 bg-[#0052cc] text-white text-xs font-extrabold rounded-2xl">
                      {editingPkg ? 'Lưu thay đổi' : 'Thêm gói cước'}
                    </button>
                    {editingPkg && (
                      <button type="button" onClick={() => { setEditingPkg(null); setPkgForm({ package_code: '', package_name: '', category: 'Di động 5G', price: '', speed_or_data: '', benefits: '', is_featured: true }); }} className="px-4 py-2.5 bg-slate-100 text-xs font-bold rounded-2xl">
                        Hủy sửa
                      </button>
                    )}
                  </div>
                </form>

                <div className="bg-white p-6 rounded-3xl border shadow-sm overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-3">Mã</th>
                        <th className="p-3">Tên gói</th>
                        <th className="p-3">Phân loại</th>
                        <th className="p-3">Giá cước</th>
                        <th className="p-3">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {packages.map((p) => (
                        <tr key={p.id}>
                          <td className="p-3 font-mono font-bold">{p.package_code}</td>
                          <td className="p-3 font-bold">{p.package_name}</td>
                          <td className="p-3">{p.category}</td>
                          <td className="p-3 font-bold text-[#0052cc]">{Number(p.price).toLocaleString('vi-VN')}đ</td>
                          <td className="p-3 flex gap-2">
                            <button onClick={() => { setEditingPkg(p); setPkgForm(p); }} className="p-2 bg-blue-50 text-[#0052cc] rounded-xl"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => handleDeletePackage(p.id)} className="p-2 bg-rose-50 text-rose-600 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminSubTab === 'staff' && user.role === 'admin' && (
              <div className="grid md:grid-cols-12 gap-6">
                <form onSubmit={handleAddStaff} className="md:col-span-5 bg-white p-6 rounded-3xl border shadow-sm space-y-3">
                  <h3 className="text-lg font-black flex items-center gap-2"><Users className="w-5 h-5 text-[#0052cc]" /> Cấp tài khoản nội bộ</h3>
                  <input required placeholder="Họ và tên nhân viên *" value={staffForm.full_name} onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <input required placeholder="Tên đăng nhập (VD: sale02) *" value={staffForm.username} onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <input required placeholder="Số điện thoại *" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <input required type="password" placeholder="Mật khẩu khởi tạo *" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <select value={staffForm.role_id} onChange={(e) => setStaffForm({ ...staffForm, role_id: Number(e.target.value) })} className="w-full border p-2.5 rounded-2xl text-sm font-bold">
                    <option value={2}>Nhân viên kinh doanh / Kỹ thuật</option>
                    <option value={1}>Quản trị viên (Admin)</option>
                  </select>
                  <button type="submit" className="w-full py-3 bg-slate-900 text-white text-xs font-extrabold rounded-2xl">+ Tạo tài khoản</button>
                </form>

                <div className="md:col-span-7 bg-white p-6 rounded-3xl border shadow-sm overflow-x-auto">
                  <h3 className="text-lg font-black mb-4">Danh sách tài khoản hệ thống</h3>
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-3">Username</th>
                        <th className="p-3">Họ tên</th>
                        <th className="p-3">SĐT</th>
                        <th className="p-3">Vai trò</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {staffList.map((u) => (
                        <tr key={u.id}>
                          <td className="p-3 font-mono font-bold">{u.username}</td>
                          <td className="p-3 font-bold">{u.full_name}</td>
                          <td className="p-3">{u.phone}</td>
                          <td className="p-3"><span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0052cc]">{u.role_code}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER VNPT KIẾN AN */}
      <footer className="bg-[#061229] text-slate-300 border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3 md:col-span-2">
            <div className="text-lg font-black text-white">VNPT 5G KIẾN AN – HẢI PHÒNG</div>
            <p className="text-slate-400 leading-relaxed max-w-md">
              Trung tâm Kinh doanh VNPT Hải Phòng — Phòng Bán hàng Khu vực Kiến An. Cung cấp hạ tầng viễn thông 5G, Internet cáp quang WiFi 6 và giải pháp chuyển đổi số cho hộ gia đình & doanh nghiệp.
            </p>
            <div className="flex items-center gap-2 text-cyan-300 font-bold">
              <MapPin className="w-4 h-4" /> Số 2 Phan Đăng Lưu, Quận Kiến An, Thành phố Hải Phòng
            </div>
          </div>
          <div className="space-y-2.5">
            <div className="font-black text-white uppercase tracking-wider">Dịch vụ 5G</div>
            <div onClick={() => setActiveTab('packages')} className="hover:text-white cursor-pointer">Gói cước Di động 5G</div>
            <div onClick={() => setActiveTab('packages')} className="hover:text-white cursor-pointer">Home 5G / WiFi 6 Siêu tốc</div>
            <div onClick={() => setActiveTab('coverage')} className="hover:text-white cursor-pointer">Bản đồ vùng phủ sóng 5G</div>
            <div onClick={() => setActiveTab('lookup')} className="hover:text-white cursor-pointer">Tra cứu tiến độ đơn hàng</div>
          </div>
          <div className="space-y-2.5">
            <div className="font-black text-white uppercase tracking-wider">Tổng đài CSKH</div>
            <div className="flex items-center gap-2 text-base font-black text-white"><PhoneCall className="w-4 h-4 text-cyan-400" /> 1800 1166 (Miễn phí)</div>
            <div className="text-slate-400">Hỗ trợ kỹ thuật & báo hỏng: 24/7</div>
            <div className="text-slate-400">Giờ giao dịch: 07:30 – 17:30 (T2 – CN)</div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-slate-500">
          © 2026 VNPT Kiến An – Hải Phòng. Hệ thống Quản lý & Cung cấp Dịch vụ Viễn thông 5G.
        </div>
      </footer>

      {/* MODAL CHI TIẾT ĐƠN HÀNG & NHẬT KÝ XỬ LÝ */}
      {orderDetailModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-black text-[#0052cc]">Chi tiết đơn {orderDetailModal.request_code}</h3>
              <button onClick={() => setOrderDetailModal(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Khách hàng</span><strong>{orderDetailModal.customer_name}</strong></div>
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Số điện thoại</span><strong>{orderDetailModal.customer_phone}</strong></div>
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Gói cước</span><strong>{orderDetailModal.package_name}</strong></div>
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Giá cước</span><strong className="text-[#0052cc]">{Number(orderDetailModal.price).toLocaleString('vi-VN')}đ</strong></div>
              <div className="col-span-2 bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Địa chỉ lắp đặt</span><strong>{orderDetailModal.install_address}</strong></div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl space-y-2 max-h-40 overflow-y-auto">
              <div className="text-[11px] font-black text-slate-400 uppercase flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Nhật ký xử lý</div>
              {orderHistory.map((h, i) => (
                <div key={i} className="text-xs text-slate-700">• {new Date(h.created_at).toLocaleString('vi-VN')}: <strong>{h.action_note}</strong></div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2">
              {user?.role === 'admin' && (
                <button onClick={() => handleDeleteOrder(orderDetailModal.id)} className="px-4 py-2 bg-rose-50 text-rose-600 font-bold rounded-xl text-xs">
                  Xóa đơn
                </button>
              )}
              <button onClick={() => setOrderDetailModal(null)} className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs ml-auto">Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ĐĂNG KÝ GÓI NHANH */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-[#0052cc]">Đăng ký gói: {selectedPkg.package_name}</h3>
            <p className="text-xs text-slate-500">Cước phí: <strong className="text-slate-900">{Number(selectedPkg.price).toLocaleString('vi-VN')}đ/tháng</strong> • {selectedPkg.speed_or_data}</p>
            <form onSubmit={handleQuickOrderSubmit} className="space-y-3">
              <input required placeholder="Họ và tên người nhận *" value={orderForm.full_name} onChange={(e) => setOrderForm({ ...orderForm, full_name: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <input required type="tel" pattern="[0-9]{9,12}" title="Nhập số điện thoại 10 số hợp lệ" placeholder="Số điện thoại (VD: 0912345678) *" value={orderForm.phone} onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <input required placeholder="Địa chỉ tại Kiến An – Hải Phòng *" value={orderForm.install_address} onChange={(e) => setOrderForm({ ...orderForm, install_address: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <input placeholder="Ghi chú khung giờ lắp đặt..." value={orderForm.note} onChange={(e) => setOrderForm({ ...orderForm, note: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSelectedPkg(null)} className="px-4 py-2.5 text-xs bg-slate-100 rounded-2xl font-bold">Hủy</button>
                <button type="submit" className="px-6 py-2.5 text-xs bg-[#0052cc] text-white font-extrabold rounded-2xl shadow-lg">Xác nhận đặt gói</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL XÁC NHẬN ĐƠN + VIETQR MB BANK */}
      {createdOrderSuccess && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-black text-slate-900">Đặt gói thành công!</h3>
            <p className="text-xs text-slate-600">
              Mã đơn của bạn: <strong className="text-[#0052cc] font-mono text-sm">{createdOrderSuccess.request_code}</strong><br />
              Nhân viên VNPT Kiến An sẽ liên hệ SĐT <strong>{createdOrderSuccess.phone}</strong> trong 15 phút.
            </p>
            <div className="bg-blue-50 p-4 rounded-2xl space-y-2">
              <div className="text-xs font-extrabold text-[#0052cc] flex items-center justify-center gap-1">
                <QrCode className="w-4 h-4" /> Quét VietQR thanh toán trước (Tùy chọn)
              </div>
              <img
                src={`https://img.vietqr.io/image/MB-00007325555-compact2.png?amount=${createdOrderSuccess.pkg.price}&addInfo=VNPT5G%20${createdOrderSuccess.request_code}&accountName=PHAM%20MANH%20HIEP`}
                alt="VietQR MB Bank"
                className="w-44 h-44 mx-auto rounded-2xl border bg-white p-1.5"
              />
              <div className="text-[11px] text-slate-500">
                Số tiền: <strong>{Number(createdOrderSuccess.pkg.price).toLocaleString('vi-VN')}đ</strong> · MB Bank: <strong>00007325555</strong>
              </div>
            </div>
            <button onClick={() => setCreatedOrderSuccess(null)} className="w-full py-3 bg-[#0052cc] text-white font-extrabold rounded-2xl text-xs">Hoàn tất</button>
          </div>
        </div>
      )}

      {/* MODAL SO SÁNH GÓI */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-black text-[#0052cc]">So sánh gói cước 5G</h3>
              <button onClick={() => setCompareModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border rounded-2xl overflow-hidden">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-3 border text-left">Tiêu chí</th>
                    {comparedPackages.map((p) => <th key={p.id} className="p-3 border text-[#0052cc]">{p.package_name}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr><td className="p-3 border font-bold">Phân loại</td>{comparedPackages.map((p) => <td key={p.id} className="p-3 border text-center">{p.category}</td>)}</tr>
                  <tr><td className="p-3 border font-bold">Giá / tháng</td>{comparedPackages.map((p) => <td key={p.id} className="p-3 border text-center font-black text-rose-600">{Number(p.price).toLocaleString('vi-VN')}đ</td>)}</tr>
                  <tr><td className="p-3 border font-bold">Data / Tốc độ</td>{comparedPackages.map((p) => <td key={p.id} className="p-3 border text-center font-semibold">{p.speed_or_data}</td>)}</tr>
                  <tr><td className="p-3 border font-bold">Ưu đãi</td>{comparedPackages.map((p) => <td key={p.id} className="p-3 border text-xs">{p.benefits}</td>)}</tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ĐĂNG NHẬP / ĐĂNG KÝ */}
      {authModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-black text-slate-900">{authModal === 'login' ? 'Đăng nhập VNPT 5G' : 'Tạo tài khoản mới'}</h3>
            {authError && <div className="p-3 bg-rose-50 text-rose-600 text-xs rounded-2xl font-bold">{authError}</div>}
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authModal === 'register' && (
                <>
                  <input required placeholder="Họ và tên *" value={authForm.full_name} onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
                  <input required placeholder="Địa chỉ tại Kiến An *" value={authForm.address} onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
                </>
              )}
              <input required placeholder={authModal === 'login' ? 'Tên đăng nhập hoặc SĐT *' : 'Số điện thoại *'} value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <input required type="password" placeholder="Mật khẩu *" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <button type="submit" className="w-full py-3 bg-[#0052cc] hover:bg-blue-700 text-white font-extrabold rounded-2xl text-sm transition">
                {authModal === 'login' ? 'Đăng nhập' : 'Đăng ký ngay'}
              </button>
            </form>
            <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl">
              <strong>Tài khoản demo (Mật khẩu: 123456):</strong><br />
              Admin: <code>admin</code> | Nhân viên: <code>nhanvien1</code> | Khách: <code>khachhang1</code>
            </div>
            <div className="flex justify-between text-xs">
              <button onClick={() => setAuthModal(authModal === 'login' ? 'register' : 'login')} className="text-[#0052cc] font-bold">
                {authModal === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
              </button>
              <button onClick={() => setAuthModal(null)} className="text-slate-400 font-bold">Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* SOCIAL PROOF TOAST GÓC TRÁI */}
      {liveBuyerToast && (
        <div className="fixed bottom-6 left-6 z-40 bg-white/95 backdrop-blur-md border border-slate-200 shadow-2xl rounded-2xl p-3.5 flex items-center gap-3 max-w-xs">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 font-black flex items-center justify-center text-xs shrink-0">
            5G
          </div>
          <div className="text-xs">
            <div className="font-extrabold text-slate-900">{liveBuyerToast.name}</div>
            <div className="text-slate-500">Vừa đăng ký <strong>{liveBuyerToast.pkg}</strong> ({liveBuyerToast.time})</div>
          </div>
        </div>
      )}

      {/* CHATBOT AI */}
      <div className="fixed bottom-6 right-6 z-40">
        {chatOpen ? (
          <div className="w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border overflow-hidden">
            <div className="bg-gradient-to-r from-[#061229] via-[#0052cc] to-[#0095ff] text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-white text-[#0052cc] font-black flex items-center justify-center text-xs">5G</div>
                <div>
                  <div className="font-extrabold text-sm">Trợ lý số VNPT</div>
                  <div className="text-[11px] text-cyan-200">● Online • Lưu lịch sử MySQL</div>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="h-72 p-3.5 overflow-y-auto space-y-2.5 bg-slate-50 text-sm">
              {messages.map((m, i) => (
                <div key={i} className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-line leading-relaxed ${m.sender === 'user' ? 'bg-[#0052cc] text-white ml-auto rounded-br-none' : 'bg-white border text-slate-800 rounded-bl-none shadow-sm'}`}>
                  {m.text}
                </div>
              ))}
              {chatLoading && <div className="text-xs text-slate-400 italic">Đang tra cứu gói 5G...</div>}
            </div>
            <div className="px-3 py-2 bg-white border-t flex gap-1.5 overflow-x-auto">
              {['Gói 5G tốc độ cao', 'Lắp WiFi 6 gia đình', 'Bảng giá 5G'].map((q) => (
                <button key={q} onClick={() => handleSendChat(q)} className="px-3 py-1 bg-blue-50 text-[#0052cc] rounded-full text-xs font-bold whitespace-nowrap">{q}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="p-2.5 border-t bg-white flex gap-2">
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Nhắn tin cho VNPT 5G..." className="flex-1 text-sm border rounded-full px-4 py-1.5 outline-none" />
              <button type="submit" className="p-2.5 bg-[#0052cc] text-white rounded-full"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        ) : (
          <button onClick={() => setChatOpen(true)} className="w-16 h-16 bg-gradient-to-tr from-[#0052cc] to-[#00b4d8] text-white rounded-2xl shadow-2xl shadow-blue-600/40 flex flex-col items-center justify-center hover:scale-105 transition">
            <Sparkles className="w-5 h-5" />
            <span className="font-black text-[11px] mt-0.5">AI 5G</span>
          </button>
        )}
      </div>
    </div>
  );
}