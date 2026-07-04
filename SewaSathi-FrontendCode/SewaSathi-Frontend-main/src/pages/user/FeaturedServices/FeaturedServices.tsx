import { useNavigate } from 'react-router-dom';
import { getFeaturedServices } from '../../../services/servicesData';
import './FeaturedServices.css';

const FeaturedServices = () => {
  const navigate = useNavigate();
  const featuredServices = getFeaturedServices(6);

  const handleViewDetails = (serviceId: number) => {
    window.scrollTo(0, 0);
    navigate(`/service/${serviceId}`);
  };

  const handleBookNow = (serviceId: number) => {
    window.scrollTo(0, 0);
    navigate(`/service/${serviceId}`);
  };

  return (
    <section className="featured-services">
      <div className="featured-services-container">
        <div className="featured-header">
          <h2>Featured Services</h2>
          <p>Our most popular and highly-rated services</p>
        </div>

        <div className="featured-grid">
          {featuredServices.map((service) => (
            <div className="featured-card" key={service.id}>
              <div className="featured-card-image">
                <div className="image-icon">{service.image}</div>
              </div>
              <div className="featured-card-content">
                <h3>{service.title}</h3>
                <p className="featured-provider">{service.provider}</p>
                <div className="featured-rating">
                  <span className="featured-star">★</span>
                  <span className="featured-rating-value">
                    {service.rating.toFixed(1)} ({service.reviews})
                  </span>
                </div>
                <p className="featured-price">
                  {service.price}
                  {service.unit && <span className="featured-unit">{service.unit}</span>}
                </p>
                <div className="featured-card-actions">
                  <button 
                    className="featured-btn featured-btn-details"
                    onClick={() => handleViewDetails(service.id)}
                  >
                    View Details
                  </button>
                  <button 
                    className="featured-btn"
                    onClick={() => handleBookNow(service.id)}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="featured-cta">
          <a href="/services" className="view-all-btn" onClick={() => window.scrollTo(0, 0)}>
            View All Services
          </a>
        </div>
      </div>
    </section>
  );
};

export default FeaturedServices;
