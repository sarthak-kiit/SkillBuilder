// pages/SessionsPage.tsx
import React, { useEffect, useState } from 'react';
import { getSessionsForUser, cancelSession, respondToSession, rejectSession, submitReview, rescheduleSession, completeSession } from '../services/api';
import { SessionDTO } from '../types';
import { useAuth } from '../context/AuthContext';
 
const STATUS_TABS = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED'];
 
// US11 SRS: "If rejecting, mentor can provide a reason from predefined options"
const REJECTION_REASONS = [
  'Schedule conflict',
  'Outside my expertise area',
  'Insufficient session details provided',
  'Already at full capacity',
  'Other',
];
 
// US11 — Reject modal with predefined reasons
function RejectModal({ session, onClose, onConfirm }: {
  session: SessionDTO;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [selectedReason, setSelectedReason] = useState('');
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--primary-light)', border: '1px solid var(--border)',
        borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 460,
      }}>
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.4rem' }}>
          Reject Session Request
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
          with {session.menteeName} — {new Date(session.scheduledAt).toLocaleString()}
        </p>
 
        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase', display: 'block', marginBottom: '0.6rem' }}>
          Select a reason *
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {REJECTION_REASONS.map(r => (
            <button key={r} type="button" onClick={() => setSelectedReason(r)}
              style={{
                padding: '0.6rem 1rem', borderRadius: 10, cursor: 'pointer',
                textAlign: 'left', fontSize: '0.88rem',
                background: selectedReason === r ? 'rgba(233,69,96,0.1)' : 'rgba(255,255,255,0.03)',
                border: selectedReason === r ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                color: selectedReason === r ? 'var(--accent)' : 'var(--text-muted)',
                fontFamily: 'DM Sans, sans-serif',
              }}>
              {r}
            </button>
          ))}
        </div>
 
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button className="btn-accent" disabled={!selectedReason}
            onClick={() => onConfirm(selectedReason)}
            style={{ flex: 2, opacity: selectedReason ? 1 : 0.5, cursor: selectedReason ? 'pointer' : 'not-allowed' }}>
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
}
 
