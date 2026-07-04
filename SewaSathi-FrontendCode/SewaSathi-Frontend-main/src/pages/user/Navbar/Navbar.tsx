import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import { useCart } from '../../../context/useCart';
import './Navbar.css';

const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { user, isLoggedIn, logout } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();

  const close = () => { setOpen(false); window.scrollTo(0, 0); };

  return (
    <header className="navbar">
      <div className="nav-left">
        <Link to="/" className="nav-logo" onClick={close}>
          <img src="/sewasathibg.png" alt="Sewa Sathi" />
        </Link>
      </div>

      <button className="hamburger" onClick={() => setOpen(v => !v)} aria-label="Menu">
        {[0,1,2].map(i => <span key={i} className={`hamburger-line ${open ? 'active' : ''}`} />)}
      </button>

      <nav className={`nav-center ${open ? 'active' : ''}`}>
        <Link to="/" onClick={close}>Home</Link>
        <Link to="/services" onClick={close}>Services</Link>
        <Link to="/about" onClick={close}>About</Link>
        <Link to="/contact" onClick={close}>Contact</Link>
      </nav>

      <div className={`nav-right ${open ? 'active' : ''}`}>
        <Link to="/regaspro" className="nav-pro" onClick={close}>Register as Professional</Link>
        <Link to="/cart" className="nav-btn"  onClick={close}>Cart ({getCartCount()})</Link>

        {isLoggedIn ? (
          <>
            {user?.userType === 'admin' && <Link to="/admin/dashboard"  
              className="nav-btn nav-admin-btn"    
              onClick={close}>🔐 Admin Panel</Link>}
            {user?.userType === 'provider' && <Link to="/provider/dashboard" 
            className="nav-btn nav-provider-btn" onClick={close}>📊 Provider Dashboard</Link>}
            <Link to="/profile" className="nav-btn" onClick={close}>{user?.name || 'Profile'}</Link>
            <button className="nav-logout-btn" onClick={() => { logout(); navigate('/'); close(); }}>Logout</button>
          </>
        ) : (
          <Link to="/login" className="nav-btn nav-login-btn" onClick={close}>Login</Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
