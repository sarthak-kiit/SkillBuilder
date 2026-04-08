import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: 'var(--primary, #1a1a2e)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      padding: '0 1.5rem', height: 60, gap: '1rem'
    }}>

      {/* Brand */}
      <div onClick={() => navigate('/dashboard')}
        style={{ fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer',
          color: 'var(--text-main)', whiteSpace: 'nowrap', marginRight: '1rem' }}>
        ⚡ SkillBuilder
      </div>

      {/* Nav links — center */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flex: 1 }}>

        <NavLink to="/dashboard"
          style={({ isActive }) => navStyle(isActive)}>
          Dashboard
        </NavLink>

        {/* Browse Mentors — MENTEE only */}
        {user.role === 'MENTEE' && (
          <NavLink to="/mentors" style={({ isActive }) => navStyle(isActive)}>
            Browse Mentors
          </NavLink>
        )}

        <NavLink to="/sessions" style={({ isActive }) => navStyle(isActive)}>
          {user.role === 'MENTOR' ? 'My Sessions' : 'Sessions'}
        </NavLink>

        {/* Favourites — MENTEE only */}
        {user.role === 'MENTEE' && (
          <NavLink to="/favorites" style={({ isActive }) => navStyle(isActive)}>
            Favourites
          </NavLink>
        )}

        {/* My Profile — MENTEE only */}
        {user.role === 'MENTEE' && (
          <NavLink to="/profile/mentee" style={({ isActive }) => navStyle(isActive)}>
            My Profile
          </NavLink>
        )}

        {/* My Progress — MENTEE only — US23 */}
        {user.role === 'MENTEE' && (
          <NavLink to="/progress" style={({ isActive }) => navStyle(isActive)}>
            📈 My Progress
          </NavLink>
        )}

        {/* Build Profile — MENTOR only */}
        {user.role === 'MENTOR' && (
          <NavLink to="/profile/build" style={({ isActive }) => navStyle(isActive)}>
            ✏️ Build Profile
          </NavLink>
        )}

        {/* My Reviews — MENTOR only — US16 */}
        {user.role === 'MENTOR' && (
          <NavLink to="/mentor/reviews" style={({ isActive }) => navStyle(isActive)}>
            ⭐ My Reviews
          </NavLink>
        )}
      </div>

      {/* User info + Logout — always on right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          {user.fullName} · <span style={{ color: 'var(--accent)' }}>{user.role}</span>
        </span>
        <button onClick={handleLogout}
          style={{
            background: 'transparent', border: '1px solid var(--border)',
            borderRadius: 8, padding: '0.3rem 0.9rem', cursor: 'pointer',
            fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500
          }}>
          Logout
        </button>
      </div>
    </nav>
  );
}

function navStyle(isActive: boolean): React.CSSProperties {
  return {
    padding: '0.4rem 0.85rem',
    borderRadius: 8,
    textDecoration: 'none',
    fontSize: '0.88rem',
    fontWeight: isActive ? 600 : 500,
    color: isActive ? 'var(--accent)' : 'var(--text-muted)',
    background: isActive ? 'rgba(233,69,96,0.1)' : 'transparent',
    border: isActive ? '1px solid rgba(233,69,96,0.2)' : '1px solid transparent',
    whiteSpace: 'nowrap',
  };
}