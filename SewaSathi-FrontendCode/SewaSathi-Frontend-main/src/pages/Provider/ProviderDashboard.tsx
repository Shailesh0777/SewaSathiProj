import { useState, useRef, useEffect, useCallback } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import './ProviderDashboard.css';

const BASE_URL = 'http://localhost:8080/api';

// ── Types ─────────────────────────────────────────────────────────────────────
interface ProviderBooking {
  id: number;
  serviceName: string;
  serviceImage: string;
  category: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  bookingDate: string;
  bookingTime: string;
  address: string;
  notes: string;
  status: string;
  amount: number;
  technicianId?: number;
  technicianName?: string;
}

interface ApplicationInfo {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  serviceTypes: string;
  experience: string;
  address: string;
  status: string;
  panCardImage?: string;
  citizenshipImage1?: string;
  citizenshipImage2?: string;
}

interface ServiceData {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  rating: number | null;
  reviewCount: number | null;
  active: boolean;
}

interface TechnicianInfo {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
  userId: number | null;
  serviceTypes?: string;
  experience?: string;
  address?: string;
  panCardImage?: string;
  citizenshipImage1?: string;
  citizenshipImage2?: string;
  rating?: number;
  completedJobs?: number;
}

const STATUS_COLOR: Record<string, string> = {
  PENDING:   '#f6c23e',
  CONFIRMED: '#1cc88a',
  COMPLETED: '#36b9cc',
  CANCELLED: '#e74a3b',
};

// ── Image compressor ──────────────────────────────────────────────────────────
const compressImage = (file: File, mW = 400, mH = 400, q = 0.8): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = ev => {
      const img = new Image();
      img.src = ev.target?.result as string;
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > h) { if (w > mW) { h = Math.round(h * mW / w); w = mW; } }
        else       { if (h > mH) { w = Math.round(w * mH / h); h = mH; } }
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        if (ctx) { ctx.drawImage(img, 0, 0, w, h); resolve(c.toDataURL('image/jpeg', q)); }
        else reject(new Error('Canvas unavailable'));
      };
      img.onerror = () => reject(new Error('Image load failed'));
    };
    reader.onerror = e => reject(e);
  });

