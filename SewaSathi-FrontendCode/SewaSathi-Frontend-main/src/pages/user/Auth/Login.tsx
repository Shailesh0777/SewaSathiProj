import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import '../../../styles/Login.css';


const Login: React.FC = () => {
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [localError, setLocalError]   = useState('');
  const [showPassword, setShowPassword] = useState(false); // 👈 added
  const { login, loading, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    if (user.userType === 'admin')         navigate('/admin/dashboard',    { replace: true });
    else if (user.userType === 'provider') navigate('/provider/dashboard', { replace: true });
    else                                   navigate('/profile',            { replace: true });
  }, [user, navigate]);

  const validate = () => {
    if (!email.trim())    return 'Please enter your email.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email.';
    if (!password)        return 'Please enter your password.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    const err = validate();
    if (err) { setLocalError(err); return; }
    try {
      await login(email.trim(), password);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  return (
    <div className="login-page">
      <h1 className="login-title">Login</h1>
      <div className="login-container">
        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {localError && (
            <div className="login-error" role="alert">
              {localError}
              {localError.toLowerCase().includes('sign up') && (
                <div style={{ marginTop: 8, fontSize: 14 }}>
                  <Link to="/register" style={{ color: '#4CAF50', textDecoration: 'underline' }}>
                    Click here to Sign Up →
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="login-form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              placeholder="Your email"
              value={email}
              autoComplete="email"
              onChange={e => { setEmail(e.target.value); setLocalError(''); }}
            />
          </div>

          {/* 👇 Password field with eye toggle */}
          <div className="login-form-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Your password"
                value={password}
                autoComplete="current-password"
                onChange={e => { setPassword(e.target.value); setLocalError(''); }}
                style={{ paddingRight: '42px', width: '100%', boxSizing: 'border-box' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                style={{
                  position:  'absolute',
                  right:     '10px',
                  top:       '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border:    'none',
                  cursor:    'pointer',
                  fontSize:  '18px',
                  color:     '#888',
                  padding:   0,
                  lineHeight: 1,
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? 'Logging in…' : 'Login'}
          </button>

          <div className="login-signup-link">
            Don't have an account? <Link to="/register">Sign up here</Link>
          </div>
          <div className="login-footer-text">
            By signing in you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;