import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import '../../styles/Login.css';

const AdminLogin: React.FC = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { user, login, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Already logged in as admin → go to dashboard
  if (user?.userType === 'admin' || user?.role === 'ROLE_ADMIN')
    return <Navigate to="/admin/dashboard" replace />;
  // Logged in as non-admin → go home
  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!email)    { setError('Please enter your email.'); return; }
    if (!password) { setError('Please enter your password.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Invalid email.'); return; }
    setLoading(true);
    try {
      await login(email.trim(), password);
      // useEffect in AuthContext will update user; Navigate above handles redirect
      // But we also check immediately after login resolves
      const stored = localStorage.getItem('user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u.userType === 'admin' || u.role === 'ROLE_ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          setError('Access denied. Admin account required.');
          localStorage.removeItem('user');
          localStorage.removeItem('authToken');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <h1 className="login-title">Admin Login</h1>
      <div className="login-container">
        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {error && <div className="login-error" role="alert">{error}</div>}

          <div className="login-form-group">
            <label htmlFor="email">Admin Email</label>
            <input type="email" id="email" placeholder="Admin email" value={email} autoComplete="email"
              onChange={e => { setEmail(e.target.value); setError(''); }} />
          </div>
          <div className="login-form-group">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" placeholder="Admin password" value={password} autoComplete="current-password"
              onChange={e => { setPassword(e.target.value); setError(''); }} />
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading || authLoading}>
            {loading || authLoading ? 'Logging in…' : 'Admin Login'}
          </button>
          <div className="login-login-link"><Link to="/login">← Back to User Login</Link></div>
          <div className="login-footer-text">Admin Portal — Restricted Access</div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