// ── Component ─────────────────────────────────────────────────────────────────
const ProviderDashboard: FC = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'bookings' | 'services' | 'technicians' | 'profile'
  >('dashboard');

  const [profileImage, setProfileImage] = useState<string | null>(user?.profileImage ?? null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [appInfo,        setAppInfo]        = useState<ApplicationInfo | null>(null);
  const [bookings,       setBookings]       = useState<ProviderBooking[]>([]);
  const [loadingBook,    setLoadingBook]    = useState(false);
  const [bookingError,   setBookingError]   = useState('');
  const [services,       setServices]       = useState<ServiceData[]>([]);
  const [loadingSvc,     setLoadingSvc]     = useState(false);
  const [technicians,    setTechnicians]    = useState<TechnicianInfo[]>([]);
  const [techApps,       setTechApps]       = useState<Record<number, ApplicationInfo>>({});
  const [loadingTech,    setLoadingTech]    = useState(false);
  const [cancellingId,   setCancellingId]   = useState<number | null>(null);
  const [successMsg,     setSuccessMsg]     = useState('');

  const token = localStorage.getItem('authToken') ?? '';
  const authHeaders = {
    'Content-Type':  'application/json',
    'Authorization': `Bearer ${token}`,
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ── Redirect non-providers ────────────────────────────────────────────────
  useEffect(() => {
  if (!user) navigate('/', { replace: true });
}, [user, navigate]);


  // ── Fetch this provider's application info ────────────────────────────────
  // GET /api/applications/user/{userId}
  const fetchApplicationInfo = useCallback(async () => {
  if (!user?.id) return;

  try {
    const appRes = await fetch(`${BASE_URL}/applications/user/${user.id}`, {
      headers: authHeaders,
    });

    const appData = await appRes.json();

    if (appData.success && appData.data) {
      setAppInfo(appData.data as ApplicationInfo);
      return;
    }

    const techRes = await fetch(`${BASE_URL}/technicians/user/${user.id}`, {
      headers: authHeaders,
    });

    const techData = await techRes.json();

    if (techData.success && techData.data) {
      setAppInfo({
        id: techData.data.id,
        fullName: techData.data.name,
        email: techData.data.email,
        phone: techData.data.phone,
        serviceTypes: techData.data.serviceTypes || '',
        experience: techData.data.experience || '',
        address: techData.data.address || '',
        status: techData.data.status || 'ACTIVE',
        panCardImage: techData.data.panCardImage,
        citizenshipImage1: techData.data.citizenshipImage1,
        citizenshipImage2: techData.data.citizenshipImage2,
      });
    }
  } catch {
    // optional
  }
}, [user?.id, token]);


  // ── Fetch THIS provider's bookings ────────────────────────────────────────
  // GET /api/bookings/provider/{userId}
  const fetchProviderBookings = useCallback(async () => {
  setLoadingBook(true);
  setBookingError('');

  try {
    const res = await fetch(`${BASE_URL}/bookings/technician/me`, {
      headers: authHeaders,
    });

    const data = await res.json();

    if (data.success && Array.isArray(data.data)) {
      setBookings(data.data as ProviderBooking[]);
    } else {
      setBookings([]);
      setBookingError(data.error ?? 'Failed to load bookings');
    }
  } catch {
    setBookings([]);
    setBookingError('Could not connect to server. Please refresh.');
  } finally {
    setLoadingBook(false);
  }
}, [token]);



  // ── Fetch all services ────────────────────────────────────────────────────
  // GET /api/services
  const fetchServices = useCallback(async () => {
    setLoadingSvc(true);
    try {
      const res  = await fetch(`${BASE_URL}/services`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && Array.isArray(data.data))
        setServices((data.data as ServiceData[]).filter(s => s.active));
    } finally { setLoadingSvc(false); }
  }, [token]);

  // ── Fetch ALL technicians ─────────────────────────────────────────────────
  // GET /api/technicians  — returns approved providers + registered technicians
  // Then for each technician who has a userId, fetch their application info
  const fetchTechnicians = useCallback(async () => {
    setLoadingTech(true);
    try {
      const res  = await fetch(`${BASE_URL}/technicians`, { headers: authHeaders });
      const data = await res.json();
      if (!data.success || !Array.isArray(data.data)) return;

      const techs = data.data as TechnicianInfo[];
      setTechnicians(techs);

      // For each technician that has a userId, fetch their application details
      const appMap: Record<number, ApplicationInfo> = {};
      await Promise.all(
        techs
          .filter(t => t.userId)
          .map(async t => {
            try {
              const appRes  = await fetch(
                `${BASE_URL}/applications/user/${t.userId}`,
                { headers: authHeaders }
              );
              const appData = await appRes.json();
              if (appData.success && appData.data) {
                appMap[t.id] = appData.data as ApplicationInfo;
              }
            } catch { /* some technicians may not have application */ }
          })
      );
      setTechApps(appMap);
    } finally {
      setLoadingTech(false);
    }
  }, [token]);

  // ── Load on mount ─────────────────────────────────────────────────────────
  useEffect(() => {
    fetchApplicationInfo();
    fetchProviderBookings();
    fetchServices();
    fetchTechnicians();
  }, [fetchApplicationInfo, fetchProviderBookings, fetchServices, fetchTechnicians]);

  // ── Reload on tab switch ──────────────────────────────────────────────────
  useEffect(() => {
    if (activeTab === 'bookings')    fetchProviderBookings();
    if (activeTab === 'services')    fetchServices();
    if (activeTab === 'technicians') fetchTechnicians();
    if (activeTab === 'profile')     fetchApplicationInfo();
  }, [activeTab]);

  // ── Guard ─────────────────────────────────────────────────────────────────
  if (!user)
  return <div className="provider-unauthorized">Unauthorized — Login required.</div>;

  // ── Update booking status ─────────────────────────────────────────────────
  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      const res  = await fetch(`${BASE_URL}/bookings/${id}/status`, {
        method: 'PUT', headers: authHeaders, body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
        showSuccess(`Booking #${id} ${status.toLowerCase()}! Customer has been notified.`);
      } else { alert(data.error ?? 'Update failed'); }
    } catch { alert('Could not connect to server'); }
  };

  // ── Cancel booking ────────────────────────────────────────────────────────
  const handleCancel = async (id: number) => {
  if (!window.confirm('Cancel this booking?')) return;

  setCancellingId(id);

  try {
    const res = await fetch(`${BASE_URL}/bookings/${id}/status`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ status: 'CANCELLED' }),
    });

    const data = await res.json();

    if (data.success) {
      setBookings(prev =>
        prev.map(b => b.id === id ? { ...b, status: 'CANCELLED' } : b)
      );
      showSuccess(`Booking #${id} cancelled`);
    } else {
      alert(data.error ?? 'Cancel failed');
    }
  } catch {
    alert('Could not connect to server');
  } finally {
    setCancellingId(null);
  }
};


  // ── Derived stats ─────────────────────────────────────────────────────────
  const pendingBookings   = bookings.filter(b => b.status === 'PENDING');
  const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED');
  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');
  const totalEarnings     = completedBookings.reduce((sum, b) => sum + (b.amount ?? 0), 0);

  const providerServiceTypes = appInfo?.serviceTypes
    ? appInfo.serviceTypes.split(',').map(s => s.trim().toLowerCase())
    : [];

  const myServices = providerServiceTypes.length > 0
  ? services.filter(s =>
      providerServiceTypes.some(t =>
        s.category.toLowerCase().includes(t) ||
        s.name.toLowerCase().includes(t) ||
        t.includes(s.category.toLowerCase())
      )
    )
  : services;

