import React, { useEffect, useState } from 'react';
import { useTechnician } from '../context/useTechnician';
import type { Technician } from '../context/TechnicianContext';
import reviewService from '../services/api/reviewService';
import './TechnicianPicker.css';

type TechFull = Technician & {
  serviceTypes?: string;
  experience?: string | number;
  address?: string;
};

type TechnicianReview = {
  id: number;
  rating: number;
  comment: string;
  userName?: string;
  serviceName?: string;
  technicianId?: number;
  technicianName?: string;
  bookingId?: number;
};

interface Props {
  onSelect: (t: Technician | null) => void;
  selected: Technician | null;
  serviceIds?: number[];
}

const TechnicianPicker: React.FC<Props> = ({ onSelect, selected, serviceIds = [] }) => {
  const { technicians, loading, error, fetchTechnicians } = useTechnician();
  const [viewingTech, setViewingTech] = useState<TechFull | null>(null);
  const [techReviews, setTechReviews] = useState<TechnicianReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const serviceIdsKey = serviceIds.join(',');

  useEffect(() => {
    fetchTechnicians();
  }, [fetchTechnicians]);

  useEffect(() => {
    if (!viewingTech) {
      setTechReviews([]);
      return;
    }

    if (serviceIds.length === 0) {
      setTechReviews([]);
      return;
    }

    let cancelled = false;

    (async () => {
      setReviewsLoading(true);
      try {
        const results = await Promise.all(serviceIds.map(serviceId => reviewService.getByService(serviceId)));
        const flattened = results
          .filter(res => res.success && Array.isArray(res.data))
          .flatMap(res => res.data as TechnicianReview[])
          .filter(review =>
            review.technicianId === viewingTech.id ||
            review.technicianName === viewingTech.name
          );

        if (!cancelled) {
          setTechReviews(flattened);
        }
      } catch {
        if (!cancelled) setTechReviews([]);
      } finally {
        if (!cancelled) setReviewsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [viewingTech, serviceIdsKey]);

  const handleSelectFromModal = (t: TechFull) => {
    onSelect(t);
    setViewingTech(null);
  };

  const averageRating = techReviews.length
    ? (techReviews.reduce((sum, review) => sum + review.rating, 0) / techReviews.length).toFixed(1)
    : '0.0';

  const renderStars = (rating: number) => (
    <span className="tp-rating-stars" aria-label={`Rating ${rating} out of 5`}>
      {'★★★★★'.split('').map((star, index) => (
        <span key={index} className={index < Math.round(rating) ? 'tp-star-filled' : 'tp-star-empty'}>{star}</span>
      ))}
    </span>
  );

  if (loading) {
    return (
      <div className="tp-loading">
        <div className="tp-spinner" />
        <p>Loading available technicians...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tp-error">
        <p>
          Could not load technicians.{' '}
          <button onClick={fetchTechnicians}>Retry</button>
        </p>
      </div>
    );
  }

  if (technicians.length === 0) {
    return (
      <div className="tp-empty">
        <p>No technicians available right now.</p>
      </div>
    );
  }

  return (
    <>
      <div className="tp-wrapper">
        <h3 className="tp-heading">Choose Technician</h3>
        <p className="tp-sub">Select a technician for your booking.</p>

        <div className="tp-grid">
          {(technicians as TechFull[]).map((t) => {
            const isSelected = selected?.id === t.id;

            return (
              <div
                key={t.id}
                className={`tp-card ${isSelected ? 'tp-card-selected' : ''}`}
              >
                {isSelected && <span className="tp-you">YOU</span>}

                <div className="tp-card-top">
                  <div className="tp-avatar">
                    {t.name?.charAt(0).toUpperCase() || 'T'}
                  </div>

                  <div className="tp-person">
                    <p className="tp-name">{t.name}</p>
                    <p className="tp-email">{t.email || 'No email available'}</p>
                  </div>
                </div>

                <div className="tp-card-summary">
                  <div>
                    <p className="tp-label">PHONE</p>
                    <p className="tp-value">{t.phone || '-'}</p>
                  </div>

                  <div>
                    <p className="tp-label">STATUS</p>
                    <p className="tp-status">ACTIVE</p>
                  </div>
                </div>

                <button
                  className="tp-details-btn"
                  type="button"
                  onClick={() => setViewingTech(t)}
                >
                  Click to view full details →
                </button>
              </div>
            );
          })}
        </div>

        {selected && (
          <p className="tp-selected-msg">
            You selected <strong>{selected.name}</strong>.
            <button className="tp-clear" onClick={() => onSelect(null)}>
              Clear
            </button>
          </p>
        )}
      </div>

      {viewingTech && (
        <div className="tp-modal-overlay" onClick={() => setViewingTech(null)}>
          <div className="tp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tp-modal-header">
              <h2>Technician Details</h2>
              <button onClick={() => setViewingTech(null)}>×</button>
            </div>

            <div className="tp-modal-body">
              <div className="tp-profile">
                <div className="tp-profile-avatar">
                  {viewingTech.name?.charAt(0).toUpperCase() || 'T'}
                </div>

                <div>
                  <h3>{viewingTech.name}</h3>
                  <p>{viewingTech.email || 'No email available'}</p>
                  <span>ACTIVE</span>
                </div>
              </div>

              <div className="tp-section">
                <p className="tp-section-title">Contact Information</p>

                <div className="tp-info-grid">
                  <div>
                    <p className="tp-label">PHONE</p>
                    <p className="tp-value">{viewingTech.phone || '-'}</p>
                  </div>

                  <div>
                    <p className="tp-label">EMAIL</p>
                    <p className="tp-value tp-email">
                      {viewingTech.email || '-'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="tp-section">
                <p className="tp-section-title">Professional Details</p>

                <div className="tp-info-grid">
                  <div>
                    <p className="tp-label">SERVICE TYPES</p>
                    <p className="tp-green">{viewingTech.serviceTypes || '-'}</p>
                  </div>

                  <div>
                    <p className="tp-label">EXPERIENCE</p>
                    <p className="tp-value">
                      {viewingTech.experience ? `${viewingTech.experience} years` : '-'}
                    </p>
                  </div>

                  <div className="tp-full">
                    <p className="tp-label">ADDRESS</p>
                    <p className="tp-value">{viewingTech.address || '-'}</p>
                  </div>
                </div>
              </div>

              <div className="tp-section">
                <p className="tp-section-title">Average Rating & Reviews</p>

                {reviewsLoading ? (
                  <p className="tp-loading-text">Loading reviews...</p>
                ) : (
                  <>
                    <div className="tp-rating-summary">
                      <div>
                        <p className="tp-label">AVERAGE</p>
                        <p className="tp-average-rating">{averageRating} / 5</p>
                      </div>
                      <div>
                        <p className="tp-label">REVIEWS</p>
                        <p className="tp-average-rating">{techReviews.length}</p>
                      </div>
                    </div>

                    {techReviews.length > 0 ? (
                      <div className="tp-review-list">
                        {techReviews.slice(0, 3).map(review => (
                          <div key={review.id} className="tp-review-card">
                            <div className="tp-review-top">
                              <div>
                                <p className="tp-review-user">{review.userName || 'Customer'}</p>
                                <p className="tp-review-service">{review.serviceName || 'Service Review'}</p>
                              </div>
                              <div className="tp-review-stars">{renderStars(review.rating)}</div>
                            </div>
                            <p className="tp-review-comment">{review.comment}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="tp-loading-text">No reviews yet for this technician.</p>
                    )}
                  </>
                )}
              </div>

              <div className="tp-modal-actions">
                <button
                  className={`tp-select-btn ${
                    selected?.id === viewingTech.id ? 'tp-select-btn-selected' : ''
                  }`}
                  onClick={() => handleSelectFromModal(viewingTech)}
                >
                  {selected?.id === viewingTech.id
                    ? 'Already Selected'
                    : `Select ${viewingTech.name}`}
                </button>

                <button className="tp-close-btn" onClick={() => setViewingTech(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TechnicianPicker;
