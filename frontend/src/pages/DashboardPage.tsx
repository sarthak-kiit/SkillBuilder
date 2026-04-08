import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTopRatedMentors, getRecommendedMentors, getSessionsForUser, getMenteeByUserId } from '../services/api';
import { MentorProfile, SessionDTO, MenteeProfile } from '../types';
import MentorCard from '../components/MentorCard';

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="sb-card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{value}</div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</div>
    </div>
  );
}

// US09: profile is "complete" only when mentee has saved at least one interest AND one desired skill
function isProfileComplete(profile: MenteeProfile | null): boolean {
  if (!profile) return false;
  return (profile.interests?.length ?? 0) > 0 && (profile.desiredSkills?.length ?? 0) > 0;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [sessions, setSessions] = useState<SessionDTO[]>([]);
  const [profileComplete, setProfileComplete] = useState<boolean | null>(null); // null = still loading
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchAll = async () => {
      setLoading(true);

      // Fetch sessions for all roles in parallel
      const sessionsPromise = getSessionsForUser(user.userId).catch(() => []);

      if (user.role !== 'MENTEE') {
        // MENTOR / ADMIN: just show top-rated, no recommendation logic
        const [sessions, top] = await Promise.all([
          sessionsPromise,
          getTopRatedMentors().catch(() => [])
        ]);
        setSessions(sessions as SessionDTO[]);
        setMentors((top as MentorProfile[]).slice(0, 5));
        setProfileComplete(null); // not applicable for non-mentees
        setLoading(false);
        return;
      }

      // MENTEE: first check if profile is complete
      // US09 AC1: "Recommendations appear on dashboard AFTER profile completion"
      const [sessions, menteeProfile] = await Promise.all([
        sessionsPromise,
        getMenteeByUserId(user.userId).catch(() => null)
      ]);
      setSessions(sessions as SessionDTO[]);

      const complete = isProfileComplete(menteeProfile as MenteeProfile | null);
      setProfileComplete(complete);

      if (!complete) {
        // Profile not complete — do NOT silently show top-rated.
        // Show the "complete your profile" prompt instead (handled in JSX below).
        setMentors([]);
        setLoading(false);
        return;
      }

      // US09 AC2: "At least 5 recommendations based on industry and skill matches"
      // US09 AC3: "Algorithm prioritises highly-rated mentors"
      // Backend handles both — JPQL matches by industry+skill, ordered by averageRating DESC,
      // and pads up to 5 with top-rated if matches are fewer than 5.
      try {
        const recommended: MentorProfile[] = await getRecommendedMentors(user.userId);
        // US09 AC2: show all 5 (not slice to 3)
        setMentors((recommended ?? []).slice(0, 5));
      } catch {
        // Fallback if recommendation endpoint fails
        const top = await getTopRatedMentors().catch(() => []);
        setMentors((top as MentorProfile[]).slice(0, 5));
      }

      setLoading(false);
    };

    fetchAll();

  // location.key re-triggers on every navigation to dashboard,
  // so after profile save → redirect → fresh fetch runs immediately
  }, [user, location.key]);

  const upcoming = sessions.filter(s => s.status === 'CONFIRMED' || s.status === 'PENDING');
  const completed = sessions.filter(s => s.status === 'COMPLETED');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return <div className="sb-spinner"><div className="spinner" /></div>;

  return (
    <div className="sb-page">

      {/* Hero greeting */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(233,69,96,0.15) 0%, rgba(15,52,96,0.3) 100%)',
        border: '1px solid var(--border)', borderRadius: 20, padding: '2rem', marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
              {greeting},
            </p>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', fontWeight: 900, marginBottom: '0.5rem' }}>
              {user?.fullName} <span style={{ color: 'var(--accent)' }}>✦</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              {user?.role === 'MENTOR'
                ? 'Manage your sessions and inspire the next generation.'
                : 'Find the right mentor and accelerate your career growth.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {user?.role === 'MENTEE' && (
              <button className="btn-accent" onClick={() => navigate('/mentors')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                🔍 Browse Mentors
              </button>
            )}
            {user?.role === 'MENTOR' && (
              <button className="btn-accent" onClick={() => navigate('/profile/build')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                ✏️ Build Profile
              </button>
            )}
            <button className="btn-ghost" onClick={() => navigate('/sessions')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              📅 My Sessions
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid mb-4">
        <StatCard label="Upcoming Sessions" value={upcoming.length} icon="📅" />
        <StatCard label="Completed Sessions" value={completed.length} icon="✅" />
        <StatCard label="Total Sessions" value={sessions.length} icon="🎯" />
        {user?.role === 'MENTEE' && (
          <StatCard label="Mentors Matched" value={mentors.length} icon="⭐" />
        )}
      </div>

      {/* Upcoming sessions */}
      {upcoming.length > 0 && (
        <div className="mb-4">
          <h2 className="sb-section-title">Upcoming Sessions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {upcoming.slice(0, 3).map(s => (
              <div key={s.id} className="sb-card"
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem' }}>
                <div className="sb-avatar">
                  {(user?.role === 'MENTEE' ? s.mentorName : s.menteeName).charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    {user?.role === 'MENTEE' ? `with ${s.mentorName}` : `with ${s.menteeName}`}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    {new Date(s.scheduledAt).toLocaleString()} · {s.durationMinutes} min
                  </div>
                  {s.agenda && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                      📋 {s.agenda}
                    </div>
                  )}
                </div>
                <span className={`status-${s.status.toLowerCase()}`}>{s.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── US09: Recommendations section ─────────────────────────────── */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h2 className="sb-section-title" style={{ margin: 0 }}>
            {user?.role !== 'MENTEE'
              ? 'Top Rated Mentors'
              : profileComplete
                ? '✨ Recommended for You'
                : 'Discover Mentors'}
          </h2>
          {user?.role === 'MENTEE' && profileComplete && (
            <Link to="/mentors"
              style={{ color: 'var(--accent)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>
              View all →
            </Link>
          )}
        </div>

        {/* US09 AC1: profile not complete → show clear prompt, not silent top-rated */}
        {user?.role === 'MENTEE' && !profileComplete ? (
          <div style={{
            background: 'rgba(233,69,96,0.06)',
            border: '1px solid rgba(233,69,96,0.25)',
            borderRadius: 16, padding: '2rem',
            display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap'
          }}>
            <div style={{ fontSize: '3rem' }}>🎯</div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.4rem' }}>
                Complete your profile to unlock personalised recommendations
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1rem' }}>
                Tell us your industry interests and desired skills — we'll match you with the
                top-rated mentors who can help you reach your career goals.
              </p>
              <button className="btn-accent"
                onClick={() => navigate('/profile/mentee')}
                style={{ fontSize: '0.88rem' }}>
                Complete My Profile →
              </button>
            </div>
          </div>

        ) : mentors.length === 0 ? (
          // Profile complete but no mentors in DB (edge case)
          <div style={{
            textAlign: 'center', padding: '2.5rem 1rem',
            color: 'var(--text-muted)', fontSize: '0.95rem',
            border: '1px dashed var(--border)', borderRadius: 12
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🔍</div>
            <p style={{ fontWeight: 600 }}>No mentors available right now</p>
          </div>

        ) : (
          // US09 AC2: show up to 5 recommendations (SRS: "at least 5")
          // US09 AC3: ordered by rating (handled by backend)
          <>
            {user?.role === 'MENTEE' && profileComplete && (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                {mentors.length} mentors matched based on your interests and desired skills,
                sorted by rating
              </p>
            )}
            <div className="mentor-grid">
              {mentors.map(m => <MentorCard key={m.id} mentor={m} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}