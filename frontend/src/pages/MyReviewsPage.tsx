import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getReviewsForMentor, getMentorByUserId, respondToReview } from '../services/api';
import { ReviewDTO } from '../types';
 
function Stars({ rating }: { rating: number }) {
  return (
    <span>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: '#f5a623', fontSize: '1rem' }}>
          {i <= rating ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
}
 
function RatingBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((count / total) * 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', width: 32, textAlign: 'right' }}>
        {label}
      </span>
      <div style={{
        flex: 1, height: 8, borderRadius: 4,
        background: 'rgba(255,255,255,0.08)'
      }}>
        <div style={{
          width: `${pct}%`, height: '100%', borderRadius: 4,
          background: 'var(--accent)', transition: 'width 0.5s ease'
        }} />
      </div>
      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', width: 24 }}>{count}</span>
    </div>
  );
}
 
export default function MyReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
 
  // respond to review state
  const [respondingId, setRespondingId] = useState<number | null>(null);
  const [responseText, setResponseText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [respondError, setRespondError] = useState('');
 
  useEffect(() => {
    if (!user) return;
    // GET /reviews/mentor/{mentorId} — uses userId as mentorId
    // (backend ReviewService.getReviewsForMentor takes userId, not profileId)
    getReviewsForMentor(user.userId)
      .then((data: ReviewDTO[]) => {
        // US16: listed chronologically — most recent first
        const sorted = [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setReviews(sorted);
      })
      .catch(() => setError('Failed to load reviews.'))
      .finally(() => setLoading(false));
  }, [user]);
 
  // US16: aggregate rating score
  const totalReviews = reviews.length;
  const avgRating = totalReviews === 0
    ? 0
    : reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;
 
  // rating breakdown counts
  const ratingCounts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length
  }));
 
  const handleRespond = async (reviewId: number) => {
    if (!responseText.trim()) return;
    setSubmitting(true);
    setRespondError('');
    try {
      const updated = await respondToReview(reviewId, responseText.trim());
      setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, mentorResponse: updated.mentorResponse } : r));
      setRespondingId(null);
      setResponseText('');
    } catch (err: any) {
      setRespondError(err.response?.data?.message || 'Failed to submit response.');
    } finally {
      setSubmitting(false);
    }
  };
 
  if (loading) return <div className="sb-spinner"><div className="spinner" /></div>;
 
  return (
    <div className="sb-page">
 
      {/* Page header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.3rem' }}>
          My Feedback Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Private — only visible to you
        </p>
      </div>
 
      {error && (
        <div style={{
          background: 'rgba(229,62,62,0.1)', border: '1px solid rgba(229,62,62,0.3)',
          borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.5rem',
          color: 'var(--danger)', fontSize: '0.88rem'
        }}>
          {error}
        </div>
      )}
 
      {/* US16: Aggregate rating score */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'auto 1fr',
        gap: '2rem', alignItems: 'center',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid var(--border)',
        borderRadius: 16, padding: '1.5rem 2rem',
        marginBottom: '2rem', flexWrap: 'wrap'
      }}>
        {/* Big rating number */}
        <div style={{ textAlign: 'center', minWidth: 120 }}>
          <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>
            {totalReviews === 0 ? '—' : avgRating.toFixed(1)}
          </div>
          <Stars rating={Math.round(avgRating)} />
          <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem' }}>
            {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
          </div>
        </div>
 
        {/* Rating breakdown bars */}
        <div style={{ minWidth: 200 }}>
          {ratingCounts.map(({ star, count }) => (
            <RatingBar
              key={star}
              label={`${star} ★`}
              count={count}
              total={totalReviews}
            />
          ))}
        </div>
      </div>
 
      {/* US16: Individual session reviews listed chronologically */}
      {totalReviews === 0 ? (
        <div style={{
          textAlign: 'center', padding: '3rem 1rem',
          border: '1px dashed var(--border)', borderRadius: 12,
          color: 'var(--text-muted)'
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>💬</div>
          <p style={{ fontWeight: 600, marginBottom: '0.4rem' }}>No reviews yet</p>
          <p style={{ fontSize: '0.85rem' }}>
            Reviews will appear here after mentees complete their sessions with you.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reviews.map(review => (
            <div key={review.id} className="sb-card" style={{ padding: '1.25rem 1.5rem' }}>
 
              {/* Review header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="sb-avatar" style={{ width: 36, height: 36, fontSize: '0.85rem' }}>
                    {review.anonymous ? '?' : review.menteeName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                      {review.anonymous ? 'Anonymous' : review.menteeName}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(review.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
                <Stars rating={review.rating} />
              </div>
 
              {/* Review comment */}
              {review.comment && (
                <p style={{
                  fontSize: '0.9rem', lineHeight: 1.6,
                  color: 'var(--text-main)', marginBottom: '0.75rem'
                }}>
                  "{review.comment}"
                </p>
              )}
 
              {/* US19: existing mentor response */}
              {review.mentorResponse && (
                <div style={{
                  background: 'rgba(233,69,96,0.07)',
                  border: '1px solid rgba(233,69,96,0.2)',
                  borderRadius: 10, padding: '0.75rem 1rem',
                  marginBottom: '0.75rem'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, marginBottom: '0.3rem' }}>
                    Your response
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {review.mentorResponse}
                  </p>
                </div>
              )}
 
              {/* Respond button — only if no response yet */}
              {!review.mentorResponse && respondingId !== review.id && (
                <button
                  onClick={() => { setRespondingId(review.id); setResponseText(''); setRespondError(''); }}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    borderRadius: 8, padding: '0.35rem 0.85rem',
                    color: 'var(--text-muted)', fontSize: '0.8rem',
                    cursor: 'pointer', fontWeight: 500
                  }}>
                  ↩ Respond
                </button>
              )}
 
              {/* Respond inline form */}
              {respondingId === review.id && (
                <div style={{ marginTop: '0.5rem' }}>
                  <textarea
                    value={responseText}
                    onChange={e => setResponseText(e.target.value)}
                    placeholder="Write your response..."
                    rows={3}
                    style={{
                      width: '100%', borderRadius: 10,
                      padding: '0.65rem 0.85rem',
                      background: 'rgba(255,255,255,0.07)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-main)', fontSize: '0.88rem',
                      resize: 'vertical', fontFamily: 'inherit', marginBottom: '0.5rem'
                    }}
                  />
                  {respondError && (
                    <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                      {respondError}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleRespond(review.id)}
                      disabled={submitting || !responseText.trim()}
                      className="btn-accent"
                      style={{ fontSize: '0.82rem', padding: '0.4rem 1rem', opacity: submitting ? 0.7 : 1 }}>
                      {submitting ? 'Submitting...' : 'Submit Response'}
                    </button>
                    <button
                      onClick={() => { setRespondingId(null); setResponseText(''); setRespondError(''); }}
                      className="btn-ghost"
                      style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem' }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}