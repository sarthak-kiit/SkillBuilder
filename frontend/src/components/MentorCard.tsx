import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MentorProfile } from '../types';

interface Props {
  mentor: MentorProfile;
}

function Stars({ rating }: { rating: number }) {
  return (
    <span>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: '#f5a623', fontSize: '0.85rem' }}>
          {i <= Math.round(rating) ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
}

export default function MentorCard({ mentor }: Props) {
  const navigate = useNavigate();
  const initials = mentor.fullName.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div className="sb-card">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div className="sb-avatar" style={{ flexShrink: 0 }}>{initials}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.15rem' }}>
            {mentor.fullName}
          </div>
          {mentor.headline && (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '0.3rem' }}>
              {mentor.headline}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Stars rating={mentor.averageRating} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
              {mentor.averageRating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '0.75rem' }}>
        <div style={{ textAlign: 'center' as const }}>
          <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1rem' }}>
            {mentor.totalSessions}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Sessions</div>
        </div>
        <div style={{ textAlign: 'center' as const }}>
          <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1rem' }}>
            {mentor.yearsOfExperience ?? '—'}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Yrs Exp</div>
        </div>
        <div style={{ textAlign: 'center' as const }}>
          <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1rem' }}>
            {mentor.totalReviews}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Reviews</div>
        </div>
      </div>

      {/* Skills */}
      <div style={{ marginBottom: '0.5rem' }}>
        {(mentor.skills ?? []).slice(0, 4).map(s => (
          <span key={s.skillName} className="sb-tag">{s.skillName}</span>
        ))}
        {(mentor.skills ?? []).length > 4 && (
          <span className="sb-tag">+{mentor.skills.length - 4}</span>
        )}
      </div>

      {/* Industries */}
      <div style={{ marginBottom: '0.75rem' }}>
        {(mentor.industries ?? []).map(i => (
          <span key={i} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.5rem' }}>
            🏢 {i}
          </span>
        ))}
      </div>

      <button className="btn-accent" style={{ width: '100%' }}
        onClick={() => navigate(`/mentors/${mentor.id}`)}>
        View Profile &amp; Book
      </button>
    </div>
  );
}