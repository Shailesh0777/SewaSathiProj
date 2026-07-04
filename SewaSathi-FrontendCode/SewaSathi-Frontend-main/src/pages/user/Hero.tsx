import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/Hero.css";

const Hero: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery)}`);
      window.scrollTo(0, 0);
    }
  };

  return (
    <section className="hero">
      <div className="hero-container">
        {/* Left Content */}
        <div className="hero-left">
          <h1 className="hero-title">Your trusted partner for home services.</h1>
          <p className="hero-subtitle">Skilled local professionals, right at your doorstep.</p>
          
          <form className="hero-search-form" onSubmit={handleSearch}>
            <div className="search-container">
              <span className="search-icon"> </span>
              <input
                type="text"
                className="hero-search-input"
                placeholder="Search for services....."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="hero-search-btn">
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Right Image */}
        <div className="hero-right">
          <div className="hero-image-placeholder">
            <div className="image-icon"><img src="/acrepair.jpg" alt="Sewa Sathi Logo" /></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;