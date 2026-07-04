import './Services.css';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useServices } from '../../../context/useServices';

const Services = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // 👇 Backend bata data fetch garxa
  const { services, categories, loading, error, fetchServices } = useServices();

  // Fetch on mount
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Read category from URL
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam && categories.includes(categoryParam)) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams, categories]);

  // Read search from URL
  useEffect(() => {
    const searchParam = searchParams.get('search');
    if (searchParam) {
      setSearchQuery(searchParam);
    } else {
      setSearchQuery('');
    }
  }, [searchParams]);

  // Filter by category AND search
  const filteredServices = services.filter(service => {
    const matchesCategory =
      selectedCategory === 'All' || service.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (service.description ?? '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleViewDetails = (serviceId: number) => {
    window.scrollTo(0, 0);
    navigate(`/service/${serviceId}`);
  };

  const handleBookNow = (serviceId: number) => {
    window.scrollTo(0, 0);
    navigate(`/service/${serviceId}`);
  };

  if (loading) {
    return (
      <div className="services-wrapper">
        <div className="services-loading">
          <p>Loading services...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="services-wrapper">
        <div className="services-error">
          <p>Failed to load services: {error}</p>
          <button onClick={fetchServices}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="services-wrapper">
      <section className="all-services-section">
        <div className="services-header">
          {searchQuery ? (
            <h2>Search Results for "{searchQuery}"</h2>
          ) : (
            <h2>All Services</h2>
          )}
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(''); navigate('/services'); }}
              style={{
                background: 'transparent',
                border: '1px solid #1cc88a',
                color: '#1cc88a',
                padding: '6px 16px',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '14px',
                marginTop: '10px',
              }}
            >
              ✕ Clear Search
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="category-filter">
          {categories.map((category: string) => (
            <button
              key={category}
              className={`filter-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="services-grid">
          {filteredServices.length === 0 ? (
            <div className="no-services">
              {searchQuery ? (
                <p>No services found for "<strong>{searchQuery}</strong>". Try a different search.</p>
              ) : (
                <p>No services found in this category.</p>
              )}
            </div>
          ) : (
            filteredServices.map(service => (
              <div className="service-card" key={service.id}>
                <div className="service-image-container">
                  <div className="service-image">{service.image}</div>
                </div>
                <div className="service-content">
                  <h3>{service.title}</h3>
                  <p className="provider">{service.provider}</p>
                  <div className="rating">
                    <span className="star">★</span>
                    <span className="rating-value">
                      {service.rating.toFixed(1)} ({service.reviews} reviews)
                    </span>
                  </div>
                  <p className="price">
                    {service.priceDisplay}
                    {service.unit && <span className="unit">{service.unit}</span>}
                  </p>
                  <p className="description">{service.description}</p>
                  <div className="card-actions">
                    <button
                      className="btn-details"
                      onClick={() => handleViewDetails(service.id)}
                    >
                      View Details
                    </button>
                    <button
                      className="btn-book"
                      onClick={() => handleBookNow(service.id)}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default Services;