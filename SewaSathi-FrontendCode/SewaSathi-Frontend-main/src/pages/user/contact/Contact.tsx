import React, { useState } from 'react';
import './Contact.css';

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Thank you for contacting us! We will get back to you soon.');
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  return (
    <>
      <div className="contact-page">
        <h1 className="contact-title">Contact Us</h1>

        <div className="contact-container">
          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="contact-form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="contact-form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="Your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="contact-form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                placeholder="Your phone number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div className="contact-form-group">
              <label htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                placeholder="Subject of your message"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>

            <div className="contact-form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                placeholder="Your message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="contact-submit-btn">Send Message</button>
          </form>

          {/* Contact Info */}
          <div>
            <div className="contact-info-card">
              <h3>📞 Phone</h3>
              <p>(+977) 9876543210 </p>
              <p>Available 24/7</p>
            </div>
            <div className="contact-info-card">
              <h3>📧 Email</h3>
              <p>sewasathi@gmail.com</p>
              <p>support@sewasathi.com</p>
            </div>
            <div className="contact-info-card">
              <h3>📍 Address</h3>
              <p>Makawanpur, Nepal</p>
              <p>Hetauda, Makawanpur</p>
            </div>
            <div className="contact-info-card">
              <h3>⏰ Working Hours</h3>
              <p>Sunday - Saturday</p>
              <p>24/7 Service</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;