// pages/RegisterPage.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as registerApi } from '../services/api';

const ROLE_INFO = {
  MENTEE: {
    icon: '🎓',
    title: 'Join as Mentee',
    desc: 'Find expert mentors and accelerate your career',
    perks: ['Browse 100+ verified mentors', 'Book 1-on-1 sessions', 'Track your skill growth'],
    color: '#48bb78',
    gradient: 'linear-gradient(135deg, rgba(72,187,120,0.15) 0%, rgba(72,187,120,0.04) 100%)',
    border: 'rgba(72,187,120,0.4)',
  },
  MENTOR: {
    icon: '🧑‍💼',
    title: 'Join as Mentor',
    desc: 'Share your expertise and inspire the next generation',
    perks: ['Build a professional profile', 'Set your own availability', 'Earn recognition & reviews'],
    color: '#e94560',
    gradient: 'linear-gradient(135deg, rgba(233,69,96,0.15) 0%, rgba(233,69,96,0.04) 100%)',
    border: 'rgba(233,69,96,0.4)',
  },
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '0.8rem 1rem 0.8rem 2.7rem',
  borderRadius: 12, outline: 'none',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.12)',
  color: '#f0f0f0', fontSize: '0.95rem',
  fontFamily: "'DM Sans', sans-serif",
  boxSizing: 'border-box' as const,
  transition: 'border-color 0.2s',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '0.75rem', fontWeight: 600,
  color: 'rgba(255,255,255,0.45)', marginBottom: '0.45rem',
  letterSpacing: '0.7px', textTransform: 'uppercase' as const,
};

