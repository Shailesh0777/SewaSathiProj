import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/useAuth';
import { apiClient } from '../../../config/apiClient';
import './MyReviews.css';

interface Review {
  id: number;
  rating: number;
  comment: string;
  userId: number;
  userName: string;
  serviceId: number;
  serviceName: string;
  technicianId?: number;
  technicianName?: string;
  bookingId?: number;
}

const MyReviews: React.FC = () => {
  const { user } = useAuth();
  const [reviews,    setReviews]    = useState<Review[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [filter,     setFilter]     = useState<number | 'all'>('all');
  const [editingId,  setEditingId]  = useState<number | null>(null);
  const [editData,   setEditData]   = useState({ rating: 5, comment: '' });
  const [saving,     setSaving]     = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true); setError('');
      try {
        const res = await apiClient.get<Review[]>('/reviews/my');
        if (res.success && Array.isArray(res.data)) {
          setReviews(res.data as Review[]);
        } else {
          setError(res.error ?? 'Failed to load reviews');
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const handleSaveEdit = async (id: number) => {
    setSaving(true);
    try {
      const res = await apiClient.put<Review>(`/reviews/${id}`, {
        rating:  editData.rating,
        comment: editData.comment,
      });
      if (res.success && res.data) {
        setReviews(prev => prev.map(r => r.id === id ? (res.data as Review) : r));
        setEditingId(null);
      } else {
        alert(res.error ?? 'Update failed');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      const res = await apiClient.delete(`/reviews/${id}`);
      if (res.success) {
        setReviews(prev => prev.filter(r => r.id !== id));
      } else {
        alert(res.error ?? 'Delete failed');
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const filtered = filter === 'all' ? reviews : reviews.filter(r => r.rating === filter);
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '0';
  const techniciansReviewed = new Set(
    reviews.map(r => r.technicianId ?? r.technicianName).filter(Boolean)
  ).size;

  const Stars = ({ rating, editable = false, onChange }: { rating: number; editable?: boolean; onChange?: (r: number) => void }) => (
    <div className="stars-container">
      {[1,2,3,4,5].map(s => (
        <span
          key={s}
          className={`star ${s <= rating ? 'filled' : ''} ${editable ? 'editable' : ''}`}
          onClick={() => editable && onChange?.(s)}
        >★</span>
      ))}
    </div>
  );

  if (!user) return <div className="my-reviews-container"><p>Please log in.</p></div>;

  if (loading) return (
    <div className="my-reviews-container">
      <div className="loading-indicator">Loading your reviews…</div>
    </div>
  );

  return (
    <div className="my-reviews-container">
      <div className="reviews-header">
        <h1>My Reviews</h1>
        <p>Your feedback helps the community</p>
      </div>

      {error && <p style={{ color: '#e74c3c', textAlign: 'center' }}>⚠️ {error}</p>}

      {reviews.length > 0 ? (
        <>
          <div className="reviews-summary">
            <div className="summary-card"><h3>Total Reviews</h3><p className="summary-value">{reviews.length}</p></div>
            <div className="summary-card"><h3>Average Rating</h3><p className="summary-value">{avgRating} ⭐</p></div>
            <div className="summary-card"><h3>Technicians Reviewed</h3><p className="summary-value">{techniciansReviewed}</p></div>
            <div className="summary-card"><h3>5-Star Reviews</h3><p className="summary-value">{reviews.filter(r => r.rating === 5).length}</p></div>
          </div>

          <div className="reviews-filter">
            <button className={`filter-button ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              All ({reviews.length})
            </button>
            {[5,4,3,2,1].map(n => {
              const count = reviews.filter(r => r.rating === n).length;
              return (
                <button
                  key={n}
                  className={`filter-button ${filter === n ? 'active' : ''}`}
                  onClick={() => setFilter(n)}
                  disabled={count === 0}
                >
                  {n} ⭐ ({count})
                </button>
              );
            })}
          </div>

          <div className="reviews-list">
            {filtered.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <div className="review-icon">🛠️</div>
                  <div className="review-title">
                    <h3>{review.serviceName}</h3>
                    <p className="review-provider">
                      {review.technicianName
                        ? `Technician: ${review.technicianName}`
                        : `Service #${review.serviceId}`}
                    </p>
                    {review.technicianName && (
                      <p className="review-service-line">Service #{review.serviceId}</p>
                    )}
                  </div>
                  {review.bookingId && (
                    <div className="review-date">Booking #{review.bookingId}</div>
                  )}
                </div>

                {editingId === review.id ? (
                  <div className="review-edit">
                    <div className="edit-form-group">
                      <label>Rating</label>
                      <Stars
                        rating={editData.rating}
                        editable
                        onChange={r => setEditData(d => ({ ...d, rating: r }))}
                      />
                    </div>
                    <div className="edit-form-group">
                      <label>Comment</label>
                      <textarea
                        value={editData.comment}
                        onChange={e => setEditData(d => ({ ...d, comment: e.target.value }))}
                        rows={3}
                        placeholder="Your review…"
                      />
                    </div>
                    <div className="edit-actions">
                      <button className="btn-save" onClick={() => handleSaveEdit(review.id)} disabled={saving}>
                        {saving ? 'Saving…' : 'Save'}
                      </button>
                      <button className="btn-cancel" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <Stars rating={review.rating} />
                    <div className="review-comment"><p>{review.comment}</p></div>
                    <div className="review-actions">
                      <button className="btn-edit" onClick={() => { setEditingId(review.id); setEditData({ rating: review.rating, comment: review.comment }); }}>
                        Edit
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(review.id)}>Delete</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="no-reviews-container">
          <div className="empty-state">
            <p className="empty-icon">📝</p>
            <h2>No Reviews Yet</h2>
            <p>After completing a booking, you can leave a review for the service.</p>
            <button className="btn-browse-services" onClick={() => window.location.href = '/services'}>
              Browse Services
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReviews;
