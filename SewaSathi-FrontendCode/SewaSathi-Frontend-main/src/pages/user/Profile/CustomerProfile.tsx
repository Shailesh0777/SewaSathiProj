import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import { useBookings } from '../../../context/useBookings';
import { apiClient } from '../../../config/apiClient';
import './CustomerProfile.css';

const CustomerProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { getConfirmedBookings } = useBookings();

  const [isEditing, setIsEditing] = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [saved,     setSaved]     = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [editData, setEditData] = useState({
    fullName: user?.fullName ?? user?.name ?? '',
    phone:    user?.phone    ?? '',
    address:  user?.address  ?? '',
  });

  useEffect(() => {
    setEditData({ fullName: user?.fullName ?? user?.name ?? '', phone: user?.phone ?? '', address: user?.address ?? '' });
  }, [user]);

  useEffect(() => { if (!user) navigate('/login'); }, [user, navigate]);

  const confirmed = getConfirmedBookings();
  const totalSpent = confirmed.reduce((s, b) => s + (parseFloat((b.total ?? '').replace(/[^\d.]/g, '')) || 0), 0);
  const recent = [...confirmed].reverse().slice(0, 3);

  const handleSave = async () => {
    setSaving(true); setSaveError(null);
    try {
      const res = await apiClient.put<Record<string, unknown>>('/users/profile', {
        fullName: editData.fullName,
        phone:    editData.phone,
        address:  editData.address,
      });
      if (res.success && res.data) {
        updateUser({
          name:     String(res.data.fullName ?? editData.fullName),
          fullName: String(res.data.fullName ?? editData.fullName),
          phone:    String(res.data.phone    ?? editData.phone),
          address:  String(res.data.address  ?? editData.address),
        });
      } else {
        updateUser({ name: editData.fullName, fullName: editData.fullName, phone: editData.phone, address: editData.address });
      }
      setIsEditing(false); setSaved(true); setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Failed to save.');
    } finally { setSaving(false); }
  };

  if (!user) return <div className="customer-profile-container"><div className="loading-indicator">Loading…</div></div>;

  const displayName = user.fullName || user.name || 'User';

  return (
    <div className="customer-profile-container">
      {saved     && <div className="profile-notification success">✓ Profile updated successfully!</div>}
      {saveError && <div className="profile-notification error">✗ {saveError}</div>}

      <div className="profile-header">
        <div className="profile-avatar">👤</div>
        <h1>{displayName}</h1>
        <p className="profile-type">{user.userType === 'provider' ? 'Service Provider' : 'Customer'}</p>
        <button className="btn-edit-profile" onClick={() => setIsEditing(v => !v)}>
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="profile-grid">
        <div className="profile-left">
          <div className="profile-info-section">
            <h2>Personal Information</h2>
            {isEditing ? (
              <form className="profile-form" onSubmit={e => { e.preventDefault(); handleSave(); }}>
                <div className="form-group"><label>Full Name</label>
                  <input value={editData.fullName} onChange={e => setEditData(d => ({ ...d, fullName: e.target.value }))} /></div>
                <div className="form-group"><label>Email</label>
                  <input value={user.email} disabled style={{ opacity: 0.6 }} />
                  <small>Email cannot be changed here</small></div>
                <div className="form-group"><label>Phone</label>
                  <input value={editData.phone} onChange={e => setEditData(d => ({ ...d, phone: e.target.value }))} /></div>
                <div className="form-group"><label>Address</label>
                  <input value={editData.address} onChange={e => setEditData(d => ({ ...d, address: e.target.value }))} /></div>
                <div className="form-actions">
                  <button type="submit" className="btn-save" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
                  <button type="button" className="btn-cancel" onClick={() => setIsEditing(false)} disabled={saving}>Cancel</button>
                </div>
              </form>
            ) : (
              <div className="profile-info-content">
                <div className="info-item"><strong>Full Name:</strong><span>{displayName}</span></div>
                <div className="info-item"><strong>Email:</strong><span>{user.email}</span></div>
                <div className="info-item"><strong>Phone:</strong><span>{user.phone || 'Not set'}</span></div>
                <div className="info-item"><strong>Address:</strong><span>{user.address || 'Not provided'}</span></div>
                <div className="info-item"><strong>Account Type:</strong>
                  <span className={user.userType === 'provider' ? 'provider-badge' : 'customer-badge'}>
                    {user.userType === 'provider' ? 'Service Provider' : 'Customer'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="profile-recent-bookings">
            <h2>Recent Bookings</h2>
            {recent.length === 0 ? (
              <><p className="no-bookings">No bookings yet.</p>
                <button className="btn-browse-services" onClick={() => navigate('/services')}>Browse Services</button></>
            ) : (
              <div className="recent-bookings-list">
                {recent.map(b => (
                  <div key={b.id} className="recent-booking-item">
                    <div className="recent-booking-icon">{b.image}</div>
                    <div className="recent-booking-info">
                      <h4>{b.title}</h4><p className="booking-provider">{b.provider}</p><p className="booking-date">{b.date}</p>
                    </div>
                    <div className="recent-booking-price">{b.total}</div>
                  </div>
                ))}
                <button className="btn-view-all-bookings" onClick={() => navigate('/bookings')}>View All Bookings</button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-right">
          <div className="profile-quick-menu">
            <h3>Quick Menu</h3>
            <ul className="menu-list">
              <li className="menu-item"><button className="btn-menu" onClick={() => navigate('/bookings')}>My Bookings</button></li>
              <li className="menu-item"><button className="btn-menu" onClick={() => navigate('/reviews')}>My Reviews</button></li>
              <li className="menu-item"><button className="btn-menu" onClick={() => navigate('/settings')}>Settings</button></li>
              {user.userType === 'provider' &&
                <li className="menu-item"><button className="btn-menu" onClick={() => navigate('/provider/dashboard')}>Provider Dashboard</button></li>}
            </ul>
          </div>
          <div className="profile-stats">
            <h3>Account Stats</h3>
            <div className="stat-items-grid">
              <div className="stat-item"><strong>Total Bookings</strong><span className="stat-value">{confirmed.length}</span></div>
              <div className="stat-item"><strong>Total Spent</strong><span className="stat-value">Rs. {totalSpent.toLocaleString()}</span></div>
              <div className="stat-item"><strong>Member Since</strong><span className="stat-value">2026</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
