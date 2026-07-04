import React from 'react';
import './About.css';

const About: React.FC = () => {
  return (
    <div className="about-wrapper">
      <h1 className="about-title">
        About Sewa Sathi
      </h1>

      {/* Mission & Vision Section */}
      <div className="about-grid">
        <div className="about-left">
          <h2>Our Mission</h2>
          <p>
            Sewa Sathi connects customers with skilled and verified service
            providers. We make home services accessible, affordable, and trustworthy.
          </p>

          <h2>Our Vision</h2>
          <p>
            To become Nepal's leading online service platform where customers and
            providers connect seamlessly and safely.
          </p>
        </div>

        <div className="about-right">
          <h3>Why Choose Us?</h3>
          <ul>
            <li>✓ Verified Professionals</li>
            <li>✓ Easy Booking</li>
            <li>✓ Secure Payments</li>
            <li>✓ 24/7 Support</li>
          </ul>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-grid">
        {[
          { number: '5000+', text: 'Happy Customers' },
          { number: '500+', text: 'Verified Providers' },
          { number: '10000+', text: 'Bookings Completed' },
          { number: '98%', text: 'Satisfaction Rate' },
        ].map((item, index) => (
          <div key={index} className="stat-card">
            <h3>
              {item.number}
            </h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>

      {/* Team Section */}
      <div className="about-team">
        <h2>Our Team</h2>
        <p>
          Sewa Sathi is built by a passionate team of developers, designers, and
          customer service professionals committed to providing the best service
          booking experience.
        </p>
      </div>
    </div>
  );
};

export default About;