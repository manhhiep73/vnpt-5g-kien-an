import React, { useState, useEffect, useRef } from 'react';
import {
  Search, CheckCircle2, AlertCircle, LogOut, Send, Sparkles,
  ArrowRight, X, Bell, Download, Scale, Gauge, PackageSearch,
  QrCode, Zap, Wifi, Edit3, EyeOff, Users, BarChart3,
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

const KHU_VUC_5G_MAC_DINH = [
  { id: 1, ma_vung: 'KA-TTN', ten: 'Phường Kiến An (Trần Thành Ngọ)', lat: 20.8086, lng: 106.6361, loai: 'phuong', banKinh: 750, trangThai: 'HOAT_DONG', moTa: 'Khu vực trung tâm hành chính Quận Kiến An, trục Phan Đăng Lưu - Trần Thành Ngọ (vùng minh họa).' },
  { id: 2, ma_vung: 'KA-PL', ten: 'Phường Phù Liễn (Đồi Thiên Văn)', lat: 20.8120, lng: 106.6380, loai: 'phuong', banKinh: 650, trangThai: 'HOAT_DONG', moTa: 'Khu vực Đồi Thiên Văn, lân cận BV Kiến An (vùng phủ sóng minh họa).' },
  { id: 3, ma_vung: 'KA-NS', ten: 'Phường Ngọc Sơn (ĐH Hải Phòng)', lat: 20.8015, lng: 106.6285, loai: 'phuong', banKinh: 700, trangThai: 'HOAT_DONG', moTa: 'Khu vực lân cận Trường Đại học Hải Phòng, trục Hoàng Quốc Việt (vùng minh họa).' },
  { id: 4, ma_vung: 'KA-BNS', ten: 'Phường Bắc Sơn & Nam Sơn', lat: 20.8165, lng: 106.6240, loai: 'phuong', banKinh: 700, trangThai: 'HOAT_DONG', moTa: 'Khu dân cư Cựu Viên và phụ cận tại Kiến An (vùng minh họa).' },
  { id: 5, ma_vung: 'KA-QTLH', ten: 'Phường Quán Trữ & Lãm Hà', lat: 20.8240, lng: 106.6450, loai: 'phuong', banKinh: 800, trangThai: 'HOAT_DONG', moTa: 'Trục Trường Chinh - Lê Duẩn, khu vực Quán Trữ (vùng minh họa).' },
  { id: 6, ma_vung: 'KA-VDH', ten: 'Phường Văn Đẩu & Đồng Hòa', lat: 20.8180, lng: 106.6520, loai: 'phuong', banKinh: 700, trangThai: 'HOAT_DONG', moTa: 'Trục Nguyễn Lương Bằng, khu vực ngã 5 Kiến An (vùng minh họa).' }
];

const MAU_LOAI = { phuong: '#0066ff', kcn: '#ff6b00', 'giao-thong': '#10b981', xa: '#7c3aed', 'dac-khu': '#ec4899' };
const TEN_LOAI = { phuong: 'Phường', kcn: 'KCN / Cảng biển', 'giao-thong': 'Giao thông', xa: 'Xã', 'dac-khu': 'Đặc khu' };

const isValidLatLngRadius = (lat, lng, radius) => {
  const nLat = Number(lat);
  const nLng = Number(lng);
  const nRad = Number(radius);
  return (
    Number.isFinite(nLat) && nLat >= -90 && nLat <= 90 &&
    Number.isFinite(nLng) && nLng >= -180 && nLng <= 180 &&
    Number.isFinite(nRad) && nRad > 0 && nRad <= 50000
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const [packages, setPackages] = useState([]);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [requests, setRequests] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [stats, setStats] = useState({ byStatus: [], totalRevenue: 0 });
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const [coverageZones, setCoverageZones] = useState(KHU_VUC_5G_MAC_DINH);
  const [zoneForm, setZoneForm] = useState({
    ma_vung: '', ten: '', lat: '20.8086', lng: '106.6361',
    loai: 'phuong', banKinh: '700', trangThai: 'HOAT_DONG', moTa: ''
  });

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [compareIds, setCompareIds] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const [quickWard, setQuickWard] = useState(KHU_VUC_5G_MAC_DINH[0].ten);
  const [testingSpeed, setTestingSpeed] = useState(false);
  const [speedResult, setSpeedResult] = useState(null);

  const [lookupKeyword, setLookupKeyword] = useState('');
  const [lookupResults, setLookupResults] = useState(null);
  const [lookupError, setLookupError] = useState('');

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
    price: '', speed_or_data: '', benefits: '', is_featured: true, is_active: true
  });
  const [staffForm, setStaffForm] = useState({ username: '', phone: '', full_name: '', password: '', role_id: 2 });

  const [authModal, setAuthModal] = useState(null);
  const [authForm, setAuthForm] = useState({ full_name: '', phone: '', password: '', address: '' });
  const [authError, setAuthError] = useState('');

  const [selectedPkg, setSelectedPkg] = useState(null);
  const [orderForm, setOrderForm] = useState({ full_name: '', phone: '', install_address: '', note: '' });
  const [createdOrderSuccess, setCreatedOrderSuccess] = useState(null);
  const [toast, setToast] = useState(null);

  const [countdown, setCountdown] = useState(899);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadPkgId, setLeadPkgId] = useState('');

  const [chatOpen, setChatOpen] = useState(false);
  const [chatSessionToken, setChatSessionToken] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Xin chào! Mình là Trợ lý số VNPT 5G Kiến An. Bạn cần tìm thông tin gói cước 5G, vùng phủ sóng hay hướng dẫn gửi yêu cầu đăng ký?' }
  ]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPackages = async () => {
    setLoadingPackages(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'ALL') params.append('category', categoryFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      const res = await fetch(`${API_URL}/packages?${params.toString()}`);
      if (!res.ok) throw new Error('API packages lỗi');
      const data = await res.json();
      setPackages(Array.isArray(data) ? data : []);
    } catch {
      showToast('error', 'Không tải được danh sách gói cước từ máy chủ MySQL');
    } finally {
      setLoadingPackages(false);
    }
  };

  const fetchCoverageZones = async () => {
    try {
      const res = await fetch(`${API_URL}/coverage-zones`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map((z, i) => ({
          id: z.id ?? i + 1,
          ma_vung: z.zone_code || z.ma_vung || `KV-${i + 1}`,
          ten: z.zone_name || z.ten,
          lat: Number(z.latitude ?? z.lat),
          lng: Number(z.longitude ?? z.lng),
          loai: z.coverage_type || z.loai || 'phuong',
          banKinh: Number(z.radius_meters ?? z.banKinh ?? 700),
          trangThai: z.status || z.trangThai || 'HOAT_DONG',
          moTa: z.description || z.moTa || ''
        })).filter((z) => isValidLatLngRadius(z.lat, z.lng, z.banKinh));
        if (mapped.length > 0) {
          setCoverageZones(mapped);
          setQuickWard((prev) => mapped.some((m) => m.ten === prev) ? prev : mapped[0].ten);
        }
      }
    } catch {
      // Giữ danh sách mặc định nếu endpoint chưa triển khai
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
    fetchCoverageZones();
  }, [categoryFilter, searchQuery]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 899));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (token && user) {
      fetchProtectedData(token, user);
      setOrderForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.full_name || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [token, user, activeTab]);

  useEffect(() => {
    if (activeTab !== 'coverage' || !mapContainerRef.current || !window.L) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    const L = window.L;
    const visibleZones = coverageZones.filter((z) => z.trangThai !== 'AN');
    const center = visibleZones[0] ? [visibleZones[0].lat, visibleZones[0].lng] : [20.815, 106.642];
    const map = L.map(mapContainerRef.current).setView(center, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap | Vùng phủ sóng minh họa VNPT Kiến An',
      maxZoom: 19
    }).addTo(map);

    markersRef.current = [];
    visibleZones.forEach((kv) => {
      const mau = MAU_LOAI[kv.loai] || '#0066ff';
      L.circle([kv.lat, kv.lng], {
        color: mau,
        fillColor: mau,
        fillOpacity: 0.14,
        radius: kv.banKinh,
        weight: 2,
        dashArray: '6 4'
      }).addTo(map);

      const icon = L.divIcon({
        className: 'custom-5g-marker',
        html: `<div style="width:20px;height:20px;background:${mau};border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 3px ${mau}33,0 3px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const marker = L.marker([kv.lat, kv.lng], { icon }).addTo(map).bindPopup(`
        <div style="font-family:sans-serif;min-width:220px;">
          <strong style="color:#0066ff;font-size:14px;">${kv.ten}</strong><br/>
          <span style="display:inline-block;background:${mau}22;color:${mau};padding:2px 8px;border-radius:10px;font-size:11px;font-weight:700;margin:4px 0;">${TEN_LOAI[kv.loai] || kv.loai} · Bán kính ${kv.banKinh}m (minh họa)</span>
          <p style="margin:4px 0;font-size:12.5px;color:#475569;">${kv.moTa || ''}</p>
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
  }, [activeTab, coverageZones]);

  const handleSelectZone = (idx) => {
    setSelectedZoneIdx(idx);
    const visibleZones = coverageZones.filter((z) => z.trangThai !== 'AN');
    const kv = visibleZones[idx];
    if (kv && mapInstanceRef.current && markersRef.current[idx]) {
      mapInstanceRef.current.flyTo([kv.lat, kv.lng], 14, { duration: 0.9 });
      setTimeout(() => {
        if (markersRef.current[idx]) markersRef.current[idx].openPopup();
      }, 950);
    }
  };

  const handleAddCoverageZone = async (e) => {
    e.preventDefault();
    if (!isValidLatLngRadius(zoneForm.lat, zoneForm.lng, zoneForm.banKinh)) {
      return showToast('error', 'Vĩ độ [-90..90], kinh độ [-180..180] và bán kính (m) > 0 chưa hợp lệ');
    }
    const payload = {
      zone_code: zoneForm.ma_vung.trim().toUpperCase(),
      zone_name: zoneForm.ten.trim(),
      latitude: Number(zoneForm.lat),
      longitude: Number(zoneForm.lng),
      coverage_type: zoneForm.loai,
      radius_meters: Number(zoneForm.banKinh),
      status: zoneForm.trangThai,
      description: zoneForm.moTa.trim()
    };
    try {
      const res = await fetch(`${API_URL}/coverage-zones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast('success', 'Đã lưu vùng phủ sóng vào MySQL!');
        fetchCoverageZones();
      } else {
        const errData = await res.json().catch(() => ({}));
        return showToast('error', errData.message || 'Không lưu được vùng phủ sóng');
      }
      setZoneForm({ ma_vung: '', ten: '', lat: '20.8086', lng: '106.6361', loai: 'phuong', banKinh: '700', trangThai: 'HOAT_DONG', moTa: '' });
    } catch {
      showToast('error', 'Lỗi kết nối khi lưu vùng phủ sóng');
    }
  };

  const toggleZoneVisibility = async (idx) => {
    const target = coverageZones[idx];
    if (!target) return;
    const nextStatus = target.trangThai === 'AN' ? 'HOAT_DONG' : 'AN';
    try {
      await fetch(`${API_URL}/coverage-zones/${target.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus })
      });
    } catch {
      // Fallback cập nhật local nếu chưa deploy backend mới
    }
    setCoverageZones((prev) => prev.map((item, i) => (i === idx ? { ...item, trangThai: nextStatus } : item)));
    showToast('success', nextStatus === 'AN' ? 'Đã ẩn điểm phủ sóng' : 'Đã hiển thị điểm phủ sóng');
  };

  const handleDeleteZone = async (idx) => {
    const target = coverageZones[idx];
    if (!target || !window.confirm(`Xóa điểm "${target.ten}" khỏi danh sách?`)) return;
    try {
      await fetch(`${API_URL}/coverage-zones/${target.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {
      // Fallback xóa local nếu chưa deploy backend mới
    }
    setCoverageZones((prev) => prev.filter((_, i) => i !== idx));
    showToast('success', 'Đã xóa điểm vùng phủ sóng!');
  };

  const runSpeedTest = () => {
    setTestingSpeed(true);
    setSpeedResult(null);
    setTimeout(() => {
      setTestingSpeed(false);
      setSpeedResult({
        download: (1280 + Math.floor(Math.random() * 440)) + ' Mbps (minh họa)',
        upload: (170 + Math.floor(Math.random() * 50)) + ' Mbps (minh họa)',
        ping: (3 + Math.floor(Math.random() * 4)) + ' ms (minh họa)',
        station: 'BTS-5G-KIENAN-DEMO'
      });
    }, 900);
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
    const payload = authModal === 'login' ? { identifier: authForm.phone.trim(), password: authForm.password } : authForm;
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
        showToast('success', 'Tạo tài khoản thành công! Vui lòng đăng nhập.');
        setAuthModal('login');
      }
    } catch {
      setAuthError('Không kết nối được tới máy chủ API');
    }
  };

  const handleQuickOrderSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPkg) return;
    if (!orderForm.full_name.trim() || !/^[0-9]{9,12}$/.test(orderForm.phone.trim()) || !orderForm.install_address.trim()) {
      return showToast('error', 'Vui lòng nhập đầy đủ họ tên, SĐT hợp lệ và địa chỉ tại Kiến An');
    }
    try {
      const res = await fetch(`${API_URL}/requests/quick`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          package_id: selectedPkg.id,
          full_name: orderForm.full_name.trim(),
          phone: orderForm.phone.trim(),
          install_address: orderForm.install_address.trim(),
          note: orderForm.note.trim(),
          user_id: user?.id || null
        })
      });
      const data = await res.json();
      if (!res.ok) return showToast('error', data.message || 'Không thể gửi yêu cầu đăng ký');

      setCreatedOrderSuccess({
        request_code: data.request_code,
        pkg: selectedPkg,
        customer_name: orderForm.full_name.trim(),
        phone: orderForm.phone.trim()
      });
      setSelectedPkg(null);
      if (token && user) fetchProtectedData(token, user);
    } catch {
      showToast('error', 'Lỗi kết nối máy chủ khi gửi yêu cầu');
    }
  };

  const handleLookupOrder = async (e) => {
    e.preventDefault();
    setLookupError('');
    if (!lookupKeyword.trim()) return;
    try {
      const res = await fetch(`${API_URL}/requests/lookup?keyword=${encodeURIComponent(lookupKeyword.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupResults(null);
        setLookupError(data.message || 'Không thể tra cứu yêu cầu');
        return;
      }
      setLookupResults(Array.isArray(data) ? data : []);
    } catch {
      setLookupResults(null);
      setLookupError('Lỗi kết nối máy chủ khi tra cứu');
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
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return showToast('error', errData.message || 'Không thể cập nhật trạng thái');
      }
      showToast('success', 'Đã cập nhật trạng thái trên MySQL!');
      fetchProtectedData(token, user);
      if (orderDetailModal && orderDetailModal.id === reqId) {
        setOrderDetailModal({ ...orderDetailModal, status: newStatus });
      }
    } catch {
      showToast('error', 'Lỗi kết nối khi cập nhật trạng thái');
    }
  };

  const handleDeleteOrder = async (reqId) => {
    if (!window.confirm('Xóa vĩnh viễn yêu cầu này khỏi MySQL?')) return;
    try {
      const res = await fetch(`${API_URL}/requests/${reqId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return showToast('error', errData.message || 'Không thể xóa yêu cầu');
      }
      showToast('success', 'Đã xóa yêu cầu!');
      setOrderDetailModal(null);
      fetchProtectedData(token, user);
    } catch {
      showToast('error', 'Lỗi kết nối khi xóa yêu cầu');
    }
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    const numericPrice = Number(pkgForm.price);
    if (!pkgForm.package_code.trim() || !pkgForm.package_name.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      return showToast('error', 'Vui lòng nhập mã gói, tên gói và giá cước lớn hơn 0');
    }

    const isEdit = Boolean(editingPkg);
    const url = isEdit ? `${API_URL}/packages/${editingPkg.id}` : `${API_URL}/packages`;
    const method = isEdit ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...pkgForm,
          package_code: pkgForm.package_code.trim().toUpperCase(),
          package_name: pkgForm.package_name.trim(),
          price: numericPrice
        })
      });
      const data = await res.json();
      if (!res.ok) return showToast('error', data.message || 'Thao tác gói cước bị từ chối');
      showToast('success', data.message || 'Đã lưu gói cước vào MySQL!');
      setEditingPkg(null);
      setPkgForm({ package_code: '', package_name: '', category: 'Di động 5G', price: '', speed_or_data: '', benefits: '', is_featured: true, is_active: true });
      fetchPackages();
    } catch {
      showToast('error', 'Lỗi kết nối khi lưu gói cước');
    }
  };

  const handleHidePackage = async (id) => {
    if (!window.confirm('Ngừng hiển thị gói cước này trên trang công khai? Lịch sử yêu cầu cũ vẫn được giữ nguyên.')) return;
    try {
      const res = await fetch(`${API_URL}/packages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return showToast('error', data.message || 'Không thể ngừng hiển thị gói cước');
      showToast('success', data.message || 'Đã ngừng hiển thị gói cước (giữ nguyên lịch sử đơn)');
      fetchPackages();
    } catch {
      showToast('error', 'Lỗi kết nối khi cập nhật trạng thái gói cước');
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/users/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(staffForm)
      });
      const data = await res.json();
      if (!res.ok) return showToast('error', data.message || 'Không thể tạo tài khoản');
      showToast('success', data.message);
      setStaffForm({ username: '', phone: '', full_name: '', password: '', role_id: 2 });
      fetchProtectedData(token, user);
    } catch {
      showToast('error', 'Lỗi kết nối khi tạo tài khoản');
    }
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
      setMessages((prev) => [...prev, { sender: 'bot', text: data.reply || 'Vui lòng liên hệ 1800 1166 để được hỗ trợ.' }]);
    } catch {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'Tạm thời chưa kết nối được trợ lý hỗ trợ, bạn gọi 1800 1166 nhé.' }]);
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
      HOAN_TAT: { label: 'Hoàn tất hỗ trợ', cls: 'bg-emerald-500/15 text-emerald-700 border border-emerald-200' },
      TU_CHOI: { label: 'Đã hủy / Từ chối', cls: 'bg-rose-500/15 text-rose-700 border border-rose-200' }
    };
    const st = map[status] || { label: status, cls: 'bg-slate-100 text-slate-700' };
    return <span className={`px-3 py-1 rounded-full text-xs font-bold ${st.cls}`}>{st.label}</span>;
  };

  return (
    <div translate="no" className="min-h-screen w-full overflow-x-hidden bg-[#f5f7fb] text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {toast && (
        <div className={`fixed top-20 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-2xl text-white text-sm font-bold flex items-center gap-2.5 backdrop-blur-md ${toast.type === 'error' ? 'bg-rose-600/95' : 'bg-emerald-600/95'}`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.text}
        </div>
      )}

      {/* BANNER THÔNG TIN */}
      <div className="bg-gradient-to-r from-[#0052cc] via-[#2563eb] to-[#0891b2] text-white py-2 text-xs font-bold tracking-wide text-center px-3">
        Thông tin dịch vụ 5G VNPT Kiến An – Hải Phòng (Bản demo phục vụ thực tập) • Tổng đài hỗ trợ: 1800 1166
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div onClick={() => setActiveTab('home')} className="cursor-pointer flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0052cc] to-[#00b4d8] text-white font-black flex items-center justify-center shadow-md group-hover:scale-105 transition">
              5G
            </div>
            <div>
              <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 block leading-none">
                VNPT <span className="text-[#0052cc]">5G</span> Kiến An
              </span>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Hải Phòng</span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/60 text-xs font-bold">
            {[
              { id: 'home', label: 'Trang chủ' },
              { id: 'packages', label: 'Gói cước 5G' },
              { id: 'coverage', label: 'Vùng phủ sóng' },
              { id: 'lookup', label: 'Tra cứu yêu cầu' },
              ...(user && user.role === 'customer' ? [{ id: 'my-requests', label: 'Yêu cầu của tôi' }] : []),
              ...(user && (user.role === 'admin' || user.role === 'staff') ? [{ id: 'admin', label: 'Quản trị' }] : [])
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

          <div className="flex items-center gap-2 shrink-0">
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
                <span className="text-xs font-extrabold text-[#0052cc] max-w-[110px] truncate">{user.full_name}</span>
                <button onClick={() => { setUser(null); setToken(null); setActiveTab('home'); }} className="p-1.5 bg-white rounded-xl text-slate-500 hover:text-rose-600 shadow-sm" title="Đăng xuất">
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button onClick={() => { setAuthModal('login'); setAuthError(''); }} className="px-3.5 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 rounded-xl transition">
                  Đăng nhập
                </button>
                <button onClick={() => { setAuthModal('register'); setAuthError(''); }} className="px-3.5 py-2 text-xs font-extrabold bg-[#0052cc] text-white rounded-xl hover:bg-blue-700 transition shadow-sm">
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex lg:hidden items-center gap-1.5 px-3 py-2 bg-slate-50 border-t overflow-x-auto text-xs font-bold">
          {[
            { id: 'home', label: 'Trang chủ' },
            { id: 'packages', label: 'Gói cước 5G' },
            { id: 'coverage', label: 'Vùng phủ sóng' },
            { id: 'lookup', label: 'Tra cứu' },
            ...(user && user.role === 'customer' ? [{ id: 'my-requests', label: 'Yêu cầu của tôi' }] : []),
            ...(user && (user.role === 'admin' || user.role === 'staff') ? [{ id: 'admin', label: 'Quản trị' }] : [])
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap ${activeTab === tab.id ? 'bg-[#0052cc] text-white' : 'bg-white text-slate-600 border'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* NỘI DUNG CHÍNH */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div className="space-y-14 pb-20">
            <section className="relative overflow-hidden bg-gradient-to-br from-[#061229] via-[#0a2351] to-[#0052cc] text-white pt-14 pb-24 px-4">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />
              <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center relative z-10">
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-cyan-200 backdrop-blur-md">
                    <Sparkles className="w-3.5 h-3.5" /> Thông tin dịch vụ 5G • VNPT Kiến An – Hải Phòng
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-black leading-[1.15] tracking-tight">
                    Cổng thông tin dịch vụ 5G <br />
                    <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-white bg-clip-text text-transparent">
                      VNPT Kiến An – Hải Phòng.
                    </span>
                  </h1>
                  <p className="text-blue-100/90 text-sm sm:text-base max-w-xl leading-relaxed">
                    Tra cứu danh mục gói cước 5G, xem bản đồ vùng phủ sóng tham khảo tại khu vực Kiến An và gửi yêu cầu hỗ trợ đăng ký cơ bản. Lưu ý: Gửi yêu cầu chỉ ghi nhận nhu cầu hỗ trợ, chưa đồng nghĩa dịch vụ 5G đã được kích hoạt.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button onClick={() => setActiveTab('packages')} className="px-6 py-3.5 bg-white text-[#0052cc] hover:bg-blue-50 font-black rounded-2xl shadow-xl flex items-center gap-2 text-sm transition">
                      Xem gói cước 5G <ArrowRight className="w-4 h-4" />
                    </button>
                    <button onClick={() => setActiveTab('coverage')} className="px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold rounded-2xl text-sm backdrop-blur-md flex items-center gap-2 transition">
                      <MapPin className="w-4 h-4" /> Bản đồ vùng phủ sóng
                    </button>
                    <button onClick={() => setActiveTab('lookup')} className="px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold rounded-2xl text-sm backdrop-blur-md flex items-center gap-2 transition">
                      <PackageSearch className="w-4 h-4" /> Tra cứu yêu cầu
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs tracking-wider uppercase text-cyan-200 flex items-center gap-2">
                        <Gauge className="w-4 h-4" /> Kiểm thử thông số mô phỏng
                      </span>
                      <span className="text-[11px] bg-white/15 text-blue-100 px-2.5 py-1 rounded-full font-bold">Số liệu minh họa</span>
                    </div>

                    {speedResult ? (
                      <div className="grid grid-cols-3 gap-2.5 text-center">
                        <div className="bg-slate-950/50 border border-white/10 p-3 rounded-2xl">
                          <div className="text-[10px] text-slate-300 font-bold">TẢI XUỐNG</div>
                          <div className="text-xs sm:text-sm font-black text-cyan-300 mt-1">{speedResult.download}</div>
                        </div>
                        <div className="bg-slate-950/50 border border-white/10 p-3 rounded-2xl">
                          <div className="text-[10px] text-slate-300 font-bold">TẢI LÊN</div>
                          <div className="text-xs sm:text-sm font-black text-emerald-300 mt-1">{speedResult.upload}</div>
                        </div>
                        <div className="bg-slate-950/50 border border-white/10 p-3 rounded-2xl">
                          <div className="text-[10px] text-slate-300 font-bold">ĐỘ TRỄ</div>
                          <div className="text-xs sm:text-sm font-black text-amber-300 mt-1">{speedResult.ping}</div>
                        </div>
                        <div className="col-span-3 text-xs text-blue-100">Mẫu kết quả: <strong>{speedResult.station}</strong></div>
                      </div>
                    ) : (
                      <div className="py-2 text-center">
                        <div className="text-2xl sm:text-3xl font-black tracking-tight text-white">Thông số tham khảo</div>
                        <p className="text-xs text-blue-100/80 mt-1">Kết quả kiểm thử dưới đây chỉ phục vụ minh họa giao diện</p>
                      </div>
                    )}

                    <button
                      onClick={runSpeedTest}
                      disabled={testingSpeed}
                      className="w-full py-3 bg-gradient-to-r from-cyan-400 to-sky-400 hover:opacity-95 text-slate-950 font-black rounded-2xl transition text-xs uppercase tracking-wider shadow-lg"
                    >
                      {testingSpeed ? 'Đang chạy mô phỏng...' : 'Chạy mô phỏng thông số'}
                    </button>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-cyan-300 shrink-0 ml-1" />
                    <select
                      value={quickWard}
                      onChange={(e) => setQuickWard(e.target.value)}
                      className="bg-transparent text-white text-xs font-bold flex-1 min-w-0 outline-none cursor-pointer"
                    >
                      {coverageZones.filter((z) => z.trangThai !== 'AN').map((kv, i) => (
                        <option key={kv.id || i} value={kv.ten} className="text-slate-900">{kv.ten} (vùng minh họa)</option>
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

            {/* THẺ THÔNG SỐ MINH HỌA */}
            <section className="max-w-7xl mx-auto px-4 -mt-12 relative z-20">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: <Wifi className="w-5 h-5 text-[#0052cc]" />, val: '5G SA', label: 'Công nghệ tham chiếu' },
                  { icon: <Zap className="w-5 h-5 text-amber-500" />, val: 'Kiến An', label: 'Địa bàn khảo sát' },
                  { icon: <Gauge className="w-5 h-5 text-emerald-600" />, val: 'Leaflet.js', label: 'Bản đồ vùng phủ sóng' },
                  { icon: <Headphones className="w-5 h-5 text-indigo-600" />, val: '1800 1166', label: 'Tổng đài hỗ trợ' }
                ].map((item, idx) => (
                  <div key={idx} className="bg-white rounded-3xl p-5 shadow-lg shadow-slate-200/70 border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">{item.icon}</div>
                    <div>
                      <div className="text-xl font-black text-slate-900">{item.val}</div>
                      <div className="text-xs font-bold text-slate-500">{item.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* GỬI NHANH YÊU CẦU HỖ TRỢ */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="bg-gradient-to-r from-[#0052cc] via-[#1d4ed8] to-[#0284c7] rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 bg-black/20 px-3 py-1 rounded-full text-xs font-bold">
                    Thời gian bộ đếm giao diện: {String(Math.floor(countdown / 60)).padStart(2, '0')}:{String(countdown % 60).padStart(2, '0')}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black">Gửi nhanh yêu cầu hỗ trợ đăng ký gói cước 5G</h3>
                  <p className="text-xs md:text-sm text-blue-100">Nhập số điện thoại để mở biểu mẫu gửi yêu cầu hỗ trợ (chưa kích hoạt dịch vụ tự động).</p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const chosen = packages.find((p) => String(p.id) === String(leadPkgId)) || packages[0];
                    if (!chosen) return showToast('error', 'Chưa có gói cước khả dụng để chọn');
                    setSelectedPkg(chosen);
                    setOrderForm({ full_name: user?.full_name || '', phone: leadPhone, install_address: 'Kiến An, Hải Phòng', note: 'Yêu cầu hỗ trợ tư vấn gói cước' });
                  }}
                  className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto"
                >
                  <select
                    value={leadPkgId}
                    onChange={(e) => setLeadPkgId(e.target.value)}
                    className="px-4 py-3 rounded-2xl text-slate-900 text-xs font-extrabold outline-none bg-white"
                  >
                    <option value="">Chọn gói cước...</option>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>{p.package_name} ({Number(p.price).toLocaleString('vi-VN')}đ)</option>
                    ))}
                  </select>
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{9,12}"
                    placeholder="Nhập SĐT..."
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="px-4 py-3 rounded-2xl text-slate-900 text-xs font-bold outline-none bg-white min-w-[170px]"
                  />
                  <button type="submit" className="px-6 py-3 bg-slate-950 hover:bg-slate-900 text-white font-black rounded-2xl text-xs uppercase tracking-wider whitespace-nowrap shadow-lg">
                    Gửi yêu cầu
                  </button>
                </form>
              </div>
            </section>

            {/* DANH SÁCH GÓI CƯỚC */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-[#0052cc]">Danh mục tham khảo</span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Gói cước 5G & Dịch vụ tại Kiến An</h2>
                </div>
                <div className="flex items-center gap-3">
                  {compareIds.length > 0 && (
                    <button onClick={() => setCompareModalOpen(true)} className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-2xl shadow flex items-center gap-2 text-xs">
                      <Scale className="w-4 h-4" /> So sánh ({compareIds.length})
                    </button>
                  )}
                  <button onClick={() => setActiveTab('packages')} className="text-xs font-extrabold text-[#0052cc] hover:underline flex items-center gap-1">
                    Xem tất cả gói cước <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {loadingPackages ? (
                <div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 border">Đang tải danh sách gói cước...</div>
              ) : packages.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 border">Hiện chưa có gói cước nào đang hiển thị.</div>
              ) : (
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
                            {g.category}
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
                          <span className={`text-xs ${idx === 0 ? 'text-slate-300' : 'text-slate-500'}`}>/ chu kỳ</span>
                        </div>

                        <div className={`mt-4 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold ${idx === 0 ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-800'}`}>
                          {g.speed_or_data}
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
                        Gửi yêu cầu đăng ký
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* QUY TRÌNH TIẾP NHẬN YÊU CẦU */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 md:p-10 shadow-sm grid md:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black flex items-center justify-center">01</div>
                  <h3 className="text-lg font-black">Chọn gói & Gửi yêu cầu</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Điền họ tên, số điện thoại và địa chỉ tại khu vực Kiến An để ghi nhận yêu cầu hỗ trợ.</p>
                </div>
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500 text-white font-black flex items-center justify-center">02</div>
                  <h3 className="text-lg font-black">Lưu tập trung trên MySQL</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Yêu cầu được gửi qua API và lưu trữ trên cơ sở dữ liệu MySQL để theo dõi trạng thái.</p>
                </div>
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white font-black flex items-center justify-center">03</div>
                  <h3 className="text-lg font-black">Tra cứu trạng thái xử lý</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Người gửi có thể tra cứu lại tiến độ xử lý yêu cầu bằng mã yêu cầu hoặc số điện thoại.</p>
                </div>
              </div>
            </section>
          </div>
        )}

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

            {loadingPackages ? (
              <div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 border">Đang tải gói cước...</div>
            ) : packages.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 border">Không tìm thấy gói cước phù hợp.</div>
            ) : (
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
                      <div className="text-2xl font-black text-[#0052cc] mt-2">{Number(g.price).toLocaleString('vi-VN')}đ</div>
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
                      Gửi yêu cầu đăng ký
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'coverage' && (
          <div className="max-w-7xl mx-auto px-4 py-10 space-y-4">
            <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl p-4 text-xs leading-relaxed">
              <strong>Lưu ý bản đồ vùng phủ sóng:</strong> Nền bản đồ OpenStreetMap qua Leaflet.js; các điểm và vòng tròn bán kính (đơn vị mét) tại khu vực Kiến An – Hải Phòng là <strong>vùng minh họa</strong> phục vụ trực quan hóa thông tin tham khảo (chưa phải dữ liệu đo kiểm vô tuyến chính thức được VNPT xác nhận).
            </div>

            <div className="grid md:grid-cols-12 gap-6">
              <div className="md:col-span-4 bg-white rounded-3xl border p-5 shadow-sm max-h-[560px] overflow-y-auto space-y-2">
                <h3 className="font-black text-xs uppercase tracking-wider text-slate-500 mb-2">Điểm / vùng phủ sóng 5G Kiến An</h3>
                <div className="flex flex-wrap gap-2 pb-2 text-[11px] font-bold">
                  {Object.entries(TEN_LOAI).map(([k, label]) => (
                    <span key={k} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: MAU_LOAI[k] }} /> {label}
                    </span>
                  ))}
                </div>

                {coverageZones.filter((z) => z.trangThai !== 'AN').map((kv, idx) => (
                  <div
                    key={kv.id || idx}
                    onClick={() => handleSelectZone(idx)}
                    style={{ borderLeftColor: MAU_LOAI[kv.loai] || '#0066ff' }}
                    className={`p-3.5 rounded-2xl cursor-pointer border-l-4 transition text-sm ${selectedZoneIdx === idx ? 'bg-blue-50 font-bold' : 'bg-slate-50 hover:bg-slate-100'}`}
                  >
                    <div>{kv.ten}</div>
                    <div className="text-xs text-slate-500 font-normal">{TEN_LOAI[kv.loai] || kv.loai} · Bán kính minh họa ~{kv.banKinh}m</div>
                  </div>
                ))}
              </div>
              <div className="md:col-span-8">
                <div ref={mapContainerRef} className="w-full h-[560px] rounded-3xl shadow-lg border-4 border-white z-10" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'lookup' && (
          <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
            <div className="bg-white p-8 rounded-3xl border shadow-sm text-center space-y-4">
              <h2 className="text-2xl font-black text-slate-900">Tra cứu trạng thái yêu cầu đăng ký</h2>
              <p className="text-sm text-slate-500">Nhập Mã yêu cầu (VD: <code className="bg-slate-100 px-1.5 py-0.5 rounded">REQ-2026-8001</code>) hoặc Số điện thoại đã đăng ký để kiểm tra trạng thái xử lý.</p>
              <form onSubmit={handleLookupOrder} className="flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
                <input required value={lookupKeyword} onChange={(e) => setLookupKeyword(e.target.value)} placeholder="Nhập Mã yêu cầu hoặc SĐT..." className="flex-1 border-2 border-slate-200 focus:border-[#0052cc] rounded-2xl px-4 py-3 text-sm font-semibold outline-none" />
                <button type="submit" className="px-6 py-3 bg-[#0052cc] text-white font-bold rounded-2xl hover:bg-blue-700">Tra cứu</button>
              </form>
            </div>

            {lookupError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl text-sm font-semibold text-center">{lookupError}</div>
            )}

            {lookupResults && (
              <div className="space-y-4">
                {lookupResults.length === 0 ? (
                  <div className="bg-white p-6 rounded-3xl border text-center text-sm text-slate-500">Không tìm thấy yêu cầu nào khớp với &ldquo;{lookupKeyword}&rdquo;.</div>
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
                          <div className="text-[11px] font-black text-slate-400 uppercase">Lịch sử cập nhật trạng thái:</div>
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

        {activeTab === 'my-requests' && user && (
          <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="bg-white p-6 rounded-3xl border shadow-sm">
              <h2 className="text-xl font-black mb-4">Yêu cầu đăng ký của bạn</h2>
              {requests.length === 0 ? (
                <div className="text-sm text-slate-500 py-6 text-center">Bạn chưa có yêu cầu đăng ký nào.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="p-3.5">Mã yêu cầu</th>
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
              )}
            </div>
          </div>
        )}

        {activeTab === 'admin' && user && (user.role === 'admin' || user.role === 'staff') && (
          <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
            <div className="bg-slate-900 text-white p-4 rounded-3xl flex flex-wrap justify-between items-center gap-4 shadow-xl">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'orders', label: 'Quản lý Yêu cầu' },
                  { id: 'analytics', label: 'Thống kê & Tổng hợp' },
                  ...(user.role === 'admin' ? [
                    { id: 'packages', label: 'Quản lý Gói cước' },
                    { id: 'coverage-admin', label: 'Vùng phủ sóng Kiến An' },
                    { id: 'staff', label: 'Tài khoản nội bộ' }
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
                <Download className="w-3.5 h-3.5" /> Xuất CSV
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">TỔNG YÊU CẦU</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{requests.length}</div>
              </div>
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">GIÁ TRỊ GÓI HOÀN TẤT</div>
                <div className="text-2xl font-black text-emerald-600 mt-1">{Number(stats.totalRevenue || 0).toLocaleString('vi-VN')}đ</div>
              </div>
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">GÓI CƯỚC ĐANG HIỂN THỊ</div>
                <div className="text-2xl font-black text-[#0052cc] mt-1">{packages.length}</div>
              </div>
              <div className="bg-white p-5 rounded-3xl border shadow-sm">
                <div className="text-xs text-slate-400 font-bold">ĐIỂM PHỦ SÓNG MINH HỌA</div>
                <div className="text-2xl font-black text-indigo-600 mt-1">{coverageZones.filter((z) => z.trangThai !== 'AN').length}</div>
              </div>
            </div>

            {adminSubTab === 'orders' && (
              <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h2 className="text-lg font-black">Danh sách Yêu cầu đăng ký ({filteredAdminRequests.length})</h2>
                  <div className="inline-flex bg-slate-100 p-1 rounded-2xl">
                    <button onClick={() => setAdminViewMode('table')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${adminViewMode === 'table' ? 'bg-white text-[#0052cc] shadow-sm' : 'text-slate-600'}`}>
                      Bảng chi tiết
                    </button>
                    <button onClick={() => setAdminViewMode('kanban')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${adminViewMode === 'kanban' ? 'bg-white text-[#0052cc] shadow-sm' : 'text-slate-600'}`}>
                      Kéo thả trạng thái
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <input type="text" placeholder="Tìm mã yêu cầu, tên, SĐT..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} className="border rounded-2xl px-4 py-2 text-sm min-w-[240px]" />
                  <select value={adminStatusFilter} onChange={(e) => setAdminStatusFilter(e.target.value)} className="border rounded-2xl px-4 py-2 text-sm font-bold">
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="CHO_TIEP_NHAN">Chờ tiếp nhận</option>
                    <option value="DANG_XU_LY">Đang xử lý</option>
                    <option value="HOAN_TAT">Hoàn tất hỗ trợ</option>
                    <option value="TU_CHOI">Đã hủy / Từ chối</option>
                  </select>
                </div>

                {filteredAdminRequests.length === 0 ? (
                  <div className="text-sm text-slate-500 py-8 text-center">Không có yêu cầu phù hợp với bộ lọc hiện tại.</div>
                ) : adminViewMode === 'table' ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                        <tr>
                          <th className="p-3.5">Mã</th>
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
                            <td className="p-3.5"><strong>{r.customer_name}</strong><br /><span className="text-xs text-slate-500">{r.customer_phone}</span></td>
                            <td className="p-3.5 font-bold">{r.package_name}</td>
                            <td className="p-3.5 text-xs max-w-[200px]">{r.install_address}</td>
                            <td className="p-3.5">{renderStatusPill(r.status)}</td>
                            <td className="p-3.5 flex items-center gap-2">
                              <select value={r.status} onChange={(e) => handleUpdateStatus(r.id, e.target.value)} className="border rounded-xl px-2.5 py-1.5 text-xs font-bold bg-white">
                                <option value="CHO_TIEP_NHAN">Chờ tiếp nhận</option>
                                <option value="DANG_XU_LY">Đang xử lý</option>
                                <option value="HOAN_TAT">Hoàn tất hỗ trợ</option>
                                <option value="TU_CHOI">Đã hủy / Từ chối</option>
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
                      { id: 'CHO_TIEP_NHAN', title: 'Chờ tiếp nhận', border: 'border-sky-500' },
                      { id: 'DANG_XU_LY', title: 'Đang xử lý', border: 'border-amber-500' },
                      { id: 'HOAN_TAT', title: 'Hoàn tất hỗ trợ', border: 'border-emerald-500' },
                      { id: 'TU_CHOI', title: 'Đã hủy / Từ chối', border: 'border-rose-500' }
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
                          className="bg-slate-100/80 rounded-2xl p-3.5 min-h-[340px] border"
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
                                <div className="text-xs text-slate-500">{item.customer_phone}</div>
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
                  <div>
                    <h3 className="text-lg font-black flex items-center gap-2 text-slate-900">
                      <BarChart3 className="w-5 h-5 text-[#0052cc]" /> Thống kê yêu cầu theo trạng thái
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Tổng hợp từ dữ liệu yêu cầu hiện có trên hệ thống</p>
                  </div>
                  {(() => {
                    const totalAllOrders = requests.length || 1;
                    const statusBreakdown = [
                      { label: 'Hoàn tất hỗ trợ', count: requests.filter((r) => r.status === 'HOAN_TAT').length, color: 'bg-emerald-500', text: 'text-emerald-700' },
                      { label: 'Đang xử lý', count: requests.filter((r) => r.status === 'DANG_XU_LY').length, color: 'bg-amber-500', text: 'text-amber-700' },
                      { label: 'Chờ tiếp nhận', count: requests.filter((r) => r.status === 'CHO_TIEP_NHAN').length, color: 'bg-sky-500', text: 'text-sky-700' },
                      { label: 'Đã hủy / Từ chối', count: requests.filter((r) => r.status === 'TU_CHOI').length, color: 'bg-rose-500', text: 'text-rose-700' }
                    ];
                    return (
                      <div className="space-y-3">
                        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
                          {statusBreakdown.map((st, idx) => (
                            <div
                              key={idx}
                              style={{ width: `${(st.count / totalAllOrders) * 100}%` }}
                              className={`${st.color} transition-all duration-500`}
                            />
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {statusBreakdown.map((st, idx) => (
                            <div key={idx} className="bg-slate-50 p-3.5 rounded-2xl border flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-700">{st.label}</span>
                              <strong className={`text-base ${st.text}`}>{st.count}</strong>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="md:col-span-5 bg-white p-6 rounded-3xl border shadow-sm space-y-3">
                  <h3 className="text-lg font-black">Danh sách liên hệ nhiều yêu cầu</h3>
                  {topCustomers.length === 0 ? (
                    <p className="text-xs text-slate-400">Chưa có dữ liệu yêu cầu.</p>
                  ) : (
                    topCustomers.slice(0, 5).map((c, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border flex items-center justify-between">
                        <div>
                          <span className="text-xs font-black px-2 py-0.5 rounded-lg bg-blue-100 text-blue-800 mr-2">#{idx + 1}</span>
                          <strong className="text-sm">{c.name}</strong>
                          <div className="text-xs text-slate-500 mt-0.5">{c.phone} · {c.completedOrders}/{c.totalOrders} hoàn tất</div>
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
                  <h3 className="text-lg font-black">{editingPkg ? `Sửa gói: ${editingPkg.package_name}` : 'Thêm gói cước 5G'}</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <input required disabled={Boolean(editingPkg)} placeholder="Mã gói (VD: 5G250) *" value={pkgForm.package_code} onChange={(e) => setPkgForm({ ...pkgForm, package_code: e.target.value })} className="border p-2.5 rounded-2xl text-sm disabled:bg-slate-100" />
                    <input required placeholder="Tên gói cước *" value={pkgForm.package_name} onChange={(e) => setPkgForm({ ...pkgForm, package_name: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                    <select value={pkgForm.category} onChange={(e) => setPkgForm({ ...pkgForm, category: e.target.value })} className="border p-2.5 rounded-2xl text-sm">
                      <option value="Di động 5G">Di động 5G</option>
                      <option value="Home 5G / WiFi">Home 5G / WiFi</option>
                      <option value="Combo Gia đình">Combo Gia đình</option>
                      <option value="Doanh nghiệp">Doanh nghiệp</option>
                    </select>
                    <input required type="number" min="1000" step="1000" placeholder="Giá cước (VNĐ > 0) *" value={pkgForm.price} onChange={(e) => setPkgForm({ ...pkgForm, price: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                    <input required placeholder="Tốc độ / Dung lượng *" value={pkgForm.speed_or_data} onChange={(e) => setPkgForm({ ...pkgForm, speed_or_data: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                    <input required placeholder="Thông tin / Ưu đãi *" value={pkgForm.benefits} onChange={(e) => setPkgForm({ ...pkgForm, benefits: e.target.value })} className="border p-2.5 rounded-2xl text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="px-6 py-2.5 bg-[#0052cc] text-white text-xs font-extrabold rounded-2xl">
                      {editingPkg ? 'Lưu thay đổi' : 'Thêm gói cước'}
                    </button>
                    {editingPkg && (
                      <button type="button" onClick={() => { setEditingPkg(null); setPkgForm({ package_code: '', package_name: '', category: 'Di động 5G', price: '', speed_or_data: '', benefits: '', is_featured: true, is_active: true }); }} className="px-4 py-2.5 bg-slate-100 text-xs font-bold rounded-2xl">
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
                            <button onClick={() => { setEditingPkg(p); setPkgForm(p); }} className="p-2 bg-blue-50 text-[#0052cc] rounded-xl" title="Chỉnh sửa"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => handleHidePackage(p.id)} className="p-2 bg-amber-50 text-amber-700 rounded-xl" title="Ngừng hiển thị (giữ lịch sử đơn)"><EyeOff className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminSubTab === 'coverage-admin' && user.role === 'admin' && (
              <div className="space-y-6">
                <form onSubmit={handleAddCoverageZone} className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
                  <div>
                    <h3 className="text-lg font-black">Thêm điểm / vùng phủ sóng minh họa tại Kiến An</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Điền thông tin từng ô bên dưới để hiển thị vòng tròn minh họa lên bản đồ vùng phủ sóng.</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 text-xs">
                    <label className="space-y-1 block">
                      <span className="font-bold text-slate-700">Mã vùng *</span>
                      <input required placeholder="VD: KA-04" value={zoneForm.ma_vung} onChange={(e) => setZoneForm({ ...zoneForm, ma_vung: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="font-bold text-slate-700">Tên khu vực *</span>
                      <input required placeholder="VD: Phường Bắc Sơn" value={zoneForm.ten} onChange={(e) => setZoneForm({ ...zoneForm, ten: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="font-bold text-slate-700">Loại khu vực</span>
                      <select value={zoneForm.loai} onChange={(e) => setZoneForm({ ...zoneForm, loai: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm">
                        <option value="phuong">Phường</option>
                        <option value="kcn">KCN / Cảng biển</option>
                        <option value="giao-thong">Giao thông</option>
                        <option value="xa">Xã</option>
                        <option value="dac-khu">Đặc khu</option>
                      </select>
                    </label>
                    <label className="space-y-1 block">
                      <span className="font-bold text-slate-700">Vĩ độ (Latitude) *</span>
                      <input required type="number" step="any" placeholder="VD: 20.8086" value={zoneForm.lat} onChange={(e) => setZoneForm({ ...zoneForm, lat: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="font-bold text-slate-700">Kinh độ (Longitude) *</span>
                      <input required type="number" step="any" placeholder="VD: 106.6361" value={zoneForm.lng} onChange={(e) => setZoneForm({ ...zoneForm, lng: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="font-bold text-slate-700">Bán kính vòng tròn (mét) *</span>
                      <input required type="number" min="1" placeholder="VD: 700" value={zoneForm.banKinh} onChange={(e) => setZoneForm({ ...zoneForm, banKinh: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                    </label>
                    <label className="space-y-1 block md:col-span-3">
                      <span className="font-bold text-slate-700">Mô tả điểm phủ sóng</span>
                      <input placeholder="VD: Khu vực trung tâm phường, vùng minh họa tham khảo..." value={zoneForm.moTa} onChange={(e) => setZoneForm({ ...zoneForm, moTa: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                    </label>
                  </div>
                  <button type="submit" className="px-6 py-2.5 bg-[#0052cc] text-white text-xs font-extrabold rounded-2xl">
                    + Thêm điểm lên bản đồ
                  </button>
                </form>

                <div className="bg-white p-6 rounded-3xl border shadow-sm overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-3">Mã</th>
                        <th className="p-3">Khu vực</th>
                        <th className="p-3">Vĩ độ / Kinh độ</th>
                        <th className="p-3">Bán kính (m)</th>
                        <th className="p-3">Trạng thái</th>
                        <th className="p-3">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {coverageZones.map((z, idx) => (
                        <tr key={z.id || idx}>
                          <td className="p-3 font-mono font-bold">{z.ma_vung}</td>
                          <td className="p-3 font-bold">{z.ten}</td>
                          <td className="p-3 text-xs">{z.lat}, {z.lng}</td>
                          <td className="p-3">{z.banKinh}m</td>
                          <td className="p-3 text-xs font-bold">{z.trangThai === 'AN' ? 'Đang ẩn' : 'Đang hiển thị'}</td>
                          <td className="p-3 flex items-center gap-2">
                            <button onClick={() => toggleZoneVisibility(idx)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold">
                              {z.trangThai === 'AN' ? 'Hiện lại' : 'Ẩn điểm'}
                            </button>
                            <button onClick={() => handleDeleteZone(idx)} className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold">
                              Xóa
                            </button>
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
                  <input required placeholder="Họ và tên *" value={staffForm.full_name} onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <input required placeholder="Tên đăng nhập *" value={staffForm.username} onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <input required placeholder="Số điện thoại *" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <input required type="password" placeholder="Mật khẩu khởi tạo *" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} className="w-full border p-2.5 rounded-2xl text-sm" />
                  <select value={staffForm.role_id} onChange={(e) => setStaffForm({ ...staffForm, role_id: Number(e.target.value) })} className="w-full border p-2.5 rounded-2xl text-sm font-bold">
                    <option value={2}>Nhân viên hỗ trợ</option>
                    <option value={1}>Quản trị viên (Admin)</option>
                  </select>
                  <button type="submit" className="w-full py-3 bg-slate-900 text-white text-xs font-extrabold rounded-2xl">Tạo tài khoản</button>
                </form>

                <div className="md:col-span-7 bg-white p-6 rounded-3xl border shadow-sm overflow-x-auto">
                  <h3 className="text-lg font-black mb-4">Danh sách tài khoản</h3>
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
              Website thông tin dịch vụ 5G phục vụ đề tài thực tập tại địa bàn Kiến An – Hải Phòng (bản demo học tập/kiểm thử, không thay thế hệ thống vận hành chính thức của VNPT).
            </p>
            <div className="flex items-center gap-2 text-cyan-300 font-bold">
              <MapPin className="w-4 h-4" /> Số 2 Phan Đăng Lưu, Quận Kiến An, Thành phố Hải Phòng
            </div>
          </div>
          <div className="space-y-2.5">
            <div className="font-black text-white uppercase tracking-wider">Chức năng chính</div>
            <div onClick={() => setActiveTab('packages')} className="hover:text-white cursor-pointer">Gói cước 5G</div>
            <div onClick={() => setActiveTab('coverage')} className="hover:text-white cursor-pointer">Bản đồ vùng phủ sóng 5G</div>
            <div onClick={() => setActiveTab('lookup')} className="hover:text-white cursor-pointer">Tra cứu trạng thái yêu cầu</div>
          </div>
          <div className="space-y-2.5">
            <div className="font-black text-white uppercase tracking-wider">Thông tin hỗ trợ</div>
            <div className="flex items-center gap-2 text-base font-black text-white"><PhoneCall className="w-4 h-4 text-cyan-400" /> 1800 1166</div>
            <div className="text-slate-400">Địa bàn: Kiến An, Hải Phòng</div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-slate-500">
          © 2026 Website thông tin dịch vụ 5G VNPT Kiến An – Hải Phòng (Bản demo phục vụ thực tập).
        </div>
      </footer>

      {/* MODAL CHI TIẾT YÊU CẦU */}
      {orderDetailModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-black text-[#0052cc]">Chi tiết yêu cầu {orderDetailModal.request_code}</h3>
              <button onClick={() => setOrderDetailModal(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Người gửi</span><strong>{orderDetailModal.customer_name}</strong></div>
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Số điện thoại</span><strong>{orderDetailModal.customer_phone}</strong></div>
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Gói cước</span><strong>{orderDetailModal.package_name}</strong></div>
              <div className="bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Giá cước</span><strong className="text-[#0052cc]">{Number(orderDetailModal.price).toLocaleString('vi-VN')}đ</strong></div>
              <div className="col-span-2 bg-slate-50 p-3 rounded-2xl"><span className="text-slate-400 block">Địa chỉ</span><strong>{orderDetailModal.install_address}</strong></div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl space-y-2 max-h-40 overflow-y-auto">
              <div className="text-[11px] font-black text-slate-400 uppercase flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Lịch sử cập nhật</div>
              {orderHistory.length === 0 ? (
                <div className="text-xs text-slate-400">Chưa có lịch sử cập nhật bổ sung.</div>
              ) : (
                orderHistory.map((h, i) => (
                  <div key={i} className="text-xs text-slate-700">• {new Date(h.created_at).toLocaleString('vi-VN')}: <strong>{h.action_note}</strong></div>
                ))
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              {user?.role === 'admin' && (
                <button onClick={() => handleDeleteOrder(orderDetailModal.id)} className="px-4 py-2 bg-rose-50 text-rose-600 font-bold rounded-xl text-xs">
                  Xóa yêu cầu
                </button>
              )}
              <button onClick={() => setOrderDetailModal(null)} className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs ml-auto">Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL GỬI YÊU CẦU ĐĂNG KÝ GÓI */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-[#0052cc]">Gửi yêu cầu gói: {selectedPkg.package_name}</h3>
            <p className="text-xs text-slate-500">Cước phí tham khảo: <strong className="text-slate-900">{Number(selectedPkg.price).toLocaleString('vi-VN')}đ</strong> • {selectedPkg.speed_or_data}</p>
            <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-xl">Lưu ý: Gửi biểu mẫu này chỉ ghi nhận yêu cầu hỗ trợ đăng ký, chưa đồng nghĩa dịch vụ 5G đã được kích hoạt.</p>
            <form onSubmit={handleQuickOrderSubmit} className="space-y-3">
              <input required placeholder="Họ và tên *" value={orderForm.full_name} onChange={(e) => setOrderForm({ ...orderForm, full_name: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <input required type="tel" pattern="[0-9]{9,12}" title="Nhập số điện thoại 9-12 chữ số" placeholder="Số điện thoại *" value={orderForm.phone} onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <input required placeholder="Địa chỉ tại Kiến An – Hải Phòng *" value={orderForm.install_address} onChange={(e) => setOrderForm({ ...orderForm, install_address: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <input placeholder="Ghi chú thêm..." value={orderForm.note} onChange={(e) => setOrderForm({ ...orderForm, note: e.target.value })} className="w-full border p-3 rounded-2xl text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSelectedPkg(null)} className="px-4 py-2.5 text-xs bg-slate-100 rounded-2xl font-bold">Hủy</button>
                <button type="submit" className="px-6 py-2.5 text-xs bg-[#0052cc] text-white font-extrabold rounded-2xl shadow-lg">Gửi yêu cầu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL XÁC NHẬN GHI NHẬN YÊU CẦU */}
      {createdOrderSuccess && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-black text-slate-900">Đã ghi nhận yêu cầu!</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mã tra cứu: <strong className="text-[#0052cc] font-mono text-sm">{createdOrderSuccess.request_code}</strong><br />
              Thông tin liên hệ: <strong>{createdOrderSuccess.phone}</strong>. Việc gửi yêu cầu chỉ ghi nhận nhu cầu hỗ trợ, chưa phải kích hoạt dịch vụ 5G.
            </p>
            <div className="bg-slate-50 p-4 rounded-2xl space-y-2">
              <div className="text-xs font-extrabold text-slate-700 flex items-center justify-center gap-1">
                <QrCode className="w-4 h-4" /> Mã QR tham khảo (Mô phỏng demo, không phát sinh giao dịch thật)
              </div>
              <img
                src={`https://img.vietqr.io/image/MB-00007325555-compact2.png?amount=${createdOrderSuccess.pkg.price}&addInfo=VNPT5G%20${createdOrderSuccess.request_code}&accountName=PHAM%20MANH%20HIEP`}
                alt="QR tham khảo mô phỏng"
                className="w-36 h-36 mx-auto rounded-2xl border bg-white p-1.5"
              />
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
                  <tr><td className="p-3 border font-bold">Giá cước</td>{comparedPackages.map((p) => <td key={p.id} className="p-3 border text-center font-black text-rose-600">{Number(p.price).toLocaleString('vi-VN')}đ</td>)}</tr>
                  <tr><td className="p-3 border font-bold">Data / Tốc độ</td>{comparedPackages.map((p) => <td key={p.id} className="p-3 border text-center font-semibold">{p.speed_or_data}</td>)}</tr>
                  <tr><td className="p-3 border font-bold">Thông tin / Ưu đãi</td>{comparedPackages.map((p) => <td key={p.id} className="p-3 border text-xs">{p.benefits}</td>)}</tr>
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
            <h3 className="text-xl font-black text-slate-900">{authModal === 'login' ? 'Đăng nhập hệ thống' : 'Đăng ký tài khoản'}</h3>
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
                {authModal === 'login' ? 'Đăng nhập' : 'Đăng ký'}
              </button>
            </form>
            <div className="flex justify-between text-xs pt-1">
              <button onClick={() => setAuthModal(authModal === 'login' ? 'register' : 'login')} className="text-[#0052cc] font-bold">
                {authModal === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
              </button>
              <button onClick={() => setAuthModal(null)} className="text-slate-400 font-bold">Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* HỖ TRỢ TRỰC TUYẾN */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatOpen ? (
          <div className="w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border overflow-hidden">
            <div className="bg-gradient-to-r from-[#061229] via-[#0052cc] to-[#0095ff] text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-white text-[#0052cc] font-black flex items-center justify-center text-xs">5G</div>
                <div>
                  <div className="font-extrabold text-sm">Trợ lý hỗ trợ 5G</div>
                  <div className="text-[11px] text-cyan-200">Kết nối API • Lưu lịch sử MySQL</div>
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
              {chatLoading && <div className="text-xs text-slate-400 italic">Đang xử lý...</div>}
            </div>
            <div className="px-3 py-2 bg-white border-t flex gap-1.5 overflow-x-auto">
              {['Gói 5G', 'Vùng phủ sóng Kiến An', 'Tra cứu yêu cầu'].map((q) => (
                <button key={q} onClick={() => handleSendChat(q)} className="px-3 py-1 bg-blue-50 text-[#0052cc] rounded-full text-xs font-bold whitespace-nowrap">{q}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="p-2.5 border-t bg-white flex gap-2">
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Nhập câu hỏi..." className="flex-1 text-sm border rounded-full px-4 py-1.5 outline-none" />
              <button type="submit" className="p-2.5 bg-[#0052cc] text-white rounded-full"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        ) : (
          <button onClick={() => setChatOpen(true)} className="w-15 h-15 px-4 py-3 bg-gradient-to-tr from-[#0052cc] to-[#00b4d8] text-white rounded-2xl shadow-2xl shadow-blue-600/40 flex flex-col items-center justify-center hover:scale-105 transition">
            <Sparkles className="w-5 h-5" />
            <span className="font-black text-[11px] mt-0.5">Hỗ trợ</span>
          </button>
        )}
      </div>
    </div>
  );
}