// US15 — Review prompt after completed session
function ReviewModal({ session, onClose, onSubmit }: {
  session: SessionDTO;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
 
  const handleSubmit = async () => {
    if (rating === 0) { setError('Please select a star rating'); return; }
    setLoading(true);
    try {
      await submitReview({
        menteeId: user!.userId,
        sessionId: session.id,
        rating,
        comment: comment.trim() || undefined,
        anonymous,
      });
      onSubmit();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    } finally { setLoading(false); }
  };
 
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--primary-light)', border: '1px solid var(--border)',
        borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 480,
      }}>
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>
          Rate your session
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          with {session.mentorName}
        </p>
 
        {error && (
          <div style={{ padding: '0.65rem 1rem', borderRadius: 10, marginBottom: '1rem',
            background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)',
            color: 'var(--danger)', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}
 
        {/* US15: 5-star rating */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase', display: 'block', marginBottom: '0.6rem' }}>
            Overall Rating *
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[1,2,3,4,5].map(star => (
              <span key={star} onClick={() => setRating(star)}
                style={{ fontSize: '2rem', cursor: 'pointer', color: star <= rating ? 'var(--gold)' : 'var(--border)', transition: 'color 0.15s' }}>
                ★
              </span>
            ))}
          </div>
        </div>
 
        {/* US15: text field for detailed feedback */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>
            Comments (optional)
          </label>
          <textarea rows={3} className="sb-input"
            placeholder="Share your experience..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            style={{ resize: 'vertical' }} />
        </div>
 
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <input type="checkbox" id="anon" checked={anonymous}
            onChange={e => setAnonymous(e.target.checked)}
            style={{ width: 16, height: 16, cursor: 'pointer' }} />
          <label htmlFor="anon" style={{ fontSize: '0.88rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
            Submit anonymously
          </label>
        </div>
 
        {/* US15: mentee can skip with option to complete later */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-ghost" onClick={onClose} style={{ flex: 1, fontSize: '0.85rem' }}>
            Skip for now
          </button>
          <button className="btn-accent" onClick={handleSubmit} disabled={loading || rating === 0}
            style={{ flex: 2, opacity: loading || rating === 0 ? 0.6 : 1, cursor: loading || rating === 0 ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </div>
    </div>
  );
}
 
// US12 — Reschedule modal
// SRS: "Reschedule option is available up to 24 hours before session"
// SRS: "Original booking is only canceled when new time is confirmed"
function RescheduleModal({ session, onClose, onSuccess }: {
  session: SessionDTO;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateStr = tomorrow.toISOString().slice(0, 16);
 
  const [newDate,     setNewDate]     = useState('');
  const [newDuration, setNewDuration] = useState(session.durationMinutes);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
 
  const handleConfirm = async () => {
    if (!newDate) { setError('Please select a new date and time'); return; }
    const selected = new Date(newDate);
    const now = new Date();
    const hoursUntil = (selected.getTime() - now.getTime()) / (1000 * 60 * 60);
    // SRS: "Reschedule option available up to 24 hours before"
    if (hoursUntil < 24) {
      setError('New time must be at least 24 hours from now');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await rescheduleSession(session.id, {
        mentorId:        session.mentorId,
        scheduledAt:     new Date(newDate).toISOString(),
        durationMinutes: newDuration,
      });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Reschedule failed. Please try again.');
    } finally { setLoading(false); }
  };
 
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--primary-light)', border: '1px solid var(--border)',
        borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 480,
        fontFamily: "'DM Sans', sans-serif",
      }}>
 
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '1.25rem', fontWeight: 700, color: '#f0f0f0', marginBottom: '0.3rem',
            }}>
              📅 Reschedule Session
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.83rem' }}>
              with {session.mentorName}
            </p>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8, padding: '0.3rem 0.7rem', cursor: 'pointer',
            color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem',
          }}>✕</button>
        </div>
 
        {/* Current session info */}
        <div style={{
          padding: '0.85rem 1rem', borderRadius: 12, marginBottom: '1.5rem',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
            Current Booking
          </p>
          <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f0f0f0', marginBottom: '0.2rem' }}>
            {new Date(session.scheduledAt).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
          </p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            ⏱ {session.durationMinutes} minutes
            {session.agenda && <> · 📋 {session.agenda}</>}
          </p>
        </div>
 
        {/* 24-hour rule notice */}
        <div style={{
          display: 'flex', gap: '0.6rem', alignItems: 'flex-start',
          padding: '0.75rem 0.9rem', borderRadius: 10, marginBottom: '1.25rem',
          background: 'rgba(245,166,35,0.07)',
          border: '1px solid rgba(245,166,35,0.2)',
        }}>
          <span style={{ fontSize: '0.85rem', flexShrink: 0 }}>ℹ️</span>
          <p style={{ fontSize: '0.8rem', color: 'rgba(245,166,35,0.85)', lineHeight: 1.5, margin: 0 }}>
            Rescheduling is allowed up to 24 hours before the original session. The original booking is only cancelled once you confirm the new time.
          </p>
        </div>
 
        {/* Error */}
        {error && (
          <div style={{
            padding: '0.7rem 1rem', borderRadius: 10, marginBottom: '1.1rem',
            background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)',
            color: 'var(--danger)', fontSize: '0.85rem',
          }}>
            ⚠️ {error}
          </div>
        )}
 
        {/* New date picker */}
        <div style={{ marginBottom: '1.1rem' }}>
          <label style={{
            display: 'block', fontSize: '0.75rem', fontWeight: 700,
            color: 'rgba(255,255,255,0.45)', letterSpacing: '0.5px',
            textTransform: 'uppercase', marginBottom: '0.45rem',
          }}>
            New Date & Time *
          </label>
          <input
            type="datetime-local"
            min={minDateStr}
            value={newDate}
            onChange={e => { setNewDate(e.target.value); setError(''); }}
            className="sb-input"
            style={{ fontSize: '0.9rem' }}
          />
        </div>
 
        {/* Duration selector */}
        <div style={{ marginBottom: '1.75rem' }}>
          <label style={{
            display: 'block', fontSize: '0.75rem', fontWeight: 700,
            color: 'rgba(255,255,255,0.45)', letterSpacing: '0.5px',
            textTransform: 'uppercase', marginBottom: '0.45rem',
          }}>
            Session Duration
          </label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {[30, 45, 60].map(d => (
              <button key={d} type="button"
                onClick={() => setNewDuration(d)}
                style={{
                  flex: 1, padding: '0.6rem', borderRadius: 10, cursor: 'pointer',
                  fontWeight: 600, fontSize: '0.88rem',
                  fontFamily: "'DM Sans', sans-serif",
                  border: newDuration === d ? '2px solid var(--accent)' : '1px solid var(--border)',
                  background: newDuration === d ? 'rgba(233,69,96,0.1)' : 'rgba(255,255,255,0.03)',
                  color: newDuration === d ? 'var(--accent)' : 'var(--text-muted)',
                  transition: 'all 0.15s',
                }}>
                {d} min
              </button>
            ))}
          </div>
        </div>
 
        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-ghost" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading || !newDate}
            className="btn-accent"
            style={{
              flex: 2,
              opacity: loading || !newDate ? 0.55 : 1,
              cursor: loading || !newDate ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            }}>
            {loading ? (
              <>
                <span style={{
                  width: 14, height: 14,
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: 'white', borderRadius: '50%',
                  display: 'inline-block', animation: 'spin 0.7s linear infinite',
                }} />
                Rescheduling...
              </>
            ) : '📅 Confirm New Time'}
          </button>
        </div>
 
      </div>
    </div>
  );
}
 
export default function SessionsPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionDTO[]>([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  // US11: reject modal state
  const [rejectTarget,    setRejectTarget]    = useState<SessionDTO | null>(null);
  // US12: reschedule modal state
  const [rescheduleTarget, setRescheduleTarget] = useState<SessionDTO | null>(null);
  // US15: review prompt state
  const [reviewTarget,    setReviewTarget]    = useState<SessionDTO | null>(null);
 
  const load = () => {
    if (!user) return;
    setLoading(true);
    getSessionsForUser(user.userId)
      .then(setSessions)
      .finally(() => setLoading(false));
  };
 
  useEffect(load, [user]);
 
  const displayed = activeTab === 'ALL' ? sessions : sessions.filter(s => s.status === activeTab);
 
  // US15 — mentor marks session as completed after it ends
  const handleComplete = async (s: SessionDTO) => {
    if (!window.confirm('Mark this session as completed? The mentee will be prompted to leave a review.')) return;
    setActionLoading(s.id);
    try {
      await completeSession(s.id, user!.userId);
      setMessage('Session marked as completed! The mentee can now leave a review.');
      load();
    } catch (e: any) {
      setMessage(e.response?.data?.message || 'Failed to complete session');
    } finally { setActionLoading(null); setTimeout(() => setMessage(''), 5000); }
  };
 
  const handleCancel = async (s: SessionDTO) => {
    // US13: cancellation requires confirmation to prevent accidental clicks
    if (!window.confirm('Are you sure you want to cancel this session?')) return;
    setActionLoading(s.id);
    try {
      await cancelSession(s.id, user!.userId);
      setMessage('Session cancelled.'); load();
    } catch (e: any) {
      setMessage(e.response?.data?.message || 'Failed to cancel');
    } finally { setActionLoading(null); setTimeout(() => setMessage(''), 4000); }
  };
 
  const handleAccept = async (s: SessionDTO) => {
    setActionLoading(s.id);
    try {
      await respondToSession(s.id, user!.userId, true);
      setMessage('Session confirmed!'); load();
    } catch (e: any) {
      setMessage(e.response?.data?.message || 'Action failed');
    } finally { setActionLoading(null); setTimeout(() => setMessage(''), 4000); }
  };
 
  // US11: reject with predefined reason
  const handleRejectConfirm = async (reason: string) => {
    if (!rejectTarget) return;
    setActionLoading(rejectTarget.id);
    try {
      await rejectSession(rejectTarget.id, reason);
      setMessage('Session rejected.'); load();
    } catch (e: any) {
      setMessage(e.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
      setRejectTarget(null);
      setTimeout(() => setMessage(''), 4000);
    }
  };
 
  return (
    <div className="sb-page">
      <h1 className="sb-page-title" style={{ marginBottom: '0.25rem' }}>My Sessions</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{sessions.length} total sessions</p>
 
      {message && <div className="sb-alert sb-alert-success">{message}</div>}
 
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {STATUS_TABS.map(tab => {
          const count = tab === 'ALL' ? sessions.length : sessions.filter(s => s.status === tab).length;
          return (
            <button key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.4rem 1rem', borderRadius: 20, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                border: activeTab === tab ? '2px solid var(--accent)' : '2px solid var(--border)',
                background: activeTab === tab ? 'rgba(233,69,96,0.1)' : 'transparent',
                color: activeTab === tab ? 'var(--accent)' : 'var(--text-muted)',
              }}>
              {tab} {count > 0 && <span style={{ opacity: 0.7 }}>({count})</span>}
            </button>
          );
        })}
      </div>
 
      {loading ? (
        <div className="sb-spinner"><div className="spinner" /></div>
      ) : displayed.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>No {activeTab !== 'ALL' ? activeTab.toLowerCase() : ''} sessions</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {displayed.map(s => (
            <div key={s.id} className="sb-card">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flex: 1, minWidth: 200 }}>
                  <div className="sb-avatar">
                    {(user?.role === 'MENTEE' ? s.mentorName : s.menteeName).charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      {user?.role === 'MENTEE' ? s.mentorName : s.menteeName}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {user?.role === 'MENTEE' ? 'Mentor' : 'Mentee'}
                    </div>
                  </div>
                </div>
 
                <div style={{ flex: 2, minWidth: 200 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                    📅 {new Date(s.scheduledAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '0.25rem' }}>
                    ⏱ {s.durationMinutes} minutes
                  </div>
                  {s.agenda && <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>📋 {s.agenda}</div>}
                  {s.rejectionReason && (
                    <div style={{ color: 'var(--danger)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                      Reason: {s.rejectionReason}
                    </div>
                  )}
                </div>
 
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                  <span className={`status-${s.status.toLowerCase()}`}>{s.status}</span>
 
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {/* US11: Accept button */}
                    {user?.role === 'MENTOR' && s.status === 'PENDING' && (
                      <>
                        <button className="btn-accent"
                          style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}
                          disabled={actionLoading === s.id}
                          onClick={() => handleAccept(s)}>
                          ✓ Accept
                        </button>
                        {/* US11: Reject opens modal with predefined reasons */}
                        <button className="btn-ghost"
                          style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}
                          disabled={actionLoading === s.id}
                          onClick={() => setRejectTarget(s)}>
                          ✕ Reject
                        </button>
                      </>
                    )}
 
                    {/* US15: Mentor marks CONFIRMED session as completed after it ends */}
                    {user?.role === 'MENTOR' && s.status === 'CONFIRMED' && (
                      <button className="btn-accent"
                        style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem', background: '#48bb78', borderColor: '#48bb78' }}
                        disabled={actionLoading === s.id}
                        onClick={() => handleComplete(s)}>
                        ✓ Mark Complete
                      </button>
                    )}
 
                    {/* US15: Review prompt for mentee on COMPLETED sessions */}
                    {user?.role === 'MENTEE' && s.status === 'COMPLETED' && (
                      <button className="btn-outline-accent"
                        style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}
                        onClick={() => setReviewTarget(s)}>
                        ⭐ Leave Review
                      </button>
                    )}
 
                    {/* US12: Reschedule — available for MENTEE on PENDING or CONFIRMED sessions */}
                    {user?.role === 'MENTEE' && ['PENDING', 'CONFIRMED'].includes(s.status) && (
                      <button className="btn-ghost"
                        style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem', color: '#63b3ed', borderColor: '#63b3ed' }}
                        disabled={actionLoading === s.id}
                        onClick={() => setRescheduleTarget(s)}>
                        🔄 Reschedule
                      </button>
                    )}
 
                    {/* US13: Cancel for active sessions */}
                    {['PENDING', 'CONFIRMED'].includes(s.status) && (
                      <button className="btn-ghost"
                        style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                        disabled={actionLoading === s.id}
                        onClick={() => handleCancel(s)}>
                        {actionLoading === s.id ? '…' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
 
      {/* US11: Reject modal with predefined reasons */}
      {rejectTarget && (
        <RejectModal
          session={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleRejectConfirm}
        />
      )}
 
      {/* US12: Reschedule modal */}
      {rescheduleTarget && (
        <RescheduleModal
          session={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onSuccess={() => {
            setRescheduleTarget(null);
            setMessage('Session rescheduled successfully!');
            load();
            setTimeout(() => setMessage(''), 4000);
          }}
        />
      )}
 
      {/* US15: Review modal for completed sessions */}
      {reviewTarget && (
        <ReviewModal
          session={reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSubmit={() => {
            setReviewTarget(null);
            setMessage('Review submitted successfully!');
            load();
            setTimeout(() => setMessage(''), 4000);
          }}
        />
      )}
    </div>
  );
} 