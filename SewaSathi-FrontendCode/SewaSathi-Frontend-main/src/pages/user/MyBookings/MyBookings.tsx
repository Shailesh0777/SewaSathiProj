import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBookings } from '../../../context/useBookings';
import { useAuth } from '../../../context/useAuth';
import reviewService from '../../../services/api/reviewService';
import './MyBookings.css';

const STATUS_COLOR: Record<string, string> = {
  PENDING:   '#f6c23e',
  CONFIRMED: '#1cc88a',
  COMPLETED: '#36b9cc',
  CANCELLED: '#e74a3b',
};

// 👇 Added: category to emoji map
const CATEGORY_ICON: Record<string, string> = {
  Electrical:      '⚡',
  Plumbing:        '🔧',
  Laptop:          '💻',
  'Laptop Repair': '💻',
  AC:              '❄️',
  'AC Repair':     '❄️',
  WashingMachine:  '🚮',
  Cleaning:        '🧹',
  Electronics:     '🔌',
  'Home Repair':   '🏠',
  default:         '🛠️',
};

// 👇 Added: helper to get emoji from image or category
const getServiceIcon = (image?: string, category?: string): string => {
  // If image is an emoji (not a URL), use it directly
  if (image && !image.startsWith('http') && !image.startsWith('/')) {
    return image;
  }
  // Otherwise use category to find emoji
  if (category && CATEGORY_ICON[category]) {
    return CATEGORY_ICON[category];
  }
  return CATEGORY_ICON.default;
};

