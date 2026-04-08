import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginApi } from '../services/api';

const FEATURES = [
  { icon: '🎯', text: 'Match with expert mentors in your field' },
  { icon: '📅', text: 'Book 1-on-1 sessions at your convenience' },
  { icon: '⭐', text: 'Track progress and grow your career' },
];

const DEMO_ROLES = [
  { key: 'mentee', label: 'Mentee', icon: '🎓', email: 'arjun.patel@mentee.com', password: 'Mentee@123', color: '#48bb78' },
  { key: 'mentor', label: 'Mentor', icon: '🧑‍💼', email: 'priya.sharma@mentor.com', password: 'Mentor@123', color: '#e94560' },
  { key: 'admin',  label: 'Admin',  icon: '🛡️', email: 'admin@skillbuilder.com',  password: 'Admin@123',  color: '#f5a623' },
];

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeDemo, setActiveDemo] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const data = await loginApi(form);
      login(data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally { setLoading(false); }
  };

  const fillDemo = (role: typeof DEMO_ROLES[0]) => {
    setForm({ email: role.email, password: role.password });
    setActiveDemo(role.key);
    setError('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'var(--primary)',
      fontFamily: "'DM Sans', sans-serif",
    }}>

      {/* ── LEFT PANEL ── */}
      <div style={{
        flex: '1 1 45%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 4rem',
        background: 'linear-gradient(145deg, #0f3460 0%, #1a1a2e 60%, #16213e 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}>

        {/* Decorative blobs */}
        <div style={{
          position: 'absolute', top: '-80px', left: '-80px',
          width: 320, height: 320, borderRadius: '50%',
          background: 'rgba(233,69,96,0.12)',
          filter: 'blur(60px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', right: '-60px',
          width: 260, height: 260, borderRadius: '50%',
          background: 'rgba(15,52,96,0.6)',
          filter: 'blur(50px)',
        }} />
        <div style={{
          position: 'absolute', top: '55%', left: '60%',
          width: 180, height: 180, borderRadius: '50%',
          background: 'rgba(245,166,35,0.07)',
          filter: 'blur(40px)',
        }} />

        {/* Brand */}
        <div style={{ position: 'relative', marginBottom: '3rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            marginBottom: '0.5rem',
          }}>
            <span style={{ fontSize: '1.8rem' }}>⚡</span>
            <span style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.6rem', fontWeight: 900,
              color: '#f0f0f0', letterSpacing: '-0.5px',
            }}>
              Skill<span style={{ color: 'var(--accent)' }}>Builder</span>
            </span>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', letterSpacing: '0.5px' }}>
            by Infosys · Mentoring Platform
          </p>
        </div>

        {/* Headline */}
        <div style={{ position: 'relative', marginBottom: '2.5rem' }}>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: '2.6rem', fontWeight: 900,
            lineHeight: 1.15, marginBottom: '1rem',
            color: '#f0f0f0',
          }}>
            Accelerate your<br />
            <span style={{
              color: 'var(--accent)',
              textShadow: '0 0 30px rgba(233,69,96,0.3)',
            }}>career growth</span>
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.55)',
            fontSize: '1rem', lineHeight: 1.7, maxWidth: 380,
          }}>
            Connect with industry experts, book personalised mentoring sessions,
            and unlock your professional potential.
          </p>
        </div>

        {/* Feature list */}
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                background: 'rgba(233,69,96,0.12)',
                border: '1px solid rgba(233,69,96,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1rem',
              }}>{f.icon}</div>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.92rem' }}>{f.text}</span>
            </div>
          ))}
        </div>

        {/* Stats strip */}
        <div style={{
          position: 'relative', marginTop: '3rem',
          display: 'flex', gap: '2rem',
          paddingTop: '2rem',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}>
          {[['100+', 'Mentors'], ['500+', 'Sessions'], ['4.8★', 'Avg Rating']].map(([val, lbl]) => (
            <div key={lbl}>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent)' }}>{val}</div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL — Login Form ── */}
      <div style={{
        flex: '1 1 55%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: '#13131f',
      }}>
        <div style={{ width: '100%', maxWidth: 440 }}>

          {/* Form header */}
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.9rem', fontWeight: 700,
              color: '#f0f0f0', marginBottom: '0.4rem',
            }}>
              Welcome back 👋
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.9rem' }}>
              Sign in to continue your mentoring journey
            </p>
          </div>

          {/* Demo role pills */}
          <div style={{ marginBottom: '1.75rem' }}>
            <p style={{
              fontSize: '0.72rem', fontWeight: 600,
              color: 'rgba(255,255,255,0.35)',
              letterSpacing: '0.8px', textTransform: 'uppercase',
              marginBottom: '0.6rem',
            }}>Quick demo access</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {DEMO_ROLES.map(r => (
                <button key={r.key} onClick={() => fillDemo(r)}
                  style={{
                    flex: 1, padding: '0.55rem 0.5rem',
                    borderRadius: 10, cursor: 'pointer',
                    fontSize: '0.8rem', fontWeight: 600,
                    fontFamily: "'DM Sans', sans-serif",
                    border: activeDemo === r.key
                      ? `1.5px solid ${r.color}`
                      : '1px solid rgba(255,255,255,0.1)',
                    background: activeDemo === r.key
                      ? `${r.color}18`
                      : 'rgba(255,255,255,0.03)',
                    color: activeDemo === r.key ? r.color : 'rgba(255,255,255,0.55)',
                    transition: 'all 0.2s',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center', gap: '0.3rem',
                  }}>
                  <span style={{ fontSize: '0.9rem' }}>{r.icon}</span> {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            marginBottom: '1.5rem',
          }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>or sign in with email</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '0.75rem 1rem', borderRadius: 10, marginBottom: '1.25rem',
              background: 'rgba(252,129,129,0.1)',
              border: '1px solid rgba(252,129,129,0.3)',
              color: '#fc8181', fontSize: '0.88rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div style={{ marginBottom: '1.1rem' }}>
              <label style={{
                display: 'block', fontSize: '0.78rem', fontWeight: 600,
                color: 'rgba(255,255,255,0.5)', marginBottom: '0.45rem',
                letterSpacing: '0.6px', textTransform: 'uppercase',
              }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)',
                  fontSize: '1rem', opacity: 0.4, pointerEvents: 'none',
                }}>✉️</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => { setForm({ ...form, email: e.target.value }); setError(''); setActiveDemo(''); }}
                  required
                  style={{
                    width: '100%', padding: '0.8rem 1rem 0.8rem 2.6rem',
                    borderRadius: 12, outline: 'none',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#f0f0f0', fontSize: '0.95rem',
                    fontFamily: "'DM Sans', sans-serif",
                    transition: 'border-color 0.2s',
                    boxSizing: 'border-box',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.12)')}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.75rem' }}>
              <label style={{
                display: 'block', fontSize: '0.78rem', fontWeight: 600,
                color: 'rgba(255,255,255,0.5)', marginBottom: '0.45rem',
                letterSpacing: '0.6px', textTransform: 'uppercase',
              }}>Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)',
                  fontSize: '1rem', opacity: 0.4, pointerEvents: 'none',
                }}>🔒</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => { setForm({ ...form, password: e.target.value }); setError(''); }}
                  required
                  style={{
                    width: '100%', padding: '0.8rem 3rem 0.8rem 2.6rem',
                    borderRadius: 12, outline: 'none',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#f0f0f0', fontSize: '0.95rem',
                    fontFamily: "'DM Sans', sans-serif",
                    transition: 'border-color 0.2s',
                    boxSizing: 'border-box',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.12)')}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{
                    position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '0.85rem', opacity: 0.5, color: '#f0f0f0',
                    padding: '0.2rem',
                  }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '0.9rem',
                borderRadius: 12, border: 'none',
                background: loading
                  ? 'rgba(233,69,96,0.5)'
                  : 'linear-gradient(135deg, #e94560 0%, #c73652 100%)',
                color: 'white', fontSize: '1rem', fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
                cursor: loading ? 'not-allowed' : 'pointer',
                letterSpacing: '0.3px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(233,69,96,0.35)',
                transition: 'all 0.2s',
              }}
              onMouseOver={e => { if (!loading) (e.currentTarget.style.boxShadow = '0 6px 28px rgba(233,69,96,0.5)'); }}
              onMouseOut={e => { if (!loading) (e.currentTarget.style.boxShadow = '0 4px 20px rgba(233,69,96,0.35)'); }}
            >
              {loading ? (
                <>
                  <span style={{
                    width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', borderRadius: '50%',
                    display: 'inline-block', animation: 'spin 0.7s linear infinite',
                  }} />
                  Signing in...
                </>
              ) : (
                <> Sign In →</>
              )}
            </button>
          </form>

          {/* Footer */}
          <div style={{
            marginTop: '1.75rem', paddingTop: '1.5rem',
            borderTop: '1px solid rgba(255,255,255,0.07)',
            textAlign: 'center',
          }}>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem' }}>
              New to SkillBuilder?{' '}
              <Link to="/register" style={{
                color: 'var(--accent)', fontWeight: 700,
                textDecoration: 'none', fontSize: '0.9rem',
              }}>
                Create a free account
              </Link>
            </p>
          </div>

          {/* Trust badges */}
          <div style={{
            marginTop: '1.5rem', display: 'flex',
            justifyContent: 'center', gap: '1.5rem',
          }}>
            {['🔐 Secure login', '🏢 Infosys platform', '✅ Free to join'].map(b => (
              <span key={b} style={{
                fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)',
                display: 'flex', alignItems: 'center', gap: '0.2rem',
              }}>{b}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}