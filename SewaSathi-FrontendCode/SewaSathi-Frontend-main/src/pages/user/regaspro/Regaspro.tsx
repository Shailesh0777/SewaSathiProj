    import React from "react";
    import { useNavigate } from "react-router-dom";
    import { useAuth } from "../../../context/useAuth";
    import "./Regaspro.css";
    const RegisterAsPro: React.FC = () => {
      const navigate = useNavigate();
      const { isLoggedIn } = useAuth();

      const handleJoinNowClick = () => {
        // Scroll to top
        window.scrollTo(0, 0);
        
        if (!isLoggedIn) {
          // Redirect to login with flag to become a provider
          navigate("/login", { state: { fromRegisterPro: true } });
          return;
        }
        
    // Redirect logged-in users to the application form
    navigate("/professional-application");
  };

  return (
    <>
      <div className="pro-wrapper">
        <div className="pro-container">

          <div className="pro-content">
            <div className="pro-image-section">
              <img
                src="/sewasathibg.png"
                alt="Register as Professional"
                className="pro-image"
              />
            </div>

            <div className="pro-text-section">
              <h1>Grow Your Service Business with Sewa Sathi</h1>
              <p>
                Whether you're a service business looking to expand online or a skilled technician seeking stable income and professional growth, Sewa Sathi is Nepal's leading service marketplace — designed to help you list, manage, and grow. With thousands of customers every month, we connect businesses and experts across Nepal.
              </p>

              <h2 className="section-heading-primary">
                For Service Businesses: List, Promote & Grow
              </h2>

              <div className="pro-benefits">
                <div className="benefit-card">
                  <h3>Free to List</h3>
                  <p>No upfront charges. You only pay a small fee after you receive an order.</p>
                </div>
                <div className="benefit-card">
                  <h3>Targeted Customer Reach</h3>
                  <p>Get discovered by real customers searching for services like yours.</p>
                </div>
                <div className="benefit-card">
                  <h3>Customizable Listings</h3>
                  <p>Add your logo, business info, photos, and pricing for each service.</p>
                </div>
                <div className="benefit-card">
                  <h3>Easy Service Management</h3>
                  <p>Accept orders, respond to customers, and track progress in one dashboard.</p>
                </div>
                <div className="benefit-card">
                  <h3>Promotional Tools</h3>
                  <p>Boost visibility with in-app promotions and featured listings.</p>
                </div>
                <div className="benefit-card">
                  <h3>Analytics & Support</h3>
                  <p>Track performance and get expert support when you need it.</p>
                </div>
              </div>

              <h2 className="section-heading-primary">
                For Technicians: Become a Sewa Sathi Expert
              </h2>
              <p className="section-paragraph">
                Join our growing network of skilled professionals and build a sustainable career with us.
              </p>

              <div className="pro-benefits">
                <div className="benefit-card">
                  <h3>Regular Job Orders</h3>
                  <p>Receive consistent service requests based on your skills and location.</p>
                </div>
                <div className="benefit-card">
                  <h3>Stable Monthly Earnings</h3>
                  <p>Technicians earn competitive rates based on hours worked and expertise.</p>
                </div>
                <div className="benefit-card">
                  <h3>Insurance Coverage</h3>
                  <p>We provide insurance support during service hours — your safety matters.</p>
                </div>
                <div className="benefit-card">
                  <h3>Fuel & Maintenance Support</h3>
                  <p>Reduce travel costs with our support system for eligible technicians.</p>
                </div>
                <div className="benefit-card">
                  <h3>Training & Job Placement</h3>
                  <p>Get trained through our Academy, with guaranteed job placement on platform.</p>
                </div>
                <div className="benefit-card">
                  <h3>Long-Term Career Growth</h3>
                  <p>Gain expert status, lead teams, or start your own service shop with our help.</p>
                </div>
              </div>

              <h2 className="section-heading-secondary">
                What Services Can You Offer?
              </h2>
              <p className="benefits-description">
                Plumbing & Sanitation Services • AC, Fridge & Appliance Repair • CCTV & Security Installation • Computer & IT Services • Home & Office Cleaning • Waterproofing, Pest Control & More
              </p>

              <p className="closing-tagline">
                Sewa Sathi is not just a marketplace — it's a movement to empower local service providers across Nepal. Where Nepal's Service Experts Thrive.
              </p>
            </div>
          </div>
        </div>

        <div className="join-button-wrapper">
          <button className="join-button" onClick={handleJoinNowClick}>
            Join Now for Free
          </button>
        </div>
      </div>
    </>
  );
};

export default RegisterAsPro;