const MyBookings = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { bookings, loading, error, fetchMyBookings, cancelBooking } = useBookings();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError,  setCancelError]  = useState('');
  const [feedbackBookingId, setFeedbackBookingId] = useState<string | null>(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSaving, setFeedbackSaving] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  useEffect(() => {
    if (isLoggedIn) fetchMyBookings();
  }, [isLoggedIn, fetchMyBookings]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'success') {
      alert('✅ Payment confirmed! Your booking is active.');
      window.history.replaceState({}, '', '/bookings');
    }
  }, []);

  if (!isLoggedIn) return (
    <div className="bookings-container">
      <div className="bookings-empty-state">
        <h2>Please Login</h2>
        <button onClick={() => navigate('/login')} className="btn-login">Go to Login</button>
      </div>
    </div>
  );

  const handleCancel = async (id: string) => {
    if (!window.confirm('Cancel this booking?')) return;
    setCancellingId(id); setCancelError('');
    try {
      await cancelBooking(id);
    } catch (e) {
      setCancelError(e instanceof Error ? e.message : 'Cancel failed');
    } finally {
      setCancellingId(null);
    }
  };

  const openFeedback = (bookingId: string) => {
    setFeedbackError('');
    setFeedbackSuccess('');
    setFeedbackBookingId(prev => prev === bookingId ? null : bookingId);
    setFeedbackRating(5);
    setFeedbackComment('');
  };

  const handleSubmitFeedback = async (booking: (typeof bookings)[number]) => {
    if (!feedbackComment.trim()) {
      setFeedbackError('Please write your feedback before submitting.');
      return;
    }

    if (!booking.technicianId) {
      setFeedbackError('Technician information is missing for this booking.');
      return;
    }

    setFeedbackSaving(true);
    setFeedbackError('');
    setFeedbackSuccess('');

    try {
      const res = await reviewService.addReview({
        serviceId: booking.serviceId,
        bookingId: Number(booking.id),
        technicianId: booking.technicianId,
        rating: feedbackRating,
        comment: feedbackComment.trim(),
      });

      if (res.success) {
        setFeedbackSuccess('✅ Feedback submitted successfully.');
        setFeedbackBookingId(null);
        setFeedbackRating(5);
        setFeedbackComment('');
      } else {
        setFeedbackError(res.error ?? 'Failed to submit feedback');
      }
    } catch (e) {
      setFeedbackError(e instanceof Error ? e.message : 'Failed to submit feedback');
    } finally {
      setFeedbackSaving(false);
    }
  };

  return (
    <div className="bookings-container">
      <div className="bookings-wrapper">
        <div className="bookings-header"><h1 className="bookings-title">My Bookings</h1></div>

        {loading && <p style={{ textAlign: 'center', color: '#1cc88a' }}>⏳ Loading your bookings…</p>}
        {error    && <p style={{ textAlign: 'center', color: '#e74c3c' }}>⚠️ {error}</p>}
        {cancelError && <p style={{ textAlign: 'center', color: '#e74c3c' }}>⚠️ {cancelError}</p>}
        {feedbackSuccess && <p style={{ textAlign: 'center', color: '#1cc88a' }}>{feedbackSuccess}</p>}
        {feedbackError && <p style={{ textAlign: 'center', color: '#e74c3c' }}>⚠️ {feedbackError}</p>}

        {!loading && bookings.length === 0 ? (
          <div className="bookings-empty">
            <div className="empty-icon">📋</div>
            <h2>No Bookings Yet</h2>
            <p>Book a service to get started!</p>
            <button onClick={() => navigate('/services')} className="btn-browse-services">
              Browse Services
            </button>
          </div>
        ) : (
          <div className="bookings-list">
            <div className="bookings-stats">
              <span className="stat-item">
                <span className="stat-label">Total:</span>
                <span className="stat-value">{bookings.length}</span>
              </span>
              <span className="stat-item">
                <span className="stat-label">Active:</span>
                <span className="stat-value">
                  {bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'PENDING').length}
                </span>
              </span>
            </div>

            {bookings.map(booking => (
              <div className="booking-card" key={booking.id}>

                {/* 👇 Fixed: show emoji instead of broken URL */}
                <div className="booking-image">
                  <span className="booking-icon">
                    {getServiceIcon(booking.serviceImage ?? booking.image, booking.category)}
                  </span>
                </div>

                <div className="booking-details">
                  <h3 className="booking-title">{booking.serviceName || booking.title}</h3>

                  <div className="booking-info">
                    {booking.bookingDate && (
                      <div className="info-row">
                        <span className="info-label">📅 Date:</span>
                        <span className="info-value">{booking.bookingDate}</span>
                      </div>
                    )}
                    {booking.bookingTime && (
                      <div className="info-row">
                        <span className="info-label">⏰ Time:</span>
                        <span className="info-value">{booking.bookingTime}</span>
                      </div>
                    )}
                    {booking.address && (
                      <div className="info-row">
                        <span className="info-label">📍 Address:</span>
                        <span className="info-value">{booking.address}</span>
                      </div>
                    )}
                    {booking.technicianName && (
                      <div className="info-row">
                        <span className="info-label">👨‍🔧 Technician:</span>
                        <span className="info-value">{booking.technicianName}</span>
                      </div>
                    )}
                    {booking.notes && (
                      <div className="info-row">
                        <span className="info-label">📝 Notes:</span>
                        <span className="info-value">{booking.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="booking-actions">
                  <div className="booking-price">
                    <p className="price-label">Total Amount:</p>
                    <p className="price-value">Rs. {booking.amount.toLocaleString()}</p>
                  </div>
                  <div className="booking-status">
                    <span
                      className="status-badge"
                      style={{ background: STATUS_COLOR[booking.status] ?? '#888', color: '#fff' }}
                    >
                      {booking.status}
                    </span>
                  </div>
                  {booking.status === 'COMPLETED' && (
                    <>
                      <button
                        className="btn-feedback"
                        onClick={() => openFeedback(booking.id)}
                      >
                        Give Feedback
                      </button>

                      {feedbackBookingId === booking.id && (
                        <div className="feedback-section">
                          <div className="feedback-header">
                            <h4>Write your feedback</h4>
                            <p>How was your experience with {booking.technicianName || 'the technician'}?</p>
                          </div>

                          <div className="feedback-rating">
                            <span className="feedback-label">Rating</span>
                            <div className="feedback-stars">
                              {[1, 2, 3, 4, 5].map(star => (
                                <button
                                  key={star}
                                  type="button"
                                  className={`feedback-star ${star <= feedbackRating ? 'filled' : ''}`}
                                  onClick={() => setFeedbackRating(star)}
                                >
                                  ★
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="feedback-comment-group">
                            <label className="feedback-label" htmlFor={`feedback-comment-${booking.id}`}>
                              Comment
                            </label>
                            <textarea
                              id={`feedback-comment-${booking.id}`}
                              className="feedback-textarea"
                              value={feedbackComment}
                              onChange={e => setFeedbackComment(e.target.value)}
                              rows={4}
                              placeholder="Share what you liked or what could be improved..."
                            />
                          </div>

                          <div className="feedback-actions">
                            <button
                              className="btn-feedback-submit"
                              onClick={() => handleSubmitFeedback(booking)}
                              disabled={feedbackSaving}
                            >
                              {feedbackSaving ? 'Submitting…' : 'Submit Feedback'}
                            </button>
                            <button
                              className="btn-feedback-cancel"
                              onClick={() => setFeedbackBookingId(null)}
                              disabled={feedbackSaving}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && (
                    <button
                      className="btn-cancel-booking"
                      onClick={() => handleCancel(booking.id)}
                      disabled={cancellingId === booking.id}
                    >
                      {cancellingId === booking.id ? '⏳ Cancelling…' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;