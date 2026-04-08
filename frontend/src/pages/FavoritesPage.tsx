// pages/FavoritesPage.tsx
import React, { useEffect, useState } from 'react';
import { getFavorites, removeFavorite } from '../services/api';
import { MentorProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import MentorCard from '../components/MentorCard';

export default function FavoritesPage() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<MentorProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!user) return;
    getFavorites(user.userId)
      .then(setFavorites)
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, [user]);

  const handleRemove = async (mentorUserId: number) => {
    if (!user) return;
    await removeFavorite(user.userId, mentorUserId).catch(() => {});
    setFavorites(prev => prev.filter(m => m.userId !== mentorUserId));
  };

  return (
    <div className="sb-page">
      <h1 className="sb-page-title" style={{ marginBottom: '0.25rem' }}>Favourite Mentors</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{favorites.length} saved mentor{favorites.length !== 1 ? 's' : ''}</p>

      {loading ? (
        <div className="sb-spinner"><div className="spinner" /></div>
      ) : favorites.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤍</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>No saved mentors yet</div>
          <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Browse mentors and tap the heart icon to save them here.
          </div>
        </div>
      ) : (
        <div className="mentor-grid">
          {favorites.map(m => (
            <div key={m.id} style={{ position: 'relative' }}>
              <MentorCard mentor={m} />
              <button
                onClick={() => handleRemove(m.userId)}
                style={{
                  position: 'absolute', top: '1rem', right: '1rem',
                  background: 'rgba(252,129,129,0.15)', border: '1px solid rgba(252,129,129,0.3)',
                  borderRadius: 8, padding: '0.3rem 0.6rem', cursor: 'pointer',
                  fontSize: '0.78rem', color: 'var(--danger)', fontWeight: 600,
                  zIndex: 1,
                }}>
                Remove ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
