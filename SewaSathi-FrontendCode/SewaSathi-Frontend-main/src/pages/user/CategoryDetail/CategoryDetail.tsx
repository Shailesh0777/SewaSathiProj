import { useParams, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { getServicesByCategory } from '../../../utils/filterServices';
import type { Service } from '../../../services/servicesData';
import './CategoryDetail.css';

const CategoryDetail = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  
  // Scroll to top when component mounts or category changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [name]);
  
  console.log('📄 CategoryDetail mounted with URL param:', name);
  
  if (!name) {
    console.log('❌ No category name in URL');
    return (
      <div className="category-detail-wrapper">
        <div className="error-state">
          <h2>Category not found</h2>
          <button onClick={() => navigate('/')}>Go back home</button>
        </div>
      </div>
    );
  }

  const services = getServicesByCategory(name);
  console.log('📦 Services retrieved:', services);
  
  // Get the UI category name for display
  const displayName = name
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const hasServices = services.length > 0;

  const handleViewDetails = (serviceId: number) => {
    window.scrollTo(0, 0);
    navigate(`/service/${serviceId}`);
  };

  const handleBookNow = (serviceId: number) => {
    window.scrollTo(0, 0);
    navigate(`/service/${serviceId}`);
  };

  return (
    <div className="category-detail-wrapper">
      <section className="category-detail-section">
        {/* Header */}
        <div className="detail-header">
          <button className="back-button" onClick={() => navigate(-1)}>
            <span className="back-arrow">←</span> Back
          </button>
          <div className="header-content">
            <h1 className="detail-title">{displayName} Services</h1>
            <p className="service-count">
              {hasServices ? `${services.length} service${services.length !== 1 ? 's' : ''} available` : 'No services available'}
            </p>
          </div>
        </div>

        {/* Services Grid */}
        {hasServices ? (
          <div className="services-grid">
            {services.map((service: Service) => (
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
                  <p className="description">{service.description}</p>
                  <p className="price">
                    {service.price}
                    {service.unit && <span className="unit">{service.unit}</span>}
                  </p>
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
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No services found in this category.</p>
            <button 
              className="btn-back-to-services"
              onClick={() => navigate('/services')}
            >
              View All Services
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default CategoryDetail;
