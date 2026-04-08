import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMenteeByUserId, updateMenteeProfile } from '../services/api';
import { MenteeProfile } from '../types';

const PREDEFINED_INTERESTS = [
  'Technology', 'FinTech', 'Cloud Computing', 'E-Commerce',
  'Healthcare', 'Education', 'Data Science', 'Project Management',
  'Consulting', 'Startups', 'Banking', 'Cybersecurity',
  'Manufacturing', 'Media & Entertainment', 'Retail'
];

const SUGGESTED_SKILLS: { [key: string]: string[] } = {
  'Technology':      ['Java', 'Spring Boot', 'Python', 'React', 'System Design'],
  'FinTech':         ['Java', 'REST APIs', 'MySQL', 'Spring Security'],
  'Cloud Computing': ['AWS', 'Docker', 'Kubernetes', 'Terraform'],
  'Data Science':    ['Python', 'Machine Learning', 'SQL', 'Data Analysis'],
  'E-Commerce':      ['React', 'Node.js', 'MySQL', 'REST APIs'],
  'Cybersecurity':   ['Network Security', 'Python', 'Linux', 'Ethical Hacking'],
};

const ALL_SKILLS = [
  'Java', 'Spring Boot', 'Python', 'React', 'Angular', 'TypeScript',
  'AWS', 'Docker', 'Kubernetes', 'MySQL', 'MongoDB', 'Microservices',
  'REST APIs', 'Git', 'Agile/Scrum', 'Machine Learning', 'Data Analysis',
  'DevOps', 'Node.js', 'System Design', 'Spring Security', 'Hibernate'
];

const CAREER_GOALS = [
  'Get job ready', 'Switch career', 'Learn new technology',
  'Improve coding skills', 'Crack technical interviews',
  'Build real-world projects', 'Get promoted', 'Start a startup',
  'Improve system design skills', 'Get certified'
];

