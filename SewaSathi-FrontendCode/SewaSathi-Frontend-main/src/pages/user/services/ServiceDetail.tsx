import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { allServices } from '../../../services/servicesData';
import { useAuth } from '../../../context/useAuth';
import { useCart } from '../../../context/useCart';
import './ServiceDetail.css';

interface BookingData {
  quantity: number;
  date: string;     
  time: string;
  notes: string;
}

const ServiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const serviceId = parseInt(id || '1', 10);
  const service = allServices.find((s) => s.id === serviceId);

  const [bookingData, setBookingData] = useState<BookingData>({
    quantity: 1,
    date: '',
    time: '',
    notes: '',
  });

  const [bookingSuccess, setBookingSuccess] = useState(false);

  if (!service) {
    return (
      <div className="service-detail-container">
        <div className="service-not-found">
          <h2>Service not found</h2>
          <button onClick={() => navigate('/services')}>Back to Services</button>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBookingData({
      ...bookingData,
      quantity: parseInt(e.target.value) || 1,
    });
  };

  const handleDateChange = (date: string) => {
    setBookingData({
      ...bookingData,
      date: date,
    });
  };

  const handleTimeChange = (time: string) => {
    setBookingData({
      ...bookingData,
      time: time,
    });
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBookingData({
      ...bookingData,
      notes: e.target.value,
    });
  };

  const calculateTotal = () => {
    const priceStr = service.price.replace('Rs. ', '').replace(',', '');
    const basePrice = parseFloat(priceStr) || 0;
    return (basePrice * bookingData.quantity).toFixed(2);
  };

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    const cartItem = {
      serviceId: service.id,
      title: service.title,
      provider: service.provider,
      price: service.price,
      image: service.image,
      quantity: bookingData.quantity,
      date: bookingData.date,
      time: bookingData.time,
      notes: bookingData.notes,
      total: `Rs. ${calculateTotal()}`,
    };
    
    addToCart(cartItem);
    setBookingSuccess(true);
    setTimeout(() => {
      navigate('/cart');
    }, 1500);
  };

  const handleBookNow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!bookingData.date || !bookingData.time) {
      alert('Please select date and time');
      return;
    }
    
    // Add service to cart
    const cartItem = {
      serviceId: service.id,
      title: service.title,
      provider: service.provider,
      price: service.price,
      image: service.image,
      quantity: bookingData.quantity,
      date: bookingData.date,
      time: bookingData.time,
      notes: bookingData.notes,
      total: `Rs. ${calculateTotal()}`,
    };
    
    addToCart(cartItem);
    setBookingSuccess(true);
    
    // Redirect to checkout immediately
    setTimeout(() => {
      navigate('/checkout');
    }, 500);
  };

  const timeSlots = ['08 AM',
    '09 AM',
    '10 AM',
    '11 AM',
    '12 PM',
    '01 PM',
    '02 PM',
    '03 PM',
    '04 PM',
    '05 PM',
    '06 PM',
    '07 PM',
];

  const nextDays = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date.toISOString().split('T')[0];
  });

  return (
    <div className="service-detail-container">
      <div className="service-detail-wrapper">
        {/* Left Section */}
        <div className="service-detail-left">
          <div className="service-image">
            <span className="service-icon">{service.image}</span>
          </div>

          <h1 className="service-title">{service.title}</h1>

          <div className="service-rating">
            <span className="stars">★ {service.rating}</span>
            <span className="reviews">({service.reviews} reviews)</span>
          </div>

          {/* Service Provider */}
          <div className="provider-section">
            <h3 className="section-title">Service Provider</h3>
            <div className="provider-info">
              <div className="provider-name">{service.provider}</div>
              <div className="provider-experience">Experience: Professional</div>
              <div className="provider-rating">Rating: ⭐ {service.rating}</div>
            </div>
          </div>

          {/* Description */}
          <div className="description-section">
            <h3 className="section-title">Description</h3>
            <p className="description-text">{service.description}</p>
          </div>

          {/* Provider Details */}
          <div className="provider-details">
            <h3 className="section-title">Provider Details</h3>
            <div className="detail-item">
              <span className="label">Phone:</span>
              <span className="value">+977-9841234567</span>
            </div>
            <div className="detail-item">
              <span className="label">Email:</span>
              <span className="value">{service.provider.toLowerCase().replace(' ', '')}@email.com</span>
            </div>
            <div className="detail-item">
              <span className="label">Location:</span>
              <span className="value">Kathmandu, Nepal</span>
            </div>
          </div>
        </div>

        {/* Right Section - Booking Form */}
        <div className="service-detail-right">
          <div className="service-booking-card">
            <h2 className="service-booking-title">Book This Service</h2>

            <div className="form-group">
              <label className="form-label">Service Price</label>
              <div className="price-display">{service.price}</div>
            </div>

            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input
                type="number"
                min="1"
                value={bookingData.quantity}
                onChange={handleQuantityChange}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Select Date</label>
              {bookingData.date && (
                <div className="selected-date">
                  {new Date(bookingData.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                </div>
              )}
              <div className="date-picker">
                {nextDays.map((date) => {
                  const dateObj = new Date(date);
                  const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                  const dayNum = dateObj.getDate();
                  return (
                    <button
                      key={date}
                      className={`date-button ${bookingData.date === date ? 'active' : ''}`}
                      onClick={() => handleDateChange(date)}
                    >
                      <span className="date-day">{dayName}</span>
                      <span className="date-num">{dayNum}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Choose a time period</label>
              <p className="time-info">Team will arrive within the selected time</p>
              <div className="time-slots">
                {timeSlots
                  .filter((time) => {
                    if (!bookingData.date) return true;
                    const today = new Date().toISOString().split('T')[0];
                    const isToday = bookingData.date === today;
                    if (!isToday) return true;
                    const now = new Date();
                    const currentHour = now.getHours();
                    const [timeStr] = time.split(':');
                    let slotHour = parseInt(timeStr);
                    const isPM = time.includes('PM');
                    if (isPM && slotHour !== 12) {
                      slotHour += 12;
                    } else if (!isPM && slotHour === 12) {
                      slotHour = 0;
                    }
                    return slotHour > currentHour;
                  })
                  .map((time) => {
                    const hour = parseInt(time.split(':')[0]);
                    let nextHour = hour + 1;
                    let period = time.includes('AM') ? 'AM' : 'PM';
                    if (nextHour > 12) {
                      nextHour = nextHour - 12;
                      period = 'PM';
                    }
                    if (nextHour === 12 && hour < 12) {
                      period = 'PM';
                    }
                    const timeRange = `${time} - ${nextHour.toString().padStart(2, '0')} ${period}`;
                    return (
                      <button
                        key={time}
                        className={`time-button ${bookingData.time === time ? 'active' : ''}`}
                        onClick={() => handleTimeChange(time)}
                      >
                        {bookingData.time === time && '✓ '}
                        {timeRange}
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Additional Notes (Optional)</label>
              <textarea
                value={bookingData.notes}
                onChange={handleNotesChange}
                placeholder="Any special requests or instructions?"
                className="form-textarea"
              />
            </div>

            <div className="total-price">
              Total Price: <span className="price-value">Rs. {calculateTotal()}</span>
            </div>

            {bookingSuccess && (
              <div className="success-message">✓ Request processed successfully!</div>
            )}

            <button className="btn btn-cart" onClick={handleAddToCart}>
              Add to Cart
            </button>

            <button className="btn btn-book" onClick={handleBookNow}>
              Book Now
            </button>

            {/* What's Included */}
            <div className="whats-included">
              <h4 className="included-title">What's Included</h4>
              <div className="included-item">✓ Professional Service</div>
              <div className="included-item">✓ Verified Provider</div>
              <div className="included-item">✓ Service Guarantee</div>
              <div className="included-item">✓ Transparent Pricing</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;