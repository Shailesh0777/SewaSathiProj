import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import './Settings.css';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    bookingUpdates: true,
    promotionalEmails: false,
  });
  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'private',
    allowMessages: true,
    showPhoneNumber: false,
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="settings-container">
        <div className="loading-indicator">Loading...</div>
      </div>
    );
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    // Validation
    if (!passwordData.currentPassword) {
      setPasswordError('Current password is required');
      return;
    }
    if (!passwordData.newPassword || passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setSaving(true);
    try {
      // TODO: Implement password change API call
      // Simulating API response
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPasswordSuccess('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch {
      setPasswordError('Failed to change password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleNotificationChange = (key: keyof typeof notificationSettings) => {
    setNotificationSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handlePrivacyChange = (key: keyof typeof privacySettings) => {
    if (key === 'profileVisibility') {
      const nextValue = privacySettings.profileVisibility === 'private' ? 'public' : 'private';
      setPrivacySettings(prev => ({
        ...prev,
        [key]: nextValue,
      }));
    } else {
      setPrivacySettings(prev => ({
        ...prev,
        [key]: !prev[key],
      }));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your account preferences and security</p>
      </div>

      <div className="settings-content">
        {/* Settings Tabs */}
        <div className="settings-tabs">
          <button
            className={`tab-button ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
             Account
          </button>
          <button
            className={`tab-button ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
             Notifications
          </button>
          <button
            className={`tab-button ${activeTab === 'privacy' ? 'active' : ''}`}
            onClick={() => setActiveTab('privacy')}
          >
             Privacy
          </button>
        </div>

        {/* Account Settings */}
        {activeTab === 'account' && (
          <div className="settings-panel">
            <div className="panel-section">
              <h2>Account Information</h2>
              <div className="info-group">
                <div className="info-item">
                  <label>Full Name</label>
                  <p>{user?.fullName || user?.name || 'Not set'}</p>
                </div>
                <div className="info-item">
                  <label>Email</label>
                  <p>{user?.email || 'Not set'}</p>
                </div>
                <div className="info-item">
                  <label>Phone</label>
                  <p>{user?.phone || 'Not set'}</p>
                </div>
                <div className="info-item">
                  <label>Account Type</label>
                  <p className={user?.userType === 'provider' ? 'provider-badge' : 'customer-badge'}>
                    {user?.userType === 'provider' ? 'Service Provider' : 'Customer'}
                  </p>
                </div>
              </div>
              <button
                className="btn-edit-profile2"
                onClick={() => navigate('/profile')}
              >
                Edit Profile
              </button>
            </div>

            <div className="panel-section">
              <h2>Change Password</h2>
              {passwordError && <div className="alert alert-error">{passwordError}</div>}
              {passwordSuccess && <div className="alert alert-success">{passwordSuccess}</div>}

              <form onSubmit={handlePasswordChange} className="password-form">
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                  />
                </div>

                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    placeholder="Enter new password (6+ characters)"
                  />
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-change-password"
                  disabled={saving}
                >
                  {saving ? 'Updating...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Notification Settings */}
        {activeTab === 'notifications' && (
          <div className="settings-panel">
            <div className="panel-section">
              <h2>Notification Preferences</h2>
              <p className="section-description">Choose how you want to receive notifications</p>

              <div className="settings-list">
                <div className="settings-item">
                  <div className="settings-item-content">
                    <label>Email Notifications</label>
                    <p>Receive email notifications for important updates</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={notificationSettings.emailNotifications}
                      onChange={() => handleNotificationChange('emailNotifications')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                <div className="settings-item">
                  <div className="settings-item-content">
                    <label>SMS Notifications</label>
                    <p>Receive SMS messages for booking updates</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={notificationSettings.smsNotifications}
                      onChange={() => handleNotificationChange('smsNotifications')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                <div className="settings-item">
                  <div className="settings-item-content">
                    <label>Booking Updates</label>
                    <p>Get notified about your booking status changes</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={notificationSettings.bookingUpdates}
                      onChange={() => handleNotificationChange('bookingUpdates')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                <div className="settings-item">
                  <div className="settings-item-content">
                    <label>Promotional Emails</label>
                    <p>Receive special offers and promotions</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={notificationSettings.promotionalEmails}
                      onChange={() => handleNotificationChange('promotionalEmails')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <button className="btn-save-settings">Save Preferences</button>
            </div>
          </div>
        )}

        {/* Privacy Settings */}
        {activeTab === 'privacy' && (
          <div className="settings-panel">
            <div className="panel-section">
              <h2>Privacy Settings</h2>
              <p className="section-description">Control who can see your information</p>

              <div className="settings-list">
                <div className="settings-item">
                  <div className="settings-item-content">
                    <label>Profile Visibility</label>
                    <p>Current: {privacySettings.profileVisibility === 'private' ? 'Private' : 'Public'}</p>
                  </div>
                  <select
                    value={privacySettings.profileVisibility}
                    onChange={(e) => setPrivacySettings({ ...privacySettings, profileVisibility: e.target.value })}
                    className="privacy-select"
                  >
                    <option value="private">Private (Only you can see)</option>
                    <option value="public">Public (Everyone can see)</option>
                  </select>
                </div>

                <div className="settings-item">
                  <div className="settings-item-content">
                    <label>Allow Messages</label>
                    <p>Let other users send you messages</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={privacySettings.allowMessages}
                      onChange={() => handlePrivacyChange('allowMessages')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                <div className="settings-item">
                  <div className="settings-item-content">
                    <label>Show Phone Number</label>
                    <p>Display your phone number on your profile</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={privacySettings.showPhoneNumber}
                      onChange={() => handlePrivacyChange('showPhoneNumber')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <button className="btn-save-settings">Save Privacy Settings</button>
            </div>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="settings-danger-zone">
        <h3>Danger Zone</h3>
        <button className="btn-logout" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

export default Settings;