// ── Render
return (

    <div className="provider-dashboard">

      {/* Sidebar */}
      <aside className="provider-sidebar">
        <div className="provider-logo"><h2>Technician Panel</h2></div>
        <nav className="provider-nav">
          {([
            ['dashboard',   '📊 Dashboard'],
            ['bookings',    '📅 Bookings'],
            ['services',    '🔧 Services'],
            ['technicians', '👷 All Technicians'],
            ['profile',     '👤 Profile'],
          ] as [string, string][]).map(([t, label]) => (
            <button
              key={t}
              className={`provider-nav-item ${activeTab === t ? 'active' : ''}`}
              onClick={() => setActiveTab(t as typeof activeTab)}
            >
              {label}
              {t === 'bookings' && pendingBookings.length > 0 && (
                <span style={{ marginLeft:'6px', background:'#e74c3c', color:'#fff',
                  borderRadius:'10px', padding:'1px 7px', fontSize:'11px' }}>
                  {pendingBookings.length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <button className="provider-logout-btn" onClick={() => { logout(); navigate('/'); }}>
          Logout
        </button>
      </aside>

      {/* Main */}
      <main className="provider-main">
        <div className="provider-header">
          <h1>Welcome, {user.name}!</h1>
          <div className="provider-user-info">
            <span>📧 {user.email}</span>
            {user.phone && <span>📱 {user.phone}</span>}
            <span style={{ color:'#1cc88a', fontSize:'13px', fontWeight:500 }}>
              ✅ Approved Provider
            </span>
          </div>
        </div>

        {successMsg && (
          <div style={{ background:'#e0f8ec', color:'#1a7a4a', padding:'12px 16px',
            borderRadius:'8px', marginBottom:'16px', fontSize:'14px' }}>
            ✅ {successMsg}
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {activeTab === 'dashboard' && (
          <section className="provider-section">
            <h2>Dashboard Overview</h2>
            <div className="provider-stats">
              <div className="stat-card">
                <h3>My Service Types</h3>
                <p className="stat-number">
                  {appInfo?.serviceTypes ? appInfo.serviceTypes.split(',').length : '—'}
                </p>
              </div>
              <div className="stat-card">
                <h3>Pending Bookings</h3>
                <p className="stat-number">{pendingBookings.length}</p>
              </div>
              <div className="stat-card">
                <h3>Confirmed</h3>
                <p className="stat-number">{confirmedBookings.length}</p>
              </div>
              <div className="stat-card">
                <h3>Completed</h3>
                <p className="stat-number">{completedBookings.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Earnings</h3>
                <p className="stat-number">Rs. {totalEarnings.toLocaleString()}</p>
              </div>
            </div>

            {appInfo && (
              <div style={{ background:'#1a2035', borderRadius:'10px',
                padding:'20px', marginBottom:'24px',
                border:'1px solid rgba(28,200,138,0.2)' }}>
                <h3 style={{ color:'#1cc88a', marginBottom:'12px' }}>Your Professional Profile</h3>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                  <div>
                    <p style={{ color:'#888', fontSize:'12px', margin:'0 0 4px' }}>Service Types</p>
                    <p style={{ color:'#1cc88a', fontSize:'14px', margin:0, fontWeight:500 }}>
                      {appInfo.serviceTypes || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ color:'#888', fontSize:'12px', margin:'0 0 4px' }}>Experience</p>
                    <p style={{ color:'#fff', fontSize:'14px', margin:0 }}>
                      {appInfo.experience ? `${appInfo.experience} years` : '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ color:'#888', fontSize:'12px', margin:'0 0 4px' }}>Phone</p>
                    <p style={{ color:'#fff', fontSize:'14px', margin:0 }}>
                      {appInfo.phone || user.phone || '—'}
                    </p>
                  </div>
                  <div>
                    <p style={{ color:'#888', fontSize:'12px', margin:'0 0 4px' }}>Address</p>
                    <p style={{ color:'#fff', fontSize:'14px', margin:0 }}>
                      {appInfo.address || user.address || '—'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="recent-bookings">
              <h3>Recent Assigned Bookings</h3>
              {loadingBook ? (
                <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading…</p>
              ) : bookings.length === 0 ? (
                <div style={{ textAlign:'center', padding:'30px', color:'#888' }}>
                  <p style={{ fontSize:'32px' }}>📋</p>
                  <p>No bookings assigned yet.</p>
                  <p style={{ fontSize:'13px' }}>
                    When customers select you as their technician, bookings appear here.
                  </p>
                </div>
              ) : (
                <table className="provider-table">
                  <thead>
                    <tr>
                      <th>ID</th><th>Service</th><th>Customer</th>
                      <th>Date</th><th>Assigned To</th><th>Status</th><th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.slice(0, 5).map(b => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td>{b.serviceName}</td>
                        <td>
                          <div>
                            <p style={{ margin:0, fontSize:'13px', color:'#fff' }}>{b.userName}</p>
                            <p style={{ margin:0, fontSize:'11px', color:'#888' }}>{b.userEmail}</p>
                          </div>
                        </td>
                        <td>{b.bookingDate || '—'}</td>
                        <td>
                          {b.technicianName
                           ? <span style={{ color:'#1cc88a', fontSize:'12px', fontWeight:500 }}>
                          👨‍🔧 {b.technicianName}
                               </span>
                          : <span style={{ color:'#888', fontSize:'12px' }}>—</span>}
                        </td>
                        <td>
                          <span style={{ background: STATUS_COLOR[b.status] ?? '#888',
                            color:'#fff', padding:'2px 10px', borderRadius:'12px', fontSize:'12px' }}>
                            {b.status}
                          </span>
                        </td>
                        <td>Rs. {b.amount?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}

        {/* ── BOOKINGS ── */}
        {activeTab === 'bookings' && (
          <section className="provider-section">
            <h2>My Assigned Bookings</h2>

            {bookingError && (
              <div style={{ color:'#e74c3c', background:'#ffe0e0',
                padding:'10px', borderRadius:'6px', marginBottom:'12px' }}>
                ⚠️ {bookingError}
                <button onClick={fetchProviderBookings}
                  style={{ marginLeft:'12px', background:'#e74c3c', color:'#fff',
                    border:'none', borderRadius:'4px', padding:'4px 10px', cursor:'pointer' }}>
                  Retry
                </button>
              </div>
            )}

            {/* Stats row */}
            <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
              {[
                { label:'Total',     value: bookings.length,                                        color:'#fff'     },
                { label:'Pending',   value: pendingBookings.length,                                 color:'#f6c23e'  },
                { label:'Confirmed', value: confirmedBookings.length,                               color:'#1cc88a'  },
                { label:'Completed', value: completedBookings.length,                               color:'#36b9cc'  },
                { label:'Cancelled', value: bookings.filter(b=>b.status==='CANCELLED').length,      color:'#e74a3b'  },
              ].map(s => (
                <div key={s.label} style={{ background:'rgba(28,200,138,0.1)',
                  border:'1px solid rgba(28,200,138,0.2)', borderRadius:'8px',
                  padding:'12px 20px', textAlign:'center', minWidth:'80px' }}>
                  <p style={{ color:'#888', fontSize:'11px', margin:0, textTransform:'uppercase' }}>
                    {s.label}
                  </p>
                  <p style={{ color: s.color, fontSize:'22px', fontWeight:'bold', margin:0 }}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {loadingBook ? (
              <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading bookings…</p>
            ) : bookings.length === 0 ? (
              <div style={{ textAlign:'center', padding:'60px', color:'#888' }}>
                <p style={{ fontSize:'48px' }}>📋</p>
                <h3 style={{ color:'#ccc' }}>No Bookings Yet</h3>
                <p style={{ fontSize:'14px', maxWidth:'400px', margin:'12px auto' }}>
                  When customers select you as their preferred technician during checkout,
                  their booking details will appear here.
                </p>
              </div>
            ) : (
              <div style={{ overflowX:'auto' }}>
                <table className="provider-table">
                  <thead>
                    <tr>
                      <th>ID</th><th>Service</th><th>Customer</th>
                      <th>Phone</th><th>Date</th><th>Time</th>
                      <th>Address</th><th>Notes</th><th>Assigned To</th>
                      <th>Status</th><th>Amount</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td>{b.serviceName}</td>
                        <td>
                          <div>
                            <p style={{ margin:0, fontSize:'13px', color:'#fff' }}>{b.userName}</p>
                            <p style={{ margin:0, fontSize:'11px', color:'#888' }}>{b.userEmail}</p>
                          </div>
                        </td>
                        <td>{b.userPhone || '—'}</td>
                        <td>{b.bookingDate || '—'}</td>
                        <td>{b.bookingTime || '—'}</td>
                        <td style={{ maxWidth:'120px', overflow:'hidden',
                          textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {b.address || '—'}
                        </td>
                        <td style={{ maxWidth:'100px', overflow:'hidden',
                          textOverflow:'ellipsis', whiteSpace:'nowrap', color:'#888' }}>
                          {b.notes || '—'}
                        </td>
                        <td>
                          {b.technicianName
                            ? <span style={{ color:'#1cc88a', fontSize:'12px' }}>
                                👨‍🔧 {b.technicianName}
                              </span>
                            : <span style={{ color:'#f6c23e', fontSize:'11px' }}>
                                🔄 Unassigned
                              </span>}
                        </td>
                        <td>
                          <span style={{ background: STATUS_COLOR[b.status] ?? '#888',
                            color:'#fff', padding:'3px 10px',
                            borderRadius:'12px', fontSize:'12px', whiteSpace:'nowrap' }}>
                            {b.status}
                          </span>
                        </td>
                        <td style={{ whiteSpace:'nowrap' }}>
                          Rs. {b.amount?.toLocaleString()}
                        </td>
                        <td className="action-buttons">
                          {b.status === 'PENDING' && (
                            <button className="complete-btn"
                              onClick={() => handleUpdateStatus(b.id, 'CONFIRMED')}>
                              ✓ Confirm
                            </button>
                          )}
                          {b.status === 'CONFIRMED' && (
                            <button className="complete-btn"
                              onClick={() => handleUpdateStatus(b.id, 'COMPLETED')}>
                              ✓ Complete
                            </button>
                          )}
                          {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                            <button className="cancel-btn"
                              onClick={() => handleCancel(b.id)}
                              disabled={cancellingId === b.id}>
                              {cancellingId === b.id ? '⏳' : '✕'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ── SERVICES ── */}
        {activeTab === 'services' && (
          <section className="provider-section">
            <h2>Services I Can Perform</h2>
            {appInfo?.serviceTypes && (
              <p style={{ color:'#888', fontSize:'13px', marginBottom:'16px' }}>
                Based on your approved service types:
                <strong style={{ color:'#1cc88a' }}> {appInfo.serviceTypes}</strong>
              </p>
            )}
            {loadingSvc ? (
              <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading services…</p>
            ) : myServices.length === 0 ? (
              <div style={{ textAlign:'center', padding:'40px', color:'#888' }}>
                <p style={{ fontSize:'32px' }}>🔧</p>
                <p>No matching services found. Contact admin to add services.</p>
              </div>
            ) : (
              <div className="services-grid">
                {myServices.map(sv => (
                  <div key={sv.id} className="service-card">
                    <div className="service-header">
                      <h3>{sv.name}</h3>
                      <span className="category-badge">{sv.category}</span>
                    </div>
                    <p className="service-description">{sv.description}</p>
                    <div className="service-info">
                      <div className="info-item">
                        <span className="label">Price:</span>
                        <span className="value">Rs. {sv.price?.toLocaleString()}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Rating:</span>
                        <span className="value">⭐ {sv.rating?.toFixed(1) ?? 'New'}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Reviews:</span>
                        <span className="value">{sv.reviewCount ?? 0}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Status:</span>
                        <span className="value" style={{ color: sv.active ? '#1cc88a' : '#e74c3c' }}>
                          {sv.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── ALL TECHNICIANS ── */}
        {activeTab === 'technicians' && (
          <section className="provider-section">
            <h2>All Technicians</h2>
            <p style={{ color:'#888', fontSize:'13px', marginBottom:'20px' }}>
              All approved professionals and technicians on the platform.
              Total: <strong style={{ color:'#1cc88a' }}>{technicians.length}</strong>
            </p>

            {loadingTech ? (
              <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading technicians…</p>
            ) : technicians.length === 0 ? (
              <div style={{ textAlign:'center', padding:'40px', color:'#888' }}>
                <p style={{ fontSize:'40px' }}>👷</p>
                <p>No technicians found yet.</p>
              </div>
            ) : (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px,1fr))', gap:'20px' }}>
                {technicians.map(tech => {
                  const app = techApps[tech.id];
                  return (
                    <div key={tech.id} style={{
                      background:'#1a2332',
                      border: tech.id === Number(user.id)
                        ? '2px solid #1cc88a'
                        : '1px solid #2a3f5f',
                      borderRadius:'12px', padding:'20px',
                      transition:'all 0.3s ease',
                      position:'relative',
                    }}
                    >
                      {/* "You" badge */}
                      {tech.userId === Number(user.id) && (
                        <span style={{
                          position:'absolute', top:'12px', right:'12px',
                          background:'#1cc88a', color:'#000',
                          padding:'2px 8px', borderRadius:'10px',
                          fontSize:'11px', fontWeight:700,
                        }}>YOU</span>
                      )}

                      {/* Avatar + name */}
                      <div style={{ display:'flex', alignItems:'center', gap:'16px', marginBottom:'16px' }}>
                        <div style={{
                          width:'52px', height:'52px', borderRadius:'50%',
                          background:'linear-gradient(135deg,#1cc88a,#1aad7f)',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          color:'#000', fontSize:'22px', fontWeight:700, flexShrink:0,
                        }}>
                          {tech.name?.charAt(0).toUpperCase() ?? 'T'}
                        </div>
                        <div>
                          <h3 style={{ margin:0, color:'#fff', fontSize:'16px' }}>{tech.name}</h3>
                          <p style={{ margin:0, color:'#888', fontSize:'12px' }}>{tech.email}</p>
                        </div>
                      </div>

                      {/* Details */}
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'12px' }}>
                        <div>
                          <p style={{ color:'#888', fontSize:'11px', margin:'0 0 2px' }}>PHONE</p>
                          <p style={{ color:'#ccc', fontSize:'13px', margin:0 }}>{tech.phone || '—'}</p>
                        </div>
                        <div>
                          <p style={{ color:'#888', fontSize:'11px', margin:'0 0 2px' }}>STATUS</p>
                          <p style={{ color:'#1cc88a', fontSize:'13px', margin:0, fontWeight:500 }}>
                            ✅ {tech.status}
                          </p>
                        </div>
                        {(app || tech.serviceTypes || tech.experience || tech.address) && (
                          <>
                            <div style={{ gridColumn:'1/-1' }}>
                             <p style={{ color:'#888', fontSize:'11px', margin:'0 0 2px' }}>SERVICE TYPES</p>
                              <p style={{ color:'#1cc88a', fontSize:'13px', margin:0, fontWeight:500 }}>
                             {app?.serviceTypes || tech.serviceTypes || '—'}
                             </p>
                           </div>
                           <div>
                              <p style={{ color:'#888', fontSize:'11px', margin:'0 0 2px' }}>EXPERIENCE</p>
                              <p style={{ color:'#ccc', fontSize:'13px', margin:0 }}>
                            {(app?.experience || tech.experience)
                             ? `${app?.experience || tech.experience} years`
                            : '—'}
                            </p>
                            </div>
                           <div>
                              <p style={{ color:'#888', fontSize:'11px', margin:'0 0 2px' }}>ADDRESS</p>
                              <p style={{ color:'#ccc', fontSize:'13px', margin:0 }}>
                            {app?.address || tech.address || '—'}
                            </p>
                            </div>
                            </>
                         )}
                      </div>
                      <p style={{ color:'#4a90e2', fontSize:'12px', margin:'12px 0 0',
                        textAlign:'right' }}>
                        Technician summary only
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ── PROFILE ── */}
        {activeTab === 'profile' && (
          <section className="provider-section">
            <h2>My Provider Profile</h2>
            <div className="profile-card">

              <div className="profile-header">
                <div className="profile-image profile-image-editable"
                  onClick={() => fileRef.current?.click()} title="Click to change">
                  {profileImage
                    ? <img src={profileImage} alt={user.name} />
                    : <div className="default-avatar">{user.name?.charAt(0).toUpperCase()}</div>}
                  <div className="image-overlay">📷 Change</div>
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }}
                  onChange={async e => {
                    const f = e.target.files?.[0];
                    if (f) try { setProfileImage(await compressImage(f)); } catch { /* ignore */ }
                  }}
                />
                <div className="profile-info">
                  <h3>{user.name}</h3>
                  <p className="profile-type">
                    {user.role === 'ROLE_TECHNICIAN' ? '🔧 Technician' : '✅ Approved Provider'}
                  </p>
                </div>
              </div>

              <div className="profile-details">
                <div className="detail-row">
                  <span className="detail-label">Full Name:</span>
                  <span className="detail-value">{user.fullName || user.name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{user.email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Phone:</span>
                  <span className="detail-value">{appInfo?.phone || user.phone || 'Not provided'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Address:</span>
                  <span className="detail-value">{appInfo?.address || user.address || 'Not provided'}</span>
                </div>
              </div>

              {appInfo && (
                <div style={{ marginTop:'20px' }}>
                  <h3 style={{ color:'#1cc88a', marginBottom:'12px' }}>Professional Details</h3>
                  <div className="profile-details">
                    <div className="detail-row">
                      <span className="detail-label">Service Types:</span>
                      <span className="detail-value" style={{ color:'#1cc88a' }}>
                        {appInfo.serviceTypes}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Experience:</span>
                      <span className="detail-value">{appInfo.experience} years</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Application Status:</span>
                      <span className="detail-value" style={{ color:'#1cc88a' }}>✅ APPROVED</span>
                    </div>
                  </div>

                  {(appInfo.panCardImage || appInfo.citizenshipImage1 || appInfo.citizenshipImage2) && (
                    <div style={{ marginTop:'16px' }}>
                      <h4 style={{ color:'#ccc', marginBottom:'12px' }}>Verification Documents</h4>
                      <div style={{ display:'flex', gap:'16px', flexWrap:'wrap' }}>
                        {appInfo.panCardImage && (
                          <div style={{ textAlign:'center' }}>
                            <p style={{ color:'#888', fontSize:'11px', margin:'0 0 6px',
                              textTransform:'uppercase' }}>PAN Card</p>
                            <img src={appInfo.panCardImage} alt="PAN"
                              style={{ width:'140px', height:'90px', objectFit:'cover',
                                borderRadius:'8px', border:'1px solid #2a3f5f', cursor:'pointer' }}
                              onClick={() => window.open(appInfo.panCardImage, '_blank')}
                            />
                          </div>
                        )}
                        {appInfo.citizenshipImage1 && (
                          <div style={{ textAlign:'center' }}>
                            <p style={{ color:'#888', fontSize:'11px', margin:'0 0 6px',
                              textTransform:'uppercase' }}>Citizenship (Front)</p>
                            <img src={appInfo.citizenshipImage1} alt="Citizenship"
                              style={{ width:'140px', height:'90px', objectFit:'cover',
                                borderRadius:'8px', border:'1px solid #2a3f5f', cursor:'pointer' }}
                              onClick={() => window.open(appInfo.citizenshipImage1, '_blank')}
                            />
                          </div>
                        )}
                        {appInfo.citizenshipImage2 && (
                          <div style={{ textAlign:'center' }}>
                            <p style={{ color:'#888', fontSize:'11px', margin:'0 0 6px',
                              textTransform:'uppercase' }}>Citizenship (Back)</p>
                            <img src={appInfo.citizenshipImage2} alt="Citizenship Back"
                              style={{ width:'140px', height:'90px', objectFit:'cover',
                                borderRadius:'8px', border:'1px solid #2a3f5f', cursor:'pointer' }}
                              onClick={() => window.open(appInfo.citizenshipImage2, '_blank')}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              )}

              <div className="profile-stats" style={{ marginTop:'20px' }}>
                <div className="stat"><h4>Total Bookings</h4><p>{bookings.length}</p></div>
                <div className="stat"><h4>Pending</h4>       <p>{pendingBookings.length}</p></div>
                <div className="stat"><h4>Completed</h4>     <p>{completedBookings.length}</p></div>
                <div className="stat">
                  <h4>Earnings</h4>
                  <p style={{ fontSize:'14px' }}>Rs. {totalEarnings.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </section>
        )}

      </main>

    </div>
  );
};

export default ProviderDashboard;
