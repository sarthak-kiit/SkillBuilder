import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMentorById, getReviewsForMentor, bookSession, addFavorite, removeFavorite, getFavorites, respondToReview } from '../services/api';
import { MentorProfile, ReviewDTO } from '../types';
import { useAuth } from '../context/AuthContext';
import ReportModal from '../components/ReportModal';

function Stars({ rating, size = '0.9rem' }: { rating: number; size?: string }) {
  return (
    <span>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: '#f5a623', fontSize: size }}>
          {i <= Math.round(rating) ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
}

function BookingModal({ mentor, onClose, onSuccess }: {
  mentor: MentorProfile; onClose: () => void; onSuccess: () => void;
}) {
  const { user } = useAuth();
  const [form, setForm] = useState({ scheduledAt: '', durationMinutes: 60, agenda: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().slice(0, 16);

  const handleBook = async () => {
    if (!form.scheduledAt) { setError('Please select a date and time'); return; }
    setLoading(true); setError('');
    try {
      await bookSession(user!.userId, {
        mentorId: mentor.userId,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        durationMinutes: form.durationMinutes,
        agenda: form.agenda
      });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="sb-modal-overlay" onClick={onClose}>
      <div className="sb-modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', margin: 0 }}>
              Book with {mentor.fullName}
            </h3>
            {mentor.headline && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>
                {mentor.headline}
              </p>
            )}
          </div>
          <button className="btn-ghost" onClick={onClose} style={{ padding: '0.3rem 0.7rem' }}>✕</button>
        </div>

        {error && (
          <div className="sb-alert sb-alert-error" style={{ marginBottom: '1rem' }}>⚠️ {error}</div>
        )}

        <div className="mb-3">
          <label className="sb-label">Select Date & Time</label>
          <input className="sb-input" type="datetime-local" min={minDateStr}
            value={form.scheduledAt}
            onChange={e => setForm({ ...form, scheduledAt: e.target.value })} />
        </div>

        <div className="mb-3">
          <label className="sb-label">Session Duration</label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {[30, 45, 60].map(d => (
              <button key={d} type="button"
                onClick={() => setForm({ ...form, durationMinutes: d })}
                style={{
                  flex: 1, padding: '0.6rem', borderRadius: 10, cursor: 'pointer',
                  fontWeight: 600, fontSize: '0.9rem',
                  border: form.durationMinutes === d ? '2px solid var(--accent)' : '2px solid var(--border)',
                  background: form.durationMinutes === d ? 'rgba(233,69,96,0.1)' : 'transparent',
                  color: form.durationMinutes === d ? 'var(--accent)' : 'var(--text-muted)',
                }}>
                {d} min
              </button>
            ))}
          </div>
        </div>

        {/* Availability hint */}
        {mentor.availabilities?.length > 0 && (
          <div style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '0.75rem', marginBottom: '1rem'
          }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>
              MENTOR AVAILABLE ON
            </div>
            {mentor.availabilities.map((a, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <span style={{ fontWeight: 600 }}>{a.dayOfWeek}</span>
                <span>{a.startTime} – {a.endTime} {a.timezone}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mb-4">
          <label className="sb-label">Session Agenda (optional)</label>
          <textarea className="sb-input" rows={3}
            placeholder="What topics would you like to cover? e.g. Spring Boot microservices..."
            value={form.agenda}
            onChange={e => setForm({ ...form, agenda: e.target.value })}
            style={{ resize: 'vertical' }} />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button className="btn-accent" onClick={handleBook} disabled={loading} style={{ flex: 2 }}>
            {loading ? 'Booking…' : '✓ Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}

// US19: Response option beneath each review, labeled as mentor, editable within 48hrs
function MentorResponseSection({ review, onResponseSaved }: {
  review: ReviewDTO;
  onResponseSaved: (updated: ReviewDTO) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(review.mentorResponse || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // US19 SRS: "Mentor can edit response within 48 hours of posting"
  const withinWindow = !review.mentorResponse ||
    (new Date().getTime() - new Date(review.createdAt).getTime()) < 48 * 60 * 60 * 1000;

  if (!withinWindow && !review.mentorResponse) return null;
  if (!withinWindow && review.mentorResponse) return null; // already shown above

  const handleSave = async () => {
    if (!text.trim()) { setError('Please provide a response'); return; }
    setSaving(true);
    try {
      const updated = await respondToReview(review.id, text.trim());
      onResponseSaved(updated);
      setEditing(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save response');
    } finally { setSaving(false); }
  };

  if (!editing && !review.mentorResponse) {
    return (
      <button className="btn-ghost"
        style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem', marginTop: '0.5rem' }}
        onClick={() => setEditing(true)}>
        Reply to review
      </button>
    );
  }

  if (!editing && review.mentorResponse) {
    return (
      <button className="btn-ghost"
        style={{ fontSize: '0.78rem', padding: '0.25rem 0.7rem', marginTop: '0.4rem' }}
        onClick={() => { setText(review.mentorResponse || ''); setEditing(true); }}>
        Edit reply
      </button>
    );
  }

  return (
    <div style={{ marginTop: '0.75rem' }}>
      {error && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginBottom: '0.4rem' }}>{error}</p>}
      <textarea className="sb-input" rows={2}
        placeholder="Write your response as the mentor..."
        value={text} onChange={e => { setText(e.target.value); setError(''); }}
        style={{ resize: 'vertical', marginBottom: '0.5rem' }} />
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button className="btn-ghost" onClick={() => { setEditing(false); setError(''); }}
          style={{ fontSize: '0.8rem', padding: '0.3rem 0.7rem' }}>Cancel</button>
        <button className="btn-accent" onClick={handleSave} disabled={saving}
          style={{ fontSize: '0.8rem', padding: '0.3rem 0.9rem' }}>
          {saving ? 'Saving...' : 'Save Response'}
        </button>
      </div>
    </div>
  );
}

export default function MentorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mentor, setMentor] = useState<MentorProfile | null>(null);
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [favError, setFavError] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'experience' | 'reviews'>('overview');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      getMentorById(Number(id)),
      getReviewsForMentor(Number(id)).catch(() => [])
    ]).then(([m, r]) => {
      setMentor(m);
      setReviews(r);
      // Check if this mentor is already in the user's favourites
      if (user && user.role === 'MENTEE') {
        getFavorites(user.userId)
          .then((favList: MentorProfile[]) => {
            setIsFav(favList.some((fav: MentorProfile) => fav.userId === m.userId));
          })
          .catch(() => {});
      }
    }).finally(() => setLoading(false));
  }, [id, user]);

  const handleFav = async () => {
    if (!mentor || !user) return;
    setFavError('');
    try {
      if (isFav) {
        await removeFavorite(user.userId, mentor.userId);
        setIsFav(false);
      } else {
        await addFavorite(user.userId, mentor.userId);
        setIsFav(true);
      }
    } catch (err: any) {
      setFavError(err.response?.data?.message || 'Could not update favourites. Please try again.');
    }
  };

  if (loading) return <div className="sb-spinner"><div className="spinner" /></div>;
  if (!mentor) return (
    <div className="sb-page" style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '4rem' }}>
      <div style={{ fontSize: '3rem' }}>😕</div>
      <div style={{ fontSize: '1.2rem', marginTop: '1rem' }}>Mentor not found</div>
      <button className="btn-ghost" onClick={() => navigate('/mentors')} style={{ marginTop: '1rem' }}>
        ← Back to Mentors
      </button>
    </div>
  );

  const initials = mentor.fullName.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div className="sb-page" style={{ maxWidth: 900, margin: '0 auto' }}>

      {bookingSuccess && (
        <div className="sb-alert sb-alert-success" style={{ marginBottom: '1.5rem' }}>
          ✅ Session booked! The mentor will confirm shortly.
        </div>
      )}

      <button className="btn-ghost" onClick={() => navigate(-1)}
        style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}>
        ← Back
      </button>

      {/* Profile Header */}
      <div className="sb-card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="sb-avatar sb-avatar-lg" style={{ flexShrink: 0 }}>{initials}</div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.7rem', fontWeight: 700, marginBottom: '0.2rem' }}>
              {mentor.fullName}
            </h1>
            {mentor.headline && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                {mentor.headline}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Stars rating={mentor.averageRating} />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  {mentor.averageRating.toFixed(1)} ({mentor.totalReviews} reviews)
                </span>
              </span>
              {mentor.company && (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>🏢 {mentor.company}</span>
              )}
              {mentor.yearsOfExperience && (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>💼 {mentor.yearsOfExperience} yrs exp</span>
              )}
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>📅 {mentor.totalSessions} sessions</span>
            </div>
            <div>
              {(mentor.industries ?? []).map(i => (
                <span key={i} className="sb-tag">{i}</span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexShrink: 0, flexWrap: 'wrap', flexDirection: 'column', alignItems: 'flex-end' }}>
            {favError && (
              <div style={{ fontSize: '0.78rem', color: 'var(--danger)', maxWidth: 220, textAlign: 'right' }}>
                {favError}
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {user?.role === 'MENTEE' && (
              <>
                <button className="btn-ghost" onClick={handleFav} style={{ minWidth: 90 }}>
                  {isFav ? '❤️ Saved' : '🤍 Save'}
                </button>
                <button className="btn-accent" onClick={() => setShowBooking(true)} style={{ minWidth: 140 }}>
                  📅 Book Session
                </button>
              </>
            )}
            {/* US18 — Report button visible to all logged-in users */}
            <button
              onClick={() => setShowReport(true)}
              style={{
                padding: '0.5rem 0.9rem', borderRadius: 10, cursor: 'pointer',
                background: 'rgba(252,129,129,0.08)',
                border: '1px solid rgba(252,129,129,0.25)',
                color: '#fc8181', fontSize: '0.8rem', fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif",
              }}>
              🚩 Report
            </button>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <hr className="sb-divider" />
        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { label: 'Sessions', value: mentor.totalSessions },
            { label: 'Rating', value: mentor.averageRating.toFixed(1) },
            { label: 'Reviews', value: mentor.totalReviews },
            { label: 'Yrs Exp', value: mentor.yearsOfExperience ?? '—' },
          ].map(stat => (
            <div key={stat.label} style={{ textAlign: 'center', padding: '0.5rem 1rem' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent)' }}>{stat.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Professional Summary — US01 description field */}
        {mentor.professionalSummary && (
          <>
            <hr className="sb-divider" />
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, fontSize: '0.92rem' }}>
              {mentor.professionalSummary}
            </p>
          </>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        {(['overview', 'experience', 'reviews'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.5rem 1.2rem', borderRadius: 20, cursor: 'pointer',
              fontWeight: 600, fontSize: '0.85rem',
              border: activeTab === tab ? '2px solid var(--accent)' : '2px solid var(--border)',
              background: activeTab === tab ? 'rgba(233,69,96,0.1)' : 'transparent',
              color: activeTab === tab ? 'var(--accent)' : 'var(--text-muted)',
            }}>
            {tab === 'overview' ? '⚡ Skills & Availability'
              : tab === 'experience' ? '💼 Experience'
              : `⭐ Reviews (${reviews.length})`}
          </button>
        ))}
      </div>

      {/* Tab: Skills & Availability */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="sb-card">
            <h3 className="sb-section-title">Skills & Expertise</h3>
            {mentor.skills?.length > 0 ? (
              <>
                <div>
                  {mentor.skills.map(s => (
                    <span key={s.skillName}
                      className={`sb-tag skill-tag-${s.expertiseLevel?.toLowerCase()}`}
                      style={{ marginBottom: '0.3rem' }}>
                      {s.skillName}
                      <span style={{ opacity: 0.7, fontSize: '0.72rem' }}> · {s.expertiseLevel}</span>
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="sb-tag skill-tag-expert" style={{ fontSize: '0.7rem' }}>Expert</span>
                  <span className="sb-tag skill-tag-intermediate" style={{ fontSize: '0.7rem' }}>Intermediate</span>
                  <span className="sb-tag skill-tag-beginner" style={{ fontSize: '0.7rem' }}>Beginner</span>
                </div>
              </>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No skills listed yet.</p>}
          </div>

          <div className="sb-card">
            <h3 className="sb-section-title">Weekly Availability</h3>
            {mentor.availabilities?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {mentor.availabilities.map((a, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '0.5rem 0.75rem', borderRadius: 8,
                    background: 'rgba(233,69,96,0.05)', border: '1px solid rgba(233,69,96,0.15)'
                  }}>
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{a.dayOfWeek}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {a.startTime} – {a.endTime}
                      <span style={{ marginLeft: '0.3rem', fontSize: '0.72rem', opacity: 0.7 }}>{a.timezone}</span>
                    </span>
                    {a.recurring && (
                      <span style={{ fontSize: '0.7rem', color: 'var(--success)', fontWeight: 600 }}>↺ Weekly</span>
                    )}
                  </div>
                ))}
                {user?.role === 'MENTEE' && (
                  <button className="btn-accent" onClick={() => setShowBooking(true)}
                    style={{ width: '100%', marginTop: '0.5rem', padding: '0.6rem' }}>
                    Book a Slot
                  </button>
                )}
              </div>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No availability set yet.</p>}
          </div>
        </div>
      )}

      {/* Tab: Experience */}
      {activeTab === 'experience' && (
        <div className="sb-card">
          <h3 className="sb-section-title">Work Experience</h3>
          {mentor.workExperiences?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {mentor.workExperiences.map((w, i) => (
                <div key={i} style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '1rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.2rem' }}>{w.jobTitle}</div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.88rem' }}>{w.companyName}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {w.startDate?.slice(0, 7)} – {w.currentJob ? 'Present' : w.endDate?.slice(0, 7)}
                    </span>
                    {w.currentJob && (
                      <span style={{
                        fontSize: '0.72rem', background: 'rgba(72,187,120,0.15)',
                        color: 'var(--success)', border: '1px solid rgba(72,187,120,0.3)',
                        padding: '0.15rem 0.5rem', borderRadius: 20, fontWeight: 600
                      }}>Current</span>
                    )}
                  </div>
                  {w.description && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                      {w.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--text-muted)' }}>No work experience added yet.</p>}
        </div>
      )}

      {/* Tab: Reviews */}
      {activeTab === 'reviews' && (
        <div className="sb-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 className="sb-section-title" style={{ margin: 0 }}>Reviews ({reviews.length})</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {reviews.length > 0 && (
                <>
                  {/* US17 SRS: "Reviews can be sorted by date or rating" */}
                  <select
                    onChange={e => {
                      const val = e.target.value;
                      setReviews(prev => [...prev].sort((a, b) =>
                        val === 'rating'
                          ? b.rating - a.rating
                          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                      ));
                    }}
                    style={{
                      background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)',
                      borderRadius: 8, padding: '0.3rem 0.7rem', color: 'var(--text-muted)',
                      fontSize: '0.82rem', cursor: 'pointer', outline: 'none',
                    }}>
                    <option value="date">Sort by Date</option>
                    <option value="rating">Sort by Rating</option>
                  </select>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Stars rating={mentor.averageRating} size="1rem" />
                    <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{mentor.averageRating.toFixed(1)}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>/ 5</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {reviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💬</div>
              <div>No reviews yet. Be the first to review after a session!</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {reviews.map(r => (
                <div key={r.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div className="sb-avatar" style={{ width: 34, height: 34, fontSize: '0.82rem' }}>
                        {r.anonymous ? '?' : r.menteeName.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.menteeName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <Stars rating={r.rating} size="1rem" />
                  </div>
                  {r.comment && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '0.5rem' }}>
                      {r.comment}
                    </p>
                  )}
                  {r.mentorResponse && (
                    <div style={{
                      background: 'rgba(233,69,96,0.06)', border: '1px solid rgba(233,69,96,0.2)',
                      borderLeft: '3px solid var(--accent)', borderRadius: 10, padding: '0.7rem 0.9rem'
                    }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.25rem' }}>
                        MENTOR REPLY
                      </div>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                        {r.mentorResponse}
                      </p>
                    </div>
                  )}
                  {/* US19 SRS: "Response option appears beneath each review" — show for mentor */}
                  {user?.role === 'MENTOR' && user.userId === mentor.userId && (
                    <MentorResponseSection review={r} onResponseSaved={(updated) => {
                      setReviews(prev => prev.map(rv => rv.id === updated.id ? updated : rv));
                    }} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showBooking && (
        <BookingModal
          mentor={mentor}
          onClose={() => setShowBooking(false)}
          onSuccess={() => {
            setShowBooking(false);
            setBookingSuccess(true);
            setTimeout(() => setBookingSuccess(false), 5000);
          }}
        />
      )}

      {/* US18 — Report Modal */}
      {showReport && mentor && (
        <ReportModal
          reportedUserId={mentor.userId}
          reportedUserName={mentor.fullName}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
}