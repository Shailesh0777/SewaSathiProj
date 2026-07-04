import { useState, useEffect, useCallback } from 'react';
import type { FC } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import './AdminDashboard.css';

const BASE_URL = 'http://localhost:8080/api';

interface Booking {
  id: number;
  serviceName: string;
  userName: string;
  userEmail: string;
  bookingDate: string;
  bookingTime: string;
  address: string;
  status: string;
  amount: number;
  technicianName?: string;
}

interface Service {
  id: number;
  name: string;
  category: string;
  price: number;
  rating: number | null;
  active: boolean;
}

interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  status: string;
}

interface Application {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  serviceTypes: string;
  experience: string;
  address: string;
  status: string;
  submittedDate: string;
  reviewedDate?: string;
  panCardImage?: string;
  citizenshipImage1?: string;
  citizenshipImage2?: string;
  rejectionReason?: string;
  userId?: number;
}

interface Technician {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
  userId: number | null;
  address?: string;
  serviceTypes?: string;
  experience?: string;
  panCardImage?: string;
  citizenshipImageFront1?: string;
  citizenshipImageBack2?: string;
}

const STATUS_COLOR: Record<string, string> = {
  CONFIRMED: '#1cc88a', PENDING: '#f6c23e',
  COMPLETED: '#36b9cc', CANCELLED: '#e74a3b',
  APPROVED:  '#1cc88a', REJECTED:  '#e74a3b',
  ACTIVE:    '#1cc88a', INACTIVE:  '#858796',
  NOT_ACTIVE:'#858796',
};

