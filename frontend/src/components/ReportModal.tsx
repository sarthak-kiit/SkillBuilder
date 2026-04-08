// components/ReportModal.tsx
// US18 — Report Inappropriate Behaviour
import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

interface Props {
  reportedUserId: number;
  reportedUserName: string;
  onClose: () => void;
}

const CATEGORIES = [
  { value: 'HARASSMENT',               icon: '😡', label: 'Harassment or Bullying',    color: '#fc8181' },
  { value: 'INAPPROPRIATE_CONTENT',    icon: '🚫', label: 'Inappropriate Content',      color: '#f6ad55' },
  { value: 'SPAM',                      icon: '📧', label: 'Spam or Scam',               color: '#ecc94b' },
  { value: 'FAKE_PROFILE',             icon: '🎭', label: 'Fake or Misleading Profile', color: '#b794f4' },
  { value: 'UNPROFESSIONAL_BEHAVIOUR', icon: '⚠️', label: 'Unprofessional Behaviour',   color: '#f6ad55' },
  { value: 'DISCRIMINATION',           icon: '🛑', label: 'Discrimination or Hate',     color: '#fc8181' },
  { value: 'OTHER',                    icon: '📝', label: 'Other',                       color: '#a0aec0' },
];

export default function ReportModal({ reportedUserId, reportedUserName, onClose }: Props) {
  const { user } = useAuth();
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!category) { setError('Please select a violation category'); return; }
    if (description.trim().length < 10) { setError('Please provide at least 10 characters of detail'); return; }
    setLoading(true);
    try {
      await axios.post(`/reports/submit/${user!.userId}`, {
        reportedUserId, category, description: description.trim(),
      });
      setStep('success');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally { setLoading(false); }
  };

  const selectedCat = CATEGORIES.find(c => c.value === category);
  const charOk = description.trim().length >= 10;

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1.5rem', fontFamily: "'DM Sans', sans-serif",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 780,
        maxHeight: '92vh', overflowY: 'auto',
        borderRadius: 24,
        background: 'linear-gradient(145deg, #16213e 0%, #1a1a2e 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
      }}>

        {/* Top accent gradient bar */}
        <div style={{
          height: 4, borderRadius: '24px 24px 0 0',
          background: 'linear-gradient(90deg, #e94560, #f6ad55, #b794f4)',
        }} />

        {step === 'success' ? (

          /* ── Success State ── */
          <div style={{ padding: '3.5rem 2.5rem', textAlign: 'center' }}>
            <div style={{
              width: 90, height: 90, borderRadius: '50%', margin: '0 auto 1.5rem',
              background: 'rgba(72,187,120,0.12)',
              border: '2px solid rgba(72,187,120,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem',
            }}>✅</div>

            <h3 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.6rem', fontWeight: 700,
              color: '#f0f0f0', marginBottom: '0.75rem',
            }}>Report Submitted</h3>

            <p style={{
              color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem',
              lineHeight: 1.7, maxWidth: 460, margin: '0 auto 0.5rem',
            }}>
              Thank you for helping keep SkillBuilder safe.
            </p>
            <p style={{
              color: 'rgba(255,255,255,0.3)', fontSize: '0.82rem',
              lineHeight: 1.6, maxWidth: 460, margin: '0 auto 1.75rem',
            }}>
              Our team will review your report and take appropriate action. You will be notified once it is resolved.
            </p>

            {selectedCat && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.4rem 1rem', borderRadius: 20, marginBottom: '2rem',
                background: `${selectedCat.color}18`,
                border: `1px solid ${selectedCat.color}40`,
                color: selectedCat.color, fontSize: '0.82rem', fontWeight: 600,
              }}>
                {selectedCat.icon} {selectedCat.label}
              </div>
            )}

            <button onClick={onClose} style={{
              display: 'block', width: '100%', maxWidth: 200, margin: '0 auto',
              padding: '0.85rem', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg, #e94560, #c73652)',
              color: 'white', fontSize: '0.95rem', fontWeight: 700,
              cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
              boxShadow: '0 4px 20px rgba(233,69,96,0.35)',
            }}>Done</button>
          </div>

        ) : (

          /* ── Form State ── */
          <div style={{ padding: '2rem 2.5rem 2.5rem' }}>

            {/* Header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'flex-start', marginBottom: '1.5rem',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: 'rgba(233,69,96,0.12)',
                    border: '1px solid rgba(233,69,96,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.1rem',
                  }}>🚩</div>
                  <h3 style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '1.35rem', fontWeight: 700,
                    color: '#f0f0f0', margin: 0,
                  }}>Report User</h3>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', margin: 0, paddingLeft: '0.25rem' }}>
                  Reporting:{' '}
                  <span style={{
                    color: '#e94560', fontWeight: 700,
                    background: 'rgba(233,69,96,0.1)',
                    padding: '0.1rem 0.55rem', borderRadius: 6,
                  }}>{reportedUserName}</span>
                </p>
              </div>

              <button onClick={onClose} style={{
                width: 34, height: 34, borderRadius: 8, cursor: 'pointer',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.5)', fontSize: '1rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>✕</button>
            </div>

            {/* Info banner */}
            <div style={{
              display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
              padding: '0.85rem 1rem', borderRadius: 12, marginBottom: '1.5rem',
              background: 'rgba(245,166,35,0.07)',
              border: '1px solid rgba(245,166,35,0.2)',
            }}>
              <span style={{ fontSize: '0.95rem', flexShrink: 0, marginTop: '0.05rem' }}>ℹ️</span>
              <p style={{
                color: 'rgba(245,166,35,0.8)', fontSize: '0.8rem',
                lineHeight: 1.6, margin: 0,
              }}>
                Reports are reviewed by our admin team. Please only report genuine violations. False reports may result in action against your account.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                display: 'flex', gap: '0.5rem', alignItems: 'center',
                padding: '0.7rem 1rem', borderRadius: 10, marginBottom: '1.25rem',
                background: 'rgba(252,129,129,0.08)',
                border: '1px solid rgba(252,129,129,0.25)',
                color: '#fc8181', fontSize: '0.84rem',
              }}>
                ⚠️ {error}
              </div>
            )}

            {/* Category section label */}
            <label style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              fontSize: '0.72rem', fontWeight: 700,
              color: 'rgba(255,255,255,0.4)', marginBottom: '0.75rem',
              letterSpacing: '0.8px', textTransform: 'uppercase',
            }}>
              <span style={{
                width: 3, height: 14, borderRadius: 2,
                background: '#e94560', display: 'inline-block',
              }} />
              Violation Category *
            </label>

            {/* 2-column category grid */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.75rem', marginBottom: '1rem',
            }}>
              {CATEGORIES.map(cat => {
                const active = category === cat.value;
                return (
                  <button key={cat.value} type="button"
                    onClick={() => { setCategory(cat.value); setError(''); }}
                    style={{
                      padding: '1rem', borderRadius: 12, cursor: 'pointer',
                      textAlign: 'left', fontFamily: "'DM Sans', sans-serif",
                      background: active ? `${cat.color}14` : 'rgba(255,255,255,0.03)',
                      border: active ? `2px solid ${cat.color}55` : '1px solid rgba(255,255,255,0.07)',
                      transition: 'all 0.15s', position: 'relative',
                    }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{cat.icon}</div>
                    <div style={{
                      fontSize: '0.82rem', fontWeight: active ? 700 : 500,
                      lineHeight: 1.3,
                      color: active ? cat.color : 'rgba(255,255,255,0.55)',
                    }}>
                      {cat.label}
                    </div>
                    {active && (
                      <div style={{
                        position: 'absolute', top: 8, right: 8,
                        width: 18, height: 18, borderRadius: '50%',
                        background: cat.color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.6rem', color: '#fff', fontWeight: 700,
                      }}>✓</div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected preview */}
            {selectedCat && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                padding: '0.55rem 0.9rem', borderRadius: 10, marginBottom: '1.25rem',
                background: `${selectedCat.color}10`,
                border: `1px solid ${selectedCat.color}30`,
              }}>
                <span style={{ fontSize: '0.85rem' }}>{selectedCat.icon}</span>
                <span style={{ fontSize: '0.8rem', color: selectedCat.color, fontWeight: 600 }}>
                  Selected: {selectedCat.label}
                </span>
              </div>
            )}

            {/* Description */}
            <div style={{ marginBottom: '1.75rem' }}>
              <label style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.72rem', fontWeight: 700,
                color: 'rgba(255,255,255,0.4)', marginBottom: '0.6rem',
                letterSpacing: '0.8px', textTransform: 'uppercase',
              }}>
                <span style={{
                  width: 3, height: 14, borderRadius: 2,
                  background: '#e94560', display: 'inline-block',
                }} />
                Detailed Description *
              </label>

              <textarea rows={5}
                placeholder="Describe what happened in detail. Include relevant dates, messages, or context that can help our team investigate..."
                value={description}
                onChange={e => { setDescription(e.target.value); setError(''); }}
                style={{
                  width: '100%', padding: '0.85rem 1rem', borderRadius: 12,
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px solid ${charOk && description.length > 0 ? 'rgba(72,187,120,0.35)' : 'rgba(255,255,255,0.1)'}`,
                  color: '#f0f0f0', fontSize: '0.9rem',
                  fontFamily: "'DM Sans', sans-serif",
                  outline: 'none', resize: 'vertical',
                  boxSizing: 'border-box', lineHeight: 1.6,
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = 'rgba(233,69,96,0.5)')}
                onBlur={e => (e.target.style.borderColor = charOk && description.length > 0 ? 'rgba(72,187,120,0.35)' : 'rgba(255,255,255,0.1)')}
              />

              {/* Progress bar */}
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{
                  height: 3, borderRadius: 2, marginBottom: '0.35rem',
                  background: 'rgba(255,255,255,0.07)', overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%', borderRadius: 2,
                    width: `${Math.min((description.length / 1000) * 100, 100)}%`,
                    background: charOk ? '#48bb78' : '#e94560',
                    transition: 'width 0.3s, background 0.3s',
                  }} />
                </div>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem',
                }}>
                  <span style={{ color: charOk ? '#48bb78' : 'rgba(255,255,255,0.3)' }}>
                    {charOk ? '✓ Looks good' : `${10 - description.trim().length} more characters needed`}
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.25)' }}>
                    {description.length} / 1000
                  </span>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={onClose}
                style={{
                  flex: 1, padding: '0.8rem', borderRadius: 12,
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', fontWeight: 600,
                  cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                }}>
                Cancel
              </button>

              <button onClick={handleSubmit}
                disabled={loading || !category || !charOk}
                style={{
                  flex: 2, padding: '0.8rem', borderRadius: 12, border: 'none',
                  background: loading || !category || !charOk
                    ? 'rgba(233,69,96,0.2)'
                    : 'linear-gradient(135deg, #e94560, #c73652)',
                  color: loading || !category || !charOk ? 'rgba(255,255,255,0.3)' : 'white',
                  fontSize: '0.9rem', fontWeight: 700,
                  cursor: loading || !category || !charOk ? 'not-allowed' : 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  boxShadow: !loading && category && charOk ? '0 4px 20px rgba(233,69,96,0.35)' : 'none',
                  transition: 'all 0.2s',
                }}>
                {loading ? (
                  <>
                    <span style={{
                      width: 14, height: 14,
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: 'white', borderRadius: '50%',
                      display: 'inline-block', animation: 'spin 0.7s linear infinite',
                    }} />
                    Submitting...
                  </>
                ) : <>🚩 Submit Report</>}
              </button>
            </div>

            {/* Progress dots */}
            <div style={{
              display: 'flex', justifyContent: 'center', gap: '0.4rem', marginTop: '1.25rem',
            }}>
              <div style={{
                height: 6, borderRadius: 3, transition: 'all 0.3s',
                width: category ? 20 : 6,
                background: category ? '#e94560' : 'rgba(255,255,255,0.15)',
              }} />
              <div style={{
                height: 6, borderRadius: 3, transition: 'all 0.3s',
                width: charOk ? 20 : 6,
                background: charOk ? '#48bb78' : 'rgba(255,255,255,0.15)',
              }} />
            </div>

          </div>
        )}
      </div>
    </div>
  );
}