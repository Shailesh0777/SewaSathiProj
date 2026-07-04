import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import '../../../styles/Register.css';

const Register: React.FC = () => {
  const [name, setName]                     = useState('');
  const [email, setEmail]                   = useState('');
  const [phone, setPhone]                   = useState('');
  const [address, setAddress]               = useState('');
  const [password, setPassword]             = useState('');
  const [confirmPassword, setConfirm]       = useState('');
  const [localError, setLocalError]         = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword]     = useState(false); // 👈 added
  const [showConfirm, setShowConfirm]       = useState(false); // 👈 added
  const { register, loading } = useAuth();

  const validate = () => {
    if (!name.trim())    return 'Please enter your full name.';
    if (!email.trim())   return 'Please enter your email.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email.';
    if (!phone.trim())   return 'Please enter your phone number.';
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) return 'Please enter a valid 10-digit phone number.';
    if (!address.trim()) return 'Please enter your address.';
    if (!password)       return 'Please enter a password.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(''); setSuccessMessage('');
    const err = validate();
    if (err) { setLocalError(err); return; }
    try {
      const result = await register({ name, email: email.trim(), phone: phone.replace(/\D/g, ''), address, password });
      if (result.requiresVerification)
        setSuccessMessage('✅ Account created! Please check your email to verify your account before logging in.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  if (successMessage) return (
    <div className="register-page">
      <h1 className="register-title">Sign Up</h1>
      <div className="register-container">
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <p style={{ fontSize: '1.1rem', color: '#4CAF50', marginBottom: '1.5rem' }}>{successMessage}</p>
          <Link to="/login" className="register-submit-btn" style={{ display: 'inline-block', textDecoration: 'none' }}>Go to Login</Link>
        </div>
      </div>
    </div>
  );

  // 👇 regular field helper (unchanged)
  const field = (label: string, id: string, type: string, val: string, set: (v: string) => void, ac?: string) => (
    <div className="register-form-group">
      <label htmlFor={id}>{label}</label>
      <input type={type} id={id} placeholder={label} value={val} autoComplete={ac}
        onChange={e => { set(type === 'tel' ? e.target.value.replace(/\D/g, '') : e.target.value); setLocalError(''); }} />
    </div>
  );

  // 👇 new helper for password fields with eye toggle
  const passwordField = (label: string, id: string, val: string, set: (v: string) => void, show: boolean, toggle: () => void, ac?: string) => (
    <div className="register-form-group">
      <label htmlFor={id}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          id={id}
          placeholder={label}
          value={val}
          autoComplete={ac}
          onChange={e => { set(e.target.value); setLocalError(''); }}
          style={{ paddingRight: '42px', width: '100%', boxSizing: 'border-box' }}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={show ? 'Hide password' : 'Show password'}
          style={{
            position:   'absolute',
            right:      '10px',
            top:        '50%',
            transform:  'translateY(-50%)',
            background: 'none',
            border:     'none',
            cursor:     'pointer',
            fontSize:   '18px',
            color:      '#888',
            padding:    0,
            lineHeight: 1,
          }}
        >
          {show ? '🙈' : '👁️'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="register-page">
      <h1 className="register-title">Sign Up</h1>
      <div className="register-container">
        <form onSubmit={handleSubmit} className="register-form" noValidate>
          {localError && <div className="register-error" role="alert">{localError}</div>}
          {field('Full Name',     'name',    'text',  name,    setName,    'name')}
          {field('Email Address', 'email',   'email', email,   setEmail,   'email')}
          {field('Phone Number',  'phone',   'tel',   phone,   setPhone,   'tel')}
          {field('Address',       'address', 'text',  address, setAddress, 'street-address')}

          {/* 👇 password fields now use passwordField helper */}
          {passwordField('Password',         'password', password,        setPassword, showPassword, () => setShowPassword(p => !p), 'new-password')}
          {passwordField('Confirm Password', 'confirm',  confirmPassword, setConfirm,  showConfirm,  () => setShowConfirm(p => !p),  'new-password')}

          <button type="submit" className="register-submit-btn" disabled={loading}>
            {loading ? 'Signing Up…' : 'Sign Up'}
          </button>
          <div className="register-login-link">Already have an account? <Link to="/login">Log in here</Link></div>
          <div className="register-footer-text">
            By signing up you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;