const iconWrap: React.CSSProperties = {
  position: 'absolute', left: '0.9rem', top: '50%',
  transform: 'translateY(-50%)', fontSize: '1rem',
  opacity: 0.4, pointerEvents: 'none',
};

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '', email: '', password: '',
    role: 'MENTEE' as 'MENTOR' | 'MENTEE',
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const data = await registerApi(form);
      login(data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  const role = ROLE_INFO[form.role];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--primary)',
      fontFamily: "'DM Sans', sans-serif",
    }}>

      {/* ── LEFT PANEL — Role showcase ── */}
      <div style={{
        flex: '1 1 42%',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '3rem 3.5rem',
        background: 'linear-gradient(145deg, #0f3460 0%, #1a1a2e 60%, #16213e 100%)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{
          position: 'absolute', top: '-100px', right: '-60px',
          width: 300, height: 300, borderRadius: '50%',
          background: 'rgba(233,69,96,0.1)', filter: 'blur(60px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-80px', left: '-40px',
          width: 250, height: 250, borderRadius: '50%',
          background: 'rgba(72,187,120,0.08)', filter: 'blur(50px)',
        }} />
        <div style={{
          position: 'absolute', top: '45%', right: '10%',
          width: 160, height: 160, borderRadius: '50%',
          background: 'rgba(245,166,35,0.06)', filter: 'blur(35px)',
        }} />

        {/* Brand */}
        <div style={{ position: 'relative', marginBottom: '2.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '1.7rem' }}>⚡</span>
            <span style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.55rem', fontWeight: 900, color: '#f0f0f0',
            }}>
              Skill<span style={{ color: 'var(--accent)' }}>Builder</span>
            </span>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.82rem', letterSpacing: '0.5px' }}>
            by Infosys · Mentoring Platform
          </p>
        </div>

        {/* Dynamic role card */}
        <div style={{ position: 'relative', marginBottom: '2rem' }}>
          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: '2.2rem', fontWeight: 900,
            lineHeight: 1.2, marginBottom: '0.75rem', color: '#f0f0f0',
          }}>
            Start your<br />
            <span style={{ color: role.color, textShadow: `0 0 25px ${role.color}44` }}>
              {form.role === 'MENTEE' ? 'learning journey' : 'mentoring journey'}
            </span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.6, maxWidth: 340 }}>
            {role.desc}
          </p>
        </div>

        {/* Dynamic perks */}
        <div style={{
          position: 'relative',
          background: role.gradient,
          border: `1px solid ${role.border}`,
          borderRadius: 16, padding: '1.25rem 1.5rem',
          marginBottom: '2rem',
          transition: 'all 0.4s ease',
        }}>
          <div style={{
            fontSize: '0.7rem', fontWeight: 700,
            color: role.color, letterSpacing: '0.8px',
            textTransform: 'uppercase', marginBottom: '0.75rem',
          }}>
            {role.icon} {form.role === 'MENTEE' ? 'What you get' : 'What you offer'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {role.perks.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{
                  width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                  background: role.color, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '0.65rem', color: '#fff', fontWeight: 700,
                }}>✓</span>
                <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.88rem' }}>{p}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div style={{
          position: 'relative', display: 'flex', gap: '2rem',
          paddingTop: '1.75rem',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}>
          {[['100+', 'Mentors'], ['500+', 'Sessions'], ['Free', 'Always']].map(([val, lbl]) => (
            <div key={lbl}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent)' }}>{val}</div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL — Register Form ── */}
      <div style={{
        flex: '1 1 58%', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '2rem', background: '#13131f',
        overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: 460 }}>

          {/* Header */}
          <div style={{ marginBottom: '1.75rem' }}>
            <h2 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.85rem', fontWeight: 700,
              color: '#f0f0f0', marginBottom: '0.35rem',
            }}>
              Create your account ✨
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>
              Join thousands of professionals on SkillBuilder
            </p>
          </div>

          {/* Role selector FIRST — drives the whole page feel */}
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{
              fontSize: '0.72rem', fontWeight: 700,
              color: 'rgba(255,255,255,0.35)',
              letterSpacing: '0.8px', textTransform: 'uppercase',
              marginBottom: '0.6rem',
            }}>I am joining as</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {(['MENTEE', 'MENTOR'] as const).map(r => {
                const info = ROLE_INFO[r];
                const active = form.role === r;
                return (
                  <button key={r} type="button" onClick={() => setForm({ ...form, role: r })}
                    style={{
                      padding: '1rem 0.75rem', borderRadius: 14, cursor: 'pointer',
                      border: active ? `2px solid ${info.color}` : '1px solid rgba(255,255,255,0.1)',
                      background: active ? info.gradient : 'rgba(255,255,255,0.03)',
                      transition: 'all 0.2s', textAlign: 'left' as const,
                      fontFamily: "'DM Sans', sans-serif",
                    }}>
                    <div style={{ fontSize: '1.4rem', marginBottom: '0.4rem' }}>{info.icon}</div>
                    <div style={{
                      fontSize: '0.9rem', fontWeight: 700,
                      color: active ? info.color : 'rgba(255,255,255,0.7)',
                      marginBottom: '0.2rem',
                    }}>
                      {r === 'MENTEE' ? 'Mentee' : 'Mentor'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', lineHeight: 1.4 }}>
                      {r === 'MENTEE' ? 'Learn from experts' : 'Share your knowledge'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem',
          }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.25)' }}>fill in your details</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '0.75rem 1rem', borderRadius: 10, marginBottom: '1.1rem',
              background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)',
              color: '#fc8181', fontSize: '0.88rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>⚠️ {error}</div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>

            {/* Full Name */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <span style={iconWrap}>👤</span>
                <input
                  type="text" placeholder="e.g. Arjun Patel"
                  value={form.fullName}
                  onChange={e => { setForm({ ...form, fullName: e.target.value }); setError(''); }}
                  required
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = role.color)}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.12)')}
                />
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <span style={iconWrap}>✉️</span>
                <input
                  type="email" placeholder="you@example.com"
                  value={form.email}
                  onChange={e => { setForm({ ...form, email: e.target.value }); setError(''); }}
                  required
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = role.color)}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.12)')}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <span style={iconWrap}>🔒</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={e => { setForm({ ...form, password: e.target.value }); setError(''); }}
                  required minLength={6}
                  style={{ ...inputStyle, paddingRight: '3rem' }}
                  onFocus={e => (e.target.style.borderColor = role.color)}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.12)')}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{
                    position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '0.85rem', opacity: 0.5, color: '#f0f0f0', padding: '0.2rem',
                  }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
              {/* Password strength hint */}
              {form.password.length > 0 && (
                <div style={{ marginTop: '0.4rem', display: 'flex', gap: '4px' }}>
                  {[1, 2, 3].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 3, borderRadius: 3,
                      background: form.password.length >= i * 3
                        ? (form.password.length < 6 ? '#ecc94b' : '#48bb78')
                        : 'rgba(255,255,255,0.1)',
                      transition: 'background 0.2s',
                    }} />
                  ))}
                  <span style={{
                    fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)',
                    marginLeft: '0.4rem', whiteSpace: 'nowrap',
                  }}>
                    {form.password.length < 4 ? 'Too short' : form.password.length < 6 ? 'Almost there' : 'Good password'}
                  </span>
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '0.9rem',
                borderRadius: 12, border: 'none',
                background: loading
                  ? 'rgba(233,69,96,0.4)'
                  : form.role === 'MENTEE'
                    ? 'linear-gradient(135deg, #48bb78 0%, #2f9458 100%)'
                    : 'linear-gradient(135deg, #e94560 0%, #c73652 100%)',
                color: 'white', fontSize: '1rem', fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
                cursor: loading ? 'not-allowed' : 'pointer',
                letterSpacing: '0.3px',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '0.5rem',
                boxShadow: loading ? 'none'
                  : form.role === 'MENTEE'
                    ? '0 4px 20px rgba(72,187,120,0.35)'
                    : '0 4px 20px rgba(233,69,96,0.35)',
                transition: 'all 0.25s',
              }}>
              {loading ? (
                <>
                  <span style={{
                    width: 16, height: 16,
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', borderRadius: '50%',
                    display: 'inline-block', animation: 'spin 0.7s linear infinite',
                  }} />
                  Creating account…
                </>
              ) : (
                <>{role.icon} Create {form.role === 'MENTEE' ? 'Mentee' : 'Mentor'} Account →</>
              )}
            </button>
          </form>

          {/* Footer */}
          <div style={{
            marginTop: '1.5rem', paddingTop: '1.25rem',
            borderTop: '1px solid rgba(255,255,255,0.07)',
            textAlign: 'center',
          }}>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem' }}>
              Already have an account?{' '}
              <Link to="/login" style={{
                color: 'var(--accent)', fontWeight: 700,
                textDecoration: 'none', fontSize: '0.9rem',
              }}>
                Sign in
              </Link>
            </p>
          </div>

          {/* Trust badges */}
          <div style={{
            marginTop: '1.25rem', display: 'flex',
            justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap',
          }}>
            {['🔐 Secure', '🆓 Free forever', '🏢 Infosys platform'].map(b => (
              <span key={b} style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.22)' }}>{b}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}