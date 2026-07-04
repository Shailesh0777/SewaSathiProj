import './Footer.css';
import { Link } from 'react-router-dom';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>About Sewa Sathi</h3>
          <p>
            An online service booking platform connecting customers with professional service providers.
          </p>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/" onClick={scrollToTop}>Home</Link></li>
            <li><Link to="/services" onClick={scrollToTop}>Services</Link></li>
            <li><Link to="/about" onClick={scrollToTop}>About Us</Link></li>
            <li><Link to="/contact" onClick={scrollToTop}>Contact Us</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Services</h3>
          <ul>
            <li><Link to="/services?category=Electrical" onClick={scrollToTop}>Electrical</Link></li>
            <li><Link to="/services?category=Plumbing" onClick={scrollToTop}>Plumbing</Link></li>
            <li><Link to="/services?category=Electronics" onClick={scrollToTop}>Electronics</Link></li>
            <li><Link to="/services?category=Cleaning" onClick={scrollToTop}>Cleaning</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Contact Info</h3>
          <ul className="contact-list">
            <li>
              <span className="icon">📞</span>
              <a href="tel:+9771-4123456">+977 9876543210</a>
            </li>
            <li>
              <span className="icon">✉️</span>
              <a href="mailto:info@sewasathi.com">info@sewasathi.com</a>
            </li>
            <li>
              <span className="icon">📍</span>
              <span>Hetauda, Nepal</span>
            </li>
            <li>
              <span className="icon">🕐</span>
              <span>24/7 Support</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Sewa Sathi. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;