const AdminDashboard: FC = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const [activeTab, setActiveTab] = useState <
    'dashboard' | 'services' | 'bookings' | 'users' | 'applications' | 'approved' | 'technicians'
  >('dashboard');

  const [bookings,      setBookings]      = useState<Booking[]>([]);
  const [services,      setServices]      = useState<Service[]>([]);
  const [users,         setUsers]         = useState<User[]>([]);
  const [pendingApps,   setPendingApps]   = useState<Application[]>([]);
  const [approvedApps,  setApprovedApps]  = useState<Application[]>([]);
  const [technicians,   setTechnicians]   = useState<Technician[]>([]);

  const [loadingBook,     setLoadingBook]     = useState(false);
  const [loadingSvc,      setLoadingSvc]      = useState(false);
  const [loadingUsers,    setLoadingUsers]    = useState(false);
  const [loadingApps,     setLoadingApps]     = useState(false);
  const [loadingApproved, setLoadingApproved] = useState(false);
  const [loadingTech,     setLoadingTech]     = useState(false);

  const [errorMsg,        setErrorMsg]        = useState('');
  const [successMsg,      setSuccessMsg]      = useState('');
  const [rejectingId,     setRejectingId]     = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loadingAppId,    setLoadingAppId]    = useState<number | null>(null);
  const [viewingUser,     setViewingUser]     = useState<User | null>(null);
  const [deletingUserId,  setDeletingUserId]  = useState<number | null>(null);
  const [deletingTechId,  setDeletingTechId]  = useState<number | null>(null);

  const [showAddService, setShowAddService] = useState(false);
  const [newService,     setNewService]     = useState({ name:'', category:'', price:'', description:'' });
  const [addingService,  setAddingService]  = useState(false);

  const [showAddTech, setShowAddTech] = useState(false);
  const [newTech, setNewTech] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    serviceTypes: '',
    experience: '',
    citizenshipImage: '',
    citizenshipImageBack: '',
    panImage: '',
    password: '',
  });
  const [addingTech, setAddingTech] = useState(false);

  const token = localStorage.getItem('authToken') ?? '';
  const authHeaders = {
    'Content-Type':  'application/json',
    'Authorization': `Bearer ${token}`,
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const fetchBookings = useCallback(async () => {
    setLoadingBook(true);
    try {
      const res  = await fetch(`${BASE_URL}/bookings`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) setBookings(data.data as Booking[]);
      else setErrorMsg(data.error ?? 'Failed to load bookings');
    } catch { setErrorMsg('Could not connect to server'); }
    finally { setLoadingBook(false); }
  }, [token]);

  const fetchServices = useCallback(async () => {
    setLoadingSvc(true);
    try {
      const res  = await fetch(`${BASE_URL}/services`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) setServices(data.data as Service[]);
    } catch { /* silent */ }
    finally { setLoadingSvc(false); }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res  = await fetch(`${BASE_URL}/users/admin/all`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) setUsers(data.data as User[]);
      else setErrorMsg(data.error ?? 'Failed to load users');
    } catch { setErrorMsg('Could not connect to server'); }
    finally { setLoadingUsers(false); }
  }, [token]);

  const fetchPendingApps = useCallback(async () => {
    setLoadingApps(true);
    try {
      const res  = await fetch(`${BASE_URL}/applications/status/PENDING`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) setPendingApps(data.data as Application[]);
      else setErrorMsg(data.error ?? 'Failed to load applications');
    } catch { setErrorMsg('Could not connect to server'); }
    finally { setLoadingApps(false); }
  }, [token]);

  const fetchApprovedApps = useCallback(async () => {
    setLoadingApproved(true);
    try {
      const res  = await fetch(`${BASE_URL}/applications/status/APPROVED`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) setApprovedApps(data.data as Application[]);
    } catch { /* silent */ }
    finally { setLoadingApproved(false); }
  }, [token]);

  const fetchTechnicians = useCallback(async () => {
    setLoadingTech(true);
    try {
      const res  = await fetch(`${BASE_URL}/technicians`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) setTechnicians(data.data as Technician[]);
      else setErrorMsg(data.error ?? 'Failed to load technicians');
    } catch { setErrorMsg('Could not connect to server'); }
    finally { setLoadingTech(false); }
  }, [token]);

  useEffect(() => {
    fetchBookings(); fetchServices(); fetchUsers();
    fetchPendingApps(); fetchApprovedApps(); fetchTechnicians();
  }, [fetchBookings, fetchServices, fetchUsers, fetchPendingApps, fetchApprovedApps, fetchTechnicians]);

  useEffect(() => {
    if (activeTab === 'bookings')     fetchBookings();
    if (activeTab === 'services')     fetchServices();
    if (activeTab === 'users')        fetchUsers();
    if (activeTab === 'applications') fetchPendingApps();
    if (activeTab === 'approved')     fetchApprovedApps();
    if (activeTab === 'technicians')  fetchTechnicians();
  }, [activeTab]);

  if (!user) return <Navigate to="/admin/login" replace />;
  if (user.userType !== 'admin' && user.role !== 'ROLE_ADMIN')
    return <Navigate to="/" replace />;

  const handleAddService = async () => {
    if (!newService.name.trim())     { alert('Please enter service name.'); return; }
    if (!newService.category.trim()) { alert('Please enter category.');     return; }
    if (!newService.price)           { alert('Please enter price.');        return; }
    setAddingService(true);
    try {
      const res  = await fetch(`${BASE_URL}/services`, {
        method: 'POST', headers: authHeaders,
        body: JSON.stringify({
          name: newService.name, category: newService.category,
          price: Number(newService.price), description: newService.description, active: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowAddService(false);
        setNewService({ name:'', category:'', price:'', description:'' });
        fetchServices();
        showSuccess('Service added successfully!');
      } else alert(data.error ?? 'Failed to add service');
    } catch { alert('Could not connect to server'); }
    finally { setAddingService(false); }
  };

  const handleDeleteService = async (id: number) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      const res  = await fetch(`${BASE_URL}/services/${id}`, { method:'DELETE', headers: authHeaders });
      const data = await res.json();
      if (data.success) { setServices(prev => prev.filter(s => s.id !== id)); showSuccess('Service deleted'); }
      else alert(data.error ?? 'Delete failed');
    } catch { alert('Server error'); }
  };

  const handleDeleteUser = async (id: number) => {
    const target = users.find(u => u.id === id);
    if (!target || !window.confirm(`Delete ${target.fullName}?`)) return;
    setDeletingUserId(id);
    try {
      const res  = await fetch(`${BASE_URL}/users/${id}`, { method:'DELETE', headers: authHeaders });
      const data = await res.json();
      if (data.success) { setUsers(prev => prev.filter(u => u.id !== id)); showSuccess(`${target.fullName} deleted`); }
      else alert(data.error ?? 'Delete failed');
    } catch { alert('Server error'); }
    finally { setDeletingUserId(null); }
  };

  const handleApprove = async (id: number) => {
    setLoadingAppId(id); setErrorMsg('');
    try {
      const res  = await fetch(`${BASE_URL}/applications/${id}/approve`, {
        method:'PUT', headers: authHeaders, body: JSON.stringify({ adminNotes:'' }),
      });
      const data = await res.json();
      if (data.success) {
        setPendingApps(prev => prev.filter(a => a.id !== id));
        fetchApprovedApps(); fetchUsers(); fetchTechnicians();
        showSuccess('✅ Application approved! Provider can now login.');
      } else setErrorMsg(data.error ?? 'Approval failed');
    } catch { setErrorMsg('Server error'); }
    finally { setLoadingAppId(null); }
  };

  const handleReject = async (id: number) => {
    if (!rejectionReason.trim()) { setErrorMsg('Please enter a rejection reason.'); return; }
    setLoadingAppId(id); setErrorMsg('');
    try {
      const res  = await fetch(`${BASE_URL}/applications/${id}/reject`, {
        method:'PUT', headers: authHeaders, body: JSON.stringify({ rejectionReason }),
      });
      const data = await res.json();
      if (data.success) {
        setPendingApps(prev => prev.filter(a => a.id !== id));
        setRejectingId(null); setRejectionReason('');
        showSuccess('Application rejected.');
      } else setErrorMsg(data.error ?? 'Rejection failed');
    } catch { setErrorMsg('Server error'); }
    finally { setLoadingAppId(null); }
  };

  // 👇 Updated: password required, image upload
  const handleAddTechnician = async () => {
    if (!newTech.fullName.trim()) { alert('Please enter full name.'); return; }
    if (!newTech.email.trim())    { alert('Please enter email.');     return; }
    if (!newTech.phone.trim())    { alert('Please enter phone.');     return; }
    if (!newTech.password.trim()) { alert('Please enter a password for the technician.'); return; }

    setAddingTech(true);
    try {
      const res = await fetch(`${BASE_URL}/technicians`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          fullName:             newTech.fullName,
          email:                newTech.email,
          phone:                newTech.phone,
          address:              newTech.address,
          serviceTypes:         newTech.serviceTypes,
          experience:           newTech.experience,
          citizenshipImage:     newTech.citizenshipImage,
          citizenshipImageBack: newTech.citizenshipImageBack,
          panImage:             newTech.panImage,
          password:             newTech.password,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowAddTech(false);
        setNewTech({
          fullName: '', email: '', phone: '',
          address: '', serviceTypes: '', experience: '',
          citizenshipImage: '', citizenshipImageBack: '',
          panImage: '', password: '',
        });
        fetchTechnicians();
        showSuccess(`✅ Technician ${newTech.fullName} added successfully!`);
      } else alert(data.error ?? 'Failed to add technician');
    } catch { alert('Could not connect to server'); }
    finally { setAddingTech(false); }
  };

  const handleToggleTechStatus = async (tech: Technician) => {
    const newStatus = tech.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (!window.confirm(`Set ${tech.name} to ${newStatus}?`)) return;
    try {
      const res  = await fetch(`${BASE_URL}/technicians/${tech.id}`, {
        method: 'PUT', headers: authHeaders,
        body: JSON.stringify({ name: tech.name, phone: tech.phone, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setTechnicians(prev => prev.map(t => t.id === tech.id ? { ...t, status: newStatus } : t));
        showSuccess(`${tech.name} set to ${newStatus}`);
      } else alert(data.error ?? 'Update failed');
    } catch { alert('Could not connect to server'); }
  };

  const handleDeleteTechnician = async (id: number) => {
    const target = technicians.find(t => t.id === id);
    if (!target || !window.confirm(`Delete ${target.name}?`)) return;
    setDeletingTechId(id);
    try {
      const res  = await fetch(`${BASE_URL}/technicians/${id}`, { method: 'DELETE', headers: authHeaders });
      const data = await res.json();
      if (data.success) {
        setTechnicians(prev => prev.filter(t => t.id !== id));
        showSuccess(`${target.name} deleted`);
      } else alert(data.error ?? 'Delete failed');
    } catch { alert('Could not connect to server'); }
    finally { setDeletingTechId(null); }
  };

  // Helper to convert file to base64
  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = ev => resolve(ev.target?.result as string ?? '');
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const providers   = users.filter(u => u.role === 'ROLE_PROVIDER').length;
  const customers   = users.filter(u => u.role === 'ROLE_USER').length;
  const activeUsers = users.filter(u => u.status === 'ACTIVE').length;
  const activeTechs = technicians.filter(t => t.status === 'ACTIVE').length;

  const Badge = ({ status }: { status: string }) => (
    <span style={{ background: STATUS_COLOR[status] ?? '#888', color:'#fff',
      padding:'2px 10px', borderRadius:'12px', fontSize:'12px', fontWeight:500 }}>
      {status}
    </span>
  );

  const inputStyle: React.CSSProperties = {
    width:'100%', padding:'10px', borderRadius:'6px',
    border:'1px solid #444', background:'#2d3748',
    color:'#fff', fontSize:'14px', boxSizing:'border-box',
  };

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-logo"><h2>Admin Panel</h2></div>
        <nav className="admin-nav">
          {([
            ['dashboard',    '📊 Dashboard'],
            ['services',     '🔧 Services'],
            ['bookings',     '📅 Bookings'],
            ['users',        '👥 Users'],
            ['applications', '📝 Pending Applications'],
            ['approved',     '✅ Approved Providers'],
            ['technicians',  '👨‍🔧 Technicians'],
          ] as [string, string][]).map(([tab, label]) => (
            <button
              key={tab}
              className={`admin-nav-item ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab as typeof activeTab)}
            >
              {label}
              {tab === 'applications' && pendingApps.length > 0 && (
                <span style={{ marginLeft:'6px', background:'#e74c3c', color:'#fff',
                  borderRadius:'10px', padding:'1px 7px', fontSize:'11px' }}>
                  {pendingApps.length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <button className="admin-logout-btn" onClick={() => { logout(); navigate('/'); }}>
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <div className="admin-header">
          <h1>Welcome, {user.name}!</h1>
          <div className="admin-user-info"><span>📧 {user.email}</span></div>
        </div>

        {errorMsg && (
          <div style={{ background:'#ffe0e0', color:'#c0392b', padding:'12px 16px',
            borderRadius:'8px', marginBottom:'16px', fontSize:'14px' }}>
            ⚠️ {errorMsg}
            <button onClick={() => setErrorMsg('')} style={{ float:'right',
              background:'none', border:'none', color:'#c0392b', cursor:'pointer' }}>✕</button>
          </div>
        )}
        {successMsg && (
          <div style={{ background:'#e0f8ec', color:'#1a7a4a', padding:'12px 16px',
            borderRadius:'8px', marginBottom:'16px', fontSize:'14px' }}>
            {successMsg}
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {activeTab === 'dashboard' && (
          <section className="admin-section">
            <h2>Dashboard Overview</h2>
            <div className="admin-stats">
              <div className="stat-card"><h3>Total Services</h3>       <p className="stat-number">{services.length}</p></div>
              <div className="stat-card"><h3>Total Bookings</h3>       <p className="stat-number">{bookings.length}</p></div>
              <div className="stat-card"><h3>Pending Bookings</h3>     <p className="stat-number">{bookings.filter(b=>b.status==='PENDING').length}</p></div>
              <div className="stat-card"><h3>Total Users</h3>          <p className="stat-number">{users.length}</p></div>
              <div className="stat-card"><h3>Approved Providers</h3>   <p className="stat-number">{approvedApps.length}</p></div>
              <div className="stat-card"><h3>Pending Applications</h3> <p className="stat-number">{pendingApps.length}</p></div>
              <div className="stat-card"><h3>Active Technicians</h3>   <p className="stat-number">{activeTechs}</p></div>
            </div>
            <div style={{ background:'rgba(28,200,138,0.1)', border:'1px solid rgba(28,200,138,0.3)',
              borderRadius:'8px', padding:'14px', marginBottom:'20px', fontSize:'13px', color:'#aaa' }}>
              ℹ️ <strong style={{ color:'#1cc88a' }}>Booking Flow:</strong>
              &nbsp;Customer books → Provider confirms & completes → Admin views only.
            </div>
            <div className="recent-bookings">
              <h3>Recent Bookings</h3>
              {loadingBook ? <p style={{ color:'#1cc88a' }}>⏳ Loading…</p>
                : bookings.length === 0
                  ? <p style={{ color:'#888', textAlign:'center' }}>No bookings yet</p>
                  : (
                  <table className="admin-table">
                    <thead><tr><th>Service</th><th>Customer</th><th>Date</th><th>Status</th><th>Amount</th></tr></thead>
                    <tbody>
                      {bookings.slice(0,5).map(b => (
                        <tr key={b.id}>
                          <td>{b.serviceName}</td>
                          <td>{b.userName}</td>
                          <td>{b.bookingDate || '—'}</td>
                          <td><Badge status={b.status} /></td>
                          <td>Rs. {b.amount?.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
            </div>
          </section>
        )}

        {/* ── SERVICES ── */}
        {activeTab === 'services' && (
          <section className="admin-section">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
              <h2 style={{ margin:0 }}>Manage Services</h2>
              <button onClick={() => setShowAddService(true)}
                style={{ background:'#1cc88a', color:'#fff', border:'none',
                  borderRadius:'8px', padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>
                + Add Service
              </button>
            </div>
            {loadingSvc ? <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading…</p>
              : services.length === 0
                ? <p style={{ color:'#888', textAlign:'center', padding:'20px' }}>No services</p>
                : (
                <table className="admin-table">
                  <thead>
                    <tr><th>Name</th><th>Category</th><th>Price</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {services.map(s => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>{s.category}</td>
                        <td>Rs. {s.price?.toLocaleString()}</td>
                        <td>⭐ {s.rating?.toFixed(1) ?? '—'}</td>
                        <td><Badge status={s.active ? 'ACTIVE' : 'INACTIVE'} /></td>
                        <td><button className="delete-btn" onClick={() => handleDeleteService(s.id)}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            {showAddService && (
              <div className="modal-overlay" onClick={() => setShowAddService(false)}>
                <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth:'480px', width:'90%' }}>
                  <div className="modal-header">
                    <h2>Add New Service</h2>
                    <button className="modal-close-btn" onClick={() => setShowAddService(false)}>✕</button>
                  </div>
                  <div className="modal-body">
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Service Name *</label>
                      <input type="text" placeholder="e.g. Plumbing" value={newService.name}
                        onChange={e => setNewService(p => ({ ...p, name: e.target.value }))} style={inputStyle} />
                    </div>
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Category *</label>
                      <input type="text" placeholder="e.g. Home Repair" value={newService.category}
                        onChange={e => setNewService(p => ({ ...p, category: e.target.value }))} style={inputStyle} />
                    </div>
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Price (Rs.) *</label>
                      <input type="number" placeholder="e.g. 500" value={newService.price}
                        onChange={e => setNewService(p => ({ ...p, price: e.target.value }))} style={inputStyle} />
                    </div>
                    <div style={{ marginBottom:'16px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Description</label>
                      <textarea placeholder="Brief description…" value={newService.description}
                        onChange={e => setNewService(p => ({ ...p, description: e.target.value }))}
                        rows={3} style={{ ...inputStyle, resize:'vertical' }} />
                    </div>
                    <div style={{ display:'flex', gap:'10px' }}>
                      <button onClick={handleAddService} disabled={addingService}
                        style={{ background:'#1cc88a', color:'#fff', border:'none',
                          borderRadius:'6px', padding:'10px 24px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>
                        {addingService ? '⏳ Adding…' : '+ Add Service'}
                      </button>
                      <button onClick={() => setShowAddService(false)}
                        style={{ background:'#444', color:'#fff', border:'none',
                          borderRadius:'6px', padding:'10px 24px', fontSize:'14px', cursor:'pointer' }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── BOOKINGS ── */}
        {activeTab === 'bookings' && (
          <section className="admin-section">
            <h2>All Bookings</h2>
            <div style={{ background:'rgba(74,144,226,0.1)', border:'1px solid rgba(74,144,226,0.3)',
              borderRadius:'8px', padding:'12px 16px', marginBottom:'16px', fontSize:'13px', color:'#aaa' }}>
              📋 <strong style={{ color:'#4a90e2' }}>View Only:</strong>
              &nbsp;Booking status is managed by the assigned provider/technician.
            </div>
            {loadingBook ? <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading…</p>
              : bookings.length === 0
                ? <p style={{ color:'#888', textAlign:'center', padding:'20px' }}>No bookings found</p>
                : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th><th>Service</th><th>Customer</th>
                      <th>Date</th><th>Time</th><th>Address</th>
                      <th>Technician</th><th>Status</th><th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td>{b.serviceName}</td>
                        <td>{b.userName}</td>
                        <td>{b.bookingDate || '—'}</td>
                        <td>{b.bookingTime || '—'}</td>
                        <td>{b.address || '—'}</td>
                        <td>
                          {b.technicianName
                            ? <span style={{ color:'#1cc88a' }}>👨‍🔧 {b.technicianName}</span>
                            : <span style={{ color:'#888', fontSize:'12px' }}>—</span>}
                        </td>
                        <td><Badge status={b.status} /></td>
                        <td>Rs. {b.amount?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </section>
        )}

        {/* ── USERS ── */}
        {activeTab === 'users' && (
          <section className="admin-section">
            <h2>Manage Users</h2>
            <div className="users-info">
              <div className="info-card"><h3>Total</h3>    <p>{users.length}</p></div>
              <div className="info-card"><h3>Active</h3>   <p>{activeUsers}</p></div>
              <div className="info-card"><h3>Providers</h3><p>{providers}</p></div>
              <div className="info-card"><h3>Customers</h3><p>{customers}</p></div>
            </div>
            {loadingUsers ? <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading…</p>
              : users.length === 0
                ? <p style={{ color:'#888', textAlign:'center', padding:'20px' }}>No users found</p>
                : (
                <table className="admin-table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>{u.fullName}</td>
                        <td>{u.email}</td>
                        <td>{u.phone || '—'}</td>
                        <td>
                          <span style={{
                            background: u.role==='ROLE_ADMIN' ? '#e74c3c' :
                                        u.role==='ROLE_PROVIDER' ? '#1cc88a' : '#4a90e2',
                            color:'#fff', padding:'2px 10px', borderRadius:'12px', fontSize:'12px' }}>
                            {u.role==='ROLE_ADMIN' ? 'Admin' : u.role==='ROLE_PROVIDER' ? 'Provider' : 'Customer'}
                          </span>
                        </td>
                        <td><Badge status={u.status} /></td>
                        <td className="action-buttons">
                          <button className="view-btn" onClick={() => setViewingUser(u)}>View</button>
                          <button className="delete-btn" onClick={() => handleDeleteUser(u.id)}
                            disabled={deletingUserId === u.id}>
                            {deletingUserId === u.id ? '⏳' : 'Remove'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </section>
        )}

        {/* ── PENDING APPLICATIONS ── */}
        {activeTab === 'applications' && (
          <section className="admin-section">
            <h2>Pending Applications</h2>
            <div style={{ fontSize:'13px', color:'#888', marginBottom:'12px' }}>
              Total Pending: {pendingApps.length}
            </div>
            {loadingApps ? <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading…</p>
              : pendingApps.length === 0
                ? <p style={{ color:'#888', textAlign:'center', padding:'30px' }}>No pending applications</p>
                : (
                <div className="applications-list">
                  {pendingApps.map(app => (
                    <div key={app.id} className="application-card application-pending">
                      <div className="application-header">
                        <div className="application-info">
                          <h3>{app.fullName}</h3>
                          <p className="application-date">
                            Applied: {app.submittedDate ? new Date(app.submittedDate).toLocaleDateString() : '—'}
                          </p>
                        </div>
                        <span style={{ background:'#f6c23e', color:'#000',
                          padding:'4px 12px', borderRadius:'12px', fontSize:'12px', fontWeight:600 }}>
                          PENDING
                        </span>
                      </div>
                      <div className="application-details">
                        {[
                          ['Email',      app.email],
                          ['Phone',      app.phone],
                          ['Services',   app.serviceTypes],
                          ['Experience', app.experience ? `${app.experience} years` : '—'],
                          ['Address',    app.address],
                        ].map(([label, value]) => (
                          <div key={label} className="detail-row">
                            <span className="detail-label">{label}:</span>
                            <span className="detail-value">{value || '—'}</span>
                          </div>
                        ))}
                      </div>
                      <div className="application-images">
                        <h4>Documents</h4>
                        <div className="images-grid">
                          {app.panCardImage
                            ? <div className="image-container"><label>PAN CARD</label>
                                <img src={app.panCardImage} alt="PAN" className="application-image" /></div>
                            : <p style={{ color:'#888', fontSize:'12px' }}>No PAN Card</p>}
                          {app.citizenshipImage1
                            ? <div className="image-container"><label>CITIZENSHIP (FRONT)</label>
                                <img src={app.citizenshipImage1} alt="Front" className="application-image" /></div>
                            : <p style={{ color:'#888', fontSize:'12px' }}>No Citizenship (Front)</p>}
                          {app.citizenshipImage2
                            ? <div className="image-container"><label>CITIZENSHIP (BACK)</label>
                                <img src={app.citizenshipImage2} alt="Back" className="application-image" /></div>
                            : <p style={{ color:'#888', fontSize:'12px' }}>No Citizenship (Back)</p>}
                        </div>
                      </div>
                      <div className="application-actions">
                        <button className="approve-btn" onClick={() => handleApprove(app.id)}
                          disabled={loadingAppId === app.id}>
                          {loadingAppId === app.id ? '⏳ Approving…' : '✓ Approve'}
                        </button>
                        <button className="reject-btn"
                          onClick={() => { setRejectingId(app.id); setRejectionReason(''); setErrorMsg(''); }}
                          disabled={loadingAppId === app.id}>
                          ✕ Reject
                        </button>
                      </div>
                      {rejectingId === app.id && (
                        <div className="rejection-form">
                          <textarea placeholder="Enter rejection reason…" value={rejectionReason}
                            onChange={e => setRejectionReason(e.target.value)} className="rejection-textarea" />
                          <div className="rejection-actions">
                            <button className="confirm-reject-btn" onClick={() => handleReject(app.id)}
                              disabled={loadingAppId === app.id}>
                              {loadingAppId === app.id ? '⏳ Rejecting…' : 'Confirm Rejection'}
                            </button>
                            <button className="cancel-reject-btn"
                              onClick={() => { setRejectingId(null); setRejectionReason(''); setErrorMsg(''); }}>
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
          </section>
        )}

        {/* ── APPROVED PROVIDERS ── */}
        {activeTab === 'approved' && (
          <section className="admin-section">
            <h2>✅ Approved Providers</h2>
            <p style={{ color:'#888', fontSize:'13px', marginBottom:'16px' }}>
              These professionals can login and access the Provider Dashboard.
            </p>
            {loadingApproved ? <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading…</p>
              : approvedApps.length === 0
                ? <p style={{ color:'#888', textAlign:'center', padding:'30px' }}>No approved providers yet</p>
                : (
                <table className="admin-table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Phone</th><th>Service Types</th><th>Experience</th><th>Approved On</th><th>Documents</th></tr>
                  </thead>
                  <tbody>
                    {approvedApps.map(app => (
                      <tr key={app.id}>
                        <td style={{ color:'#1cc88a', fontWeight:500 }}>{app.fullName}</td>
                        <td>{app.email}</td>
                        <td>{app.phone}</td>
                        <td><span style={{ background:'rgba(28,200,138,0.15)', color:'#1cc88a',
                          padding:'3px 8px', borderRadius:'10px', fontSize:'12px' }}>
                          {app.serviceTypes}</span></td>
                        <td>{app.experience} years</td>
                        <td>{app.reviewedDate ? new Date(app.reviewedDate).toLocaleDateString() : '—'}</td>
                        <td>
                          <div style={{ display:'flex', gap:'6px' }}>
                            {app.panCardImage && (
                              <img src={app.panCardImage} alt="PAN"
                                style={{ width:'40px', height:'30px', objectFit:'cover',
                                  borderRadius:'4px', border:'1px solid #2a3f5f', cursor:'pointer' }}
                                onClick={() => window.open(app.panCardImage, '_blank')} />
                            )}
                            {app.citizenshipImage1 && (
                              <img src={app.citizenshipImage1} alt="Citizenship"
                                style={{ width:'40px', height:'30px', objectFit:'cover',
                                  borderRadius:'4px', border:'1px solid #2a3f5f', cursor:'pointer' }}
                                onClick={() => window.open(app.citizenshipImage1, '_blank')} />
                            )}
                            {app.citizenshipImage2 && (
                              <img src={app.citizenshipImage2} alt="Citizenship Back"
                                style={{ width:'40px', height:'30px', objectFit:'cover',
                                  borderRadius:'4px', border:'1px solid #2a3f5f', cursor:'pointer' }}
                                onClick={() => window.open(app.citizenshipImage2, '_blank')} />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </section>
        )}

        {/* ── TECHNICIANS ── */}
        {activeTab === 'technicians' && (
          <section className="admin-section">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
              <h2 style={{ margin:0 }}>👨‍🔧 Manage Technicians</h2>
              <button onClick={() => setShowAddTech(true)}
                style={{ background:'#1cc88a', color:'#fff', border:'none',
                  borderRadius:'8px', padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>
                + Add Technician
              </button>
            </div>

            <div className="tech-stats">
              <div className="tech-stat-card">
                <p className="tech-stat-label">Total</p>
                <p className="tech-stat-number">{technicians.length}</p>
              </div>
              <div className="tech-stat-card">
                <p className="tech-stat-label">Active</p>
                <p className="tech-stat-number" style={{ color:'#1cc88a' }}>{activeTechs}</p>
              </div>
              <div className="tech-stat-card">
                <p className="tech-stat-label">Inactive</p>
                <p className="tech-stat-number" style={{ color:'#858796' }}>{technicians.length - activeTechs}</p>
              </div>
            </div>

            <p style={{ color:'#888', fontSize:'13px', marginBottom:'16px' }}>
              ℹ️ Technicians are automatically created when a provider application is approved.
            </p>

            {loadingTech ? <p style={{ color:'#1cc88a', textAlign:'center' }}>⏳ Loading technicians…</p>
              : technicians.length === 0
                ? (
                <div style={{ textAlign:'center', padding:'40px', color:'#888' }}>
                  <p style={{ fontSize:'48px' }}>👨‍🔧</p>
                  <p>No technicians yet.</p>
                </div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th><th>Name</th><th>Email</th><th>Phone</th>
                      <th>Service Types</th><th>Experience</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {technicians.map(t => (
                      <tr key={t.id}>
                        <td>#{t.id}</td>
                        <td style={{ color:'#fff', fontWeight:500 }}>{t.name}</td>
                        <td>{t.email}</td>
                        <td>{t.phone || '—'}</td>
                        <td>
                          {t.serviceTypes
                            ? <span style={{ background:'rgba(28,200,138,0.15)', color:'#1cc88a',
                                padding:'2px 8px', borderRadius:'10px', fontSize:'12px' }}>
                                {t.serviceTypes}
                              </span>
                            : <span style={{ color:'#888', fontSize:'12px' }}>—</span>}
                        </td>
                        <td>{t.experience ? `${t.experience} years` : '—'}</td>
                        <td><Badge status={t.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'} /></td>
                        <td className="action-buttons">
                          <button onClick={() => handleToggleTechStatus(t)}
                            style={{
                              background: t.status === 'ACTIVE' ? '#f6c23e' : '#1cc88a',
                              color: t.status === 'ACTIVE' ? '#000' : '#fff',
                              border:'none', borderRadius:'4px', padding:'6px 12px',
                              fontSize:'12px', fontWeight:'600', cursor:'pointer'
                            }}>
                            {t.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button className="delete-btn"
                            onClick={() => handleDeleteTechnician(t.id)}
                            disabled={deletingTechId === t.id}>
                            {deletingTechId === t.id ? '⏳' : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

            {/* ── Add Technician Modal ── */}
            {showAddTech && (
              <div className="modal-overlay" onClick={() => setShowAddTech(false)}>
                <div className="modal-content" onClick={e => e.stopPropagation()}
                  style={{ maxWidth:'520px', width:'90%', maxHeight:'85vh', overflowY:'auto' }}>
                  <div className="modal-header">
                    <h2>Add New Technician</h2>
                    <button className="modal-close-btn" onClick={() => setShowAddTech(false)}>✕</button>
                  </div>
                  <div className="modal-body">

                    {/* Full Name */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Full Name *</label>
                      <input type="text" placeholder="e.g. Ram Sharma" value={newTech.fullName}
                        onChange={e => setNewTech(p => ({ ...p, fullName: e.target.value }))} style={inputStyle} />
                    </div>

                    {/* Email */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Email *</label>
                      <input type="email" placeholder="e.g. ram@example.com" value={newTech.email}
                        onChange={e => setNewTech(p => ({ ...p, email: e.target.value }))} style={inputStyle} />
                    </div>

                    {/* Phone */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Phone *</label>
                      <input type="tel" placeholder="e.g. 9801234567" value={newTech.phone}
                        onChange={e => setNewTech(p => ({ ...p, phone: e.target.value }))} style={inputStyle} />
                    </div>

                    {/* Address */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Address</label>
                      <input type="text" placeholder="e.g. Kathmandu, Nepal" value={newTech.address}
                        onChange={e => setNewTech(p => ({ ...p, address: e.target.value }))} style={inputStyle} />
                    </div>

                    {/* Service Types */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Service Types</label>
                      <input type="text" placeholder="e.g. Electrician, Plumber" value={newTech.serviceTypes}
                        onChange={e => setNewTech(p => ({ ...p, serviceTypes: e.target.value }))} style={inputStyle} />
                    </div>

                    {/* Experience */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Experience (years)</label>
                      <input type="number" placeholder="e.g. 3" value={newTech.experience}
                        onChange={e => setNewTech(p => ({ ...p, experience: e.target.value }))} style={inputStyle} />
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>Password *</label>
                      <input type="password" placeholder="Set a strong password" value={newTech.password}
                        onChange={e => setNewTech(p => ({ ...p, password: e.target.value }))} style={inputStyle} />
                      <p style={{ color:'#f6c23e', fontSize:'11px', margin:'4px 0 0' }}>
                        ⚠️ Share this password directly with the technician
                      </p>
                    </div>

                    {/* PAN Card */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>PAN Card Image</label>
                      <input type="file" accept="image/*"
                        onChange={async e => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const base64 = await toBase64(f);
                            setNewTech(p => ({ ...p, panImage: base64 }));
                          }
                        }}
                        style={{ ...inputStyle, padding:'6px' }} />
                      {newTech.panImage && (
                        <img src={newTech.panImage} alt="PAN Preview"
                          style={{ width:'100%', height:'80px', objectFit:'cover',
                            borderRadius:'6px', marginTop:'6px', border:'1px solid #444' }} />
                      )}
                    </div>

                    {/* Citizenship Front */}
                    <div style={{ marginBottom:'12px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>
                        Citizenship Image (Front)
                      </label>
                      <input type="file" accept="image/*"
                        onChange={async e => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const base64 = await toBase64(f);
                            setNewTech(p => ({ ...p, citizenshipImage: base64 }));
                          }
                        }}
                        style={{ ...inputStyle, padding:'6px' }} />
                      {newTech.citizenshipImage && (
                        <img src={newTech.citizenshipImage} alt="Citizenship Front Preview"
                          style={{ width:'100%', height:'80px', objectFit:'cover',
                            borderRadius:'6px', marginTop:'6px', border:'1px solid #444' }} />
                      )}
                    </div>

                    {/* Citizenship Back */}
                    <div style={{ marginBottom:'16px' }}>
                      <label style={{ display:'block', marginBottom:'4px', color:'#ccc' }}>
                        Citizenship Image (Back)
                      </label>
                      <input type="file" accept="image/*"
                        onChange={async e => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const base64 = await toBase64(f);
                            setNewTech(p => ({ ...p, citizenshipImageBack: base64 }));
                          }
                        }}
                        style={{ ...inputStyle, padding:'6px' }} />
                      {newTech.citizenshipImageBack && (
                        <img src={newTech.citizenshipImageBack} alt="Citizenship Back Preview"
                          style={{ width:'100%', height:'80px', objectFit:'cover',
                            borderRadius:'6px', marginTop:'6px', border:'1px solid #444' }} />
                      )}
                    </div>

                    {/* Buttons */}
                    <div style={{ display:'flex', gap:'10px' }}>
                      <button onClick={handleAddTechnician} disabled={addingTech}
                        style={{ background:'#1cc88a', color:'#fff', border:'none',
                          borderRadius:'6px', padding:'10px 24px',
                          fontSize:'14px', fontWeight:'600', cursor:'pointer', flex:1 }}>
                        {addingTech ? '⏳ Adding…' : '+ Add Technician'}
                      </button>
                      <button onClick={() => setShowAddTech(false)}
                        style={{ background:'#444', color:'#fff', border:'none',
                          borderRadius:'6px', padding:'10px 24px', fontSize:'14px', cursor:'pointer', flex:1 }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* User Detail Modal */}
      {viewingUser && (
        <div className="modal-overlay" onClick={() => setViewingUser(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button className="modal-close-btn" onClick={() => setViewingUser(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <h3>Personal Information</h3>
                <div className="detail-group"><label>Name:</label>  <p>{viewingUser.fullName}</p></div>
                <div className="detail-group"><label>Email:</label> <p>{viewingUser.email}</p></div>
                <div className="detail-group"><label>Phone:</label> <p>{viewingUser.phone || '—'}</p></div>
              </div>
              <div className="detail-section">
                <h3>Account Information</h3>
                <div className="detail-group">
                  <label>Role:</label>
                  <p style={{ color: viewingUser.role==='ROLE_ADMIN' ? '#e74c3c' :
                    viewingUser.role==='ROLE_PROVIDER' ? '#1cc88a' : '#4a90e2' }}>
                    {viewingUser.role==='ROLE_ADMIN' ? 'Admin' :
                     viewingUser.role==='ROLE_PROVIDER' ? 'Provider' : 'Customer'}
                  </p>
                </div>
                <div className="detail-group">
                  <label>Status:</label>
                  <p style={{ color: STATUS_COLOR[viewingUser.status] ?? '#888' }}>{viewingUser.status}</p>
                </div>
              </div>
              <div className="modal-footer">
                <button className="cancel-btn" onClick={() => setViewingUser(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;