export default function MenteeProfileBuilderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [careerObjectives, setCareerObjectives] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [desiredSkills, setDesiredSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    getMenteeByUserId(user.userId)
      .then((p: MenteeProfile) => {
        setCareerObjectives(p.careerObjectives || '');
        if (p.interests?.length > 0) setSelectedInterests(p.interests);
        if (p.desiredSkills?.length > 0) setDesiredSkills(p.desiredSkills);
        if (p.careerGoals?.length > 0) setSelectedGoals(p.careerGoals);
      })
      .catch(() => {});
  }, [user]);

  const toggleInterest = (ind: string) =>
    setSelectedInterests(prev =>
      prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]);

  const toggleSkill = (skill: string) =>
    setDesiredSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);

  const addCustomSkill = () => {
    const s = customSkill.trim();
    if (!s || desiredSkills.includes(s)) return;
    setDesiredSkills(prev => [...prev, s]);
    setCustomSkill('');
  };

  const toggleGoal = (goal: string) =>
    setSelectedGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]);

  const suggestedSkills = [...new Set(
    selectedInterests.flatMap(ind => SUGGESTED_SKILLS[ind] || [])
  )];

  const handleSubmit = async () => {
    setError('');
    if (!careerObjectives.trim()) {
      setError('Please enter your career objectives');
      return;
    }
    if (selectedInterests.length === 0) {
      setError('Please select at least one area of interest');
      return;
    }
    setSaving(true);
    try {
      await updateMenteeProfile(user!.userId, {
        careerObjectives,
        interests: selectedInterests,
        desiredSkills,
        careerGoals: selectedGoals,
      });
      setSuccess('Profile saved successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const pill = (active: boolean, color = '#e94560'): React.CSSProperties => ({
    padding: '0.45rem 1rem', borderRadius: 20, cursor: 'pointer',
    fontSize: '0.88rem', fontWeight: 500,
    border: `2px solid ${active ? color : 'rgba(255,255,255,0.12)'}`,
    background: active ? `${color}22` : 'transparent',
    color: active ? color : 'rgba(255,255,255,0.5)',
  });

  const card: React.CSSProperties = {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16, padding: '1.5rem',
  };

  const input: React.CSSProperties = {
    width: '100%', borderRadius: 10, padding: '0.65rem 0.85rem',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    color: '#fff', fontSize: '0.9rem', outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
  };

  const steps = ['Career Objectives', 'Area of Interests', 'Desired Skills', 'Career Goals'];

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 1rem 3rem' }}>

      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
          My Learning Profile
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
          Build your profile to get matched with the right mentor — US02
        </p>
      </div>

      {/* Step Indicator */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {steps.map((s, i) => (
          <div key={i} onClick={() => setStep(i + 1)}
            style={{
              flex: 1, minWidth: 130, padding: '0.55rem 0.5rem',
              borderRadius: 10, cursor: 'pointer',
              textAlign: 'center', fontSize: '0.82rem', fontWeight: 600,
              background: step === i + 1 ? '#e94560'
                : step > i + 1 ? 'rgba(72,187,120,0.2)' : 'rgba(255,255,255,0.04)',
              border: step === i + 1 ? '2px solid #e94560'
                : step > i + 1 ? '2px solid #48bb78' : '2px solid rgba(255,255,255,0.1)',
              color: step === i + 1 ? '#fff'
                : step > i + 1 ? '#68d391' : 'rgba(255,255,255,0.5)',
            }}>
            {step > i + 1 ? `✓ ${s}` : `${i + 1}. ${s}`}
          </div>
        ))}
      </div>

      {/* Alerts */}
      {error && (
        <div style={{
          background: 'rgba(229,62,62,0.12)', border: '1px solid rgba(229,62,62,0.4)',
          borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem',
          color: '#fc8181', fontSize: '0.9rem'
        }}>⚠️ {error}</div>
      )}
      {success && (
        <div style={{
          background: 'rgba(72,187,120,0.12)', border: '1px solid rgba(72,187,120,0.4)',
          borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem',
          color: '#68d391', fontSize: '0.9rem'
        }}>✅ {success}</div>
      )}

      {/* ── STEP 1: Career Objectives ─────────────────────────── */}
      {step === 1 && (
        <div style={card}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Career Objectives
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
            Describe what you want to achieve — this helps mentors understand your goals
          </p>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.4rem' }}>
              Career Objectives *
            </label>
            <textarea rows={6}
              placeholder="e.g. I want to transition from QA to backend development. My goal is to master Spring Boot and land a developer role within 6 months..."
              value={careerObjectives}
              onChange={e => setCareerObjectives(e.target.value)}
              style={{ ...input, resize: 'vertical' }} />
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', marginTop: '0.3rem' }}>
              {careerObjectives.length} characters
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={() => { setError(''); setStep(2); }}
              style={{ ...pill(true), padding: '0.65rem 1.75rem', fontWeight: 700 }}>
              Next: Area of Interests →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2: Industry Interests ────────────────────────── */}
      {step === 2 && (
        <div style={card}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Area of Interests
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
            Select all industries you are interested in
          </p>
          <p style={{ color: '#e94560', fontSize: '0.82rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            {selectedInterests.length} selected
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.5rem' }}>
            {PREDEFINED_INTERESTS.map(ind => (
              <button key={ind} type="button" onClick={() => toggleInterest(ind)}
                style={pill(selectedInterests.includes(ind))}>
                {selectedInterests.includes(ind) ? '✓ ' : ''}{ind}
              </button>
            ))}
          </div>

          {suggestedSkills.length > 0 && (
            <div style={{
              background: 'rgba(233,69,96,0.07)', border: '1px solid rgba(233,69,96,0.25)',
              borderRadius: 12, padding: '1rem', marginBottom: '1.5rem'
            }}>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                💡 Suggested skills based on your selected interests:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                {suggestedSkills.map(s => (
                  <span key={s} style={{
                    background: 'rgba(233,69,96,0.15)', color: '#e94560',
                    borderRadius: 20, padding: '0.2rem 0.75rem',
                    fontSize: '0.82rem', fontWeight: 500
                  }}>{s}</span>
                ))}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#e94560' }}>
                You can select these in the next step →
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button onClick={() => setStep(1)} style={pill(false)}>← Back</button>
            <button onClick={() => { setError(''); setStep(3); }}
              style={{ ...pill(true), padding: '0.65rem 1.75rem', fontWeight: 700 }}>
              Next: Desired Skills →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Desired Skills ────────────────────────────── */}
      {step === 3 && (
        <div style={card}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Desired Skills
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
            Select skills you want to learn
          </p>
          <p style={{ color: '#48bb78', fontSize: '0.82rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            {desiredSkills.length} skills selected
          </p>

          {suggestedSkills.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', marginBottom: '0.5rem', color: 'rgba(255,255,255,0.5)' }}>
                Suggested based on your interests
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {suggestedSkills.map(skill => (
                  <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                    style={pill(desiredSkills.includes(skill), '#48bb78')}>
                    {desiredSkills.includes(skill) ? '✓ ' : '+ '}{skill}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', marginBottom: '0.5rem', color: 'rgba(255,255,255,0.5)' }}>
              All Skills
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {ALL_SKILLS.filter(s => !suggestedSkills.includes(s)).map(skill => (
                <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                  style={pill(desiredSkills.includes(skill), '#48bb78')}>
                  {desiredSkills.includes(skill) ? '✓ ' : '+ '}{skill}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', marginBottom: '0.4rem' }}>
              Add Custom Skill
            </label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <input placeholder="e.g. GraphQL, Redis..."
                value={customSkill}
                onChange={e => setCustomSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCustomSkill()}
                style={{ ...input, flex: 1 }} />
              <button onClick={addCustomSkill} style={{ ...pill(false), flexShrink: 0 }}>
                + Add
              </button>
            </div>
          </div>

          {desiredSkills.length > 0 && (
            <div style={{
              background: 'rgba(72,187,120,0.07)', border: '1px solid rgba(72,187,120,0.25)',
              borderRadius: 12, padding: '1rem', marginBottom: '1.5rem'
            }}>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                ✓ Selected skills:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {desiredSkills.map(s => (
                  <span key={s} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                    background: 'rgba(72,187,120,0.15)',
                    border: '1px solid rgba(72,187,120,0.3)',
                    borderRadius: 20, padding: '0.25rem 0.75rem',
                    fontSize: '0.8rem', color: '#68d391', fontWeight: 500
                  }}>
                    {s}
                    <span style={{ cursor: 'pointer', fontSize: '0.75rem', opacity: 0.7 }}
                      onClick={() => toggleSkill(s)}>✕</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button onClick={() => setStep(2)} style={pill(false)}>← Back</button>
            <button onClick={() => { setError(''); setStep(4); }}
              style={{ ...pill(true), padding: '0.65rem 1.75rem', fontWeight: 700 }}>
              Next: Career Goals →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 4: Career Goals + Summary ───────────────────── */}
      {step === 4 && (
        <div style={card}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Career Goals
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            What do you want to achieve through mentoring?
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '2rem' }}>
            {CAREER_GOALS.map(goal => (
              <button key={goal} type="button" onClick={() => toggleGoal(goal)}
                style={pill(selectedGoals.includes(goal), '#63b3ed')}>
                {selectedGoals.includes(goal) ? '✓ ' : ''}{goal}
              </button>
            ))}
          </div>

          {/* Profile Summary */}
          <div style={{
            background: 'rgba(233,69,96,0.07)', border: '1px solid rgba(233,69,96,0.25)',
            borderRadius: 12, padding: '1.25rem', marginBottom: '1.5rem'
          }}>
            <div style={{ fontWeight: 700, color: '#e94560', fontSize: '0.9rem', marginBottom: '1rem' }}>
              📋 Profile Summary
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'rgba(255,255,255,0.5)' }}>🎯 Objectives: </span>
                <span style={{ fontWeight: 500 }}>
                  {careerObjectives
                    ? careerObjectives.slice(0, 90) + (careerObjectives.length > 90 ? '...' : '')
                    : '—'}
                </span>
              </div>
              <div>
                <span style={{ color: 'rgba(255,255,255,0.5)' }}>🏢 Interests: </span>
                <span style={{ fontWeight: 500 }}>
                  {selectedInterests.length > 0 ? selectedInterests.join(', ') : '—'}
                </span>
              </div>
              <div>
                <span style={{ color: 'rgba(255,255,255,0.5)' }}>💡 Skills: </span>
                <span style={{ fontWeight: 500 }}>
                  {desiredSkills.length > 0
                    ? `${desiredSkills.length} selected (${desiredSkills.slice(0, 3).join(', ')}${desiredSkills.length > 3 ? '...' : ''})`
                    : '—'}
                </span>
              </div>
              <div>
                <span style={{ color: 'rgba(255,255,255,0.5)' }}>🚀 Goals: </span>
                <span style={{ fontWeight: 500 }}>
                  {selectedGoals.length > 0 ? selectedGoals.join(', ') : '—'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button onClick={() => setStep(3)} style={pill(false)}>← Back</button>
            <button onClick={handleSubmit} disabled={saving}
              style={{
                ...pill(true), padding: '0.65rem 2.5rem',
                fontWeight: 700, fontSize: '0.95rem',
                opacity: saving ? 0.7 : 1, minWidth: 180
              }}>
              {saving ? 'Saving...' : '✓ Save My Profile'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}