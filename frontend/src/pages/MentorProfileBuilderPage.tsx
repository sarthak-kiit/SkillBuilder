// pages/MentorProfileBuilderPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const SKILL_CATEGORIES = ['Backend', 'Frontend', 'DevOps', 'Cloud', 'Data', 'Architecture', 'Mobile', 'Database', 'Tools', 'Management', 'Agile', 'Other'];
const INDUSTRIES = ['Technology', 'FinTech', 'Cloud Computing', 'E-Commerce', 'Healthcare', 'Education', 'Data Science', 'Project Management', 'Consulting', 'Startups'];
const EXPERTISE_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'EXPERT'];
const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

interface Skill { skillName: string; category: string; expertiseLevel: string; }
interface WorkExp { companyName: string; jobTitle: string; startDate: string; endDate: string; currentJob: boolean; description: string; }
interface Availability { dayOfWeek: string; startTime: string; endTime: string; recurring: boolean; timezone: string; }

export default function MentorProfileBuilderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Step 1 — Basic Info
  // US01 SRS: "Profile form includes fields for work experience, education, skills, and industry specializations"
  const [basic, setBasic] = useState({
    headline: '', company: '', designation: '',
    yearsOfExperience: '', education: '', professionalSummary: '', industries: [] as string[]
  });

  // Step 2 — Work Experience
  const [experiences, setExperiences] = useState<WorkExp[]>([
    { companyName: '', jobTitle: '', startDate: '', endDate: '', currentJob: false, description: '' }
  ]);

  // Step 3 — Skills (max 20)
  const [skills, setSkills] = useState<Skill[]>([
    { skillName: '', category: 'Backend', expertiseLevel: 'INTERMEDIATE' }
  ]);

  // Step 4 — Availability
  const [availabilities, setAvailabilities] = useState<Availability[]>([
    { dayOfWeek: 'MONDAY', startTime: '18:00', endTime: '20:00', recurring: true, timezone: 'IST' }
  ]);

  // Load existing profile if any
  useEffect(() => {
    if (!user) return;
    axios.get(`/mentors/user/${user.userId}`)
      .then(res => {
      const p = res.data;
      setBasic({
        headline: p.headline || '',
        company: p.company || '',
        designation: p.designation || '',
        yearsOfExperience: p.yearsOfExperience?.toString() || '',
        education: p.education || '',
        professionalSummary: p.professionalSummary || '',
        industries: p.industries || []
      });
      if (p.skills?.length > 0) setSkills(p.skills.map((s: any) => ({ skillName: s.skillName, category: s.category, expertiseLevel: s.expertiseLevel })));
      if (p.workExperiences?.length > 0) setExperiences(p.workExperiences.map((w: any) => ({ companyName: w.companyName, jobTitle: w.jobTitle, startDate: w.startDate || '', endDate: w.endDate || '', currentJob: w.currentJob, description: w.description || '' })));
      if (p.availabilities?.length > 0) setAvailabilities(p.availabilities.map((a: any) => ({ dayOfWeek: a.dayOfWeek, startTime: a.startTime, endTime: a.endTime, recurring: a.recurring, timezone: a.timezone })));
    }).catch(() => {});
  }, [user]);

  // ── Skill helpers ──────────────────────────────────────────────
  const addSkill = () => {
    if (skills.length >= 20) { setError('Maximum 20 skills allowed'); return; }
    setSkills([...skills, { skillName: '', category: 'Backend', expertiseLevel: 'INTERMEDIATE' }]);
  };
  const removeSkill = (i: number) => setSkills(skills.filter((_, idx) => idx !== i));
  const updateSkill = (i: number, field: keyof Skill, value: string) => {
    const updated = [...skills]; updated[i] = { ...updated[i], [field]: value }; setSkills(updated);
  };

  // ── Experience helpers ─────────────────────────────────────────
  const addExp = () => setExperiences([...experiences, { companyName: '', jobTitle: '', startDate: '', endDate: '', currentJob: false, description: '' }]);
  const removeExp = (i: number) => setExperiences(experiences.filter((_, idx) => idx !== i));
  const updateExp = (i: number, field: keyof WorkExp, value: any) => {
    const updated = [...experiences]; updated[i] = { ...updated[i], [field]: value }; setExperiences(updated);
  };

  // ── Availability helpers ───────────────────────────────────────
  const addAvail = () => setAvailabilities([...availabilities, { dayOfWeek: 'MONDAY', startTime: '18:00', endTime: '20:00', recurring: true, timezone: 'IST' }]);
  const removeAvail = (i: number) => setAvailabilities(availabilities.filter((_, idx) => idx !== i));
  const updateAvail = (i: number, field: keyof Availability, value: any) => {
    const updated = [...availabilities]; updated[i] = { ...updated[i], [field]: value }; setAvailabilities(updated);
  };

  // ── Industry toggle ────────────────────────────────────────────
  const toggleIndustry = (ind: string) => {
    setBasic(prev => ({
      ...prev,
      industries: prev.industries.includes(ind)
        ? prev.industries.filter(i => i !== ind)
        : [...prev.industries, ind]
    }));
  };

  // ── Submit ─────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setError('');
    if (!basic.headline.trim()) { setError('Headline is required'); return; }
    if (basic.industries.length === 0) { setError('Please select at least one industry specialization'); return; }
    if (skills.some(s => !s.skillName.trim())) { setError('All skill names must be filled'); return; }
    if (experiences.some(e => !e.companyName.trim() || !e.jobTitle.trim())) { setError('Company name and job title are required for all experiences'); return; }

    setSaving(true);
    try {
      const payload = {
        headline: basic.headline,
        company: basic.company,
        designation: basic.designation,
        yearsOfExperience: parseInt(basic.yearsOfExperience) || 0,
        education: basic.education.trim() || null,
        professionalSummary: basic.professionalSummary,
        industries: basic.industries,          // ← FIX: was missing from payload
        skills: skills.filter(s => s.skillName.trim()),
        workExperiences: experiences.filter(e => e.companyName.trim()),
        availabilities,
      };
      await axios.put(`/mentors/profile/${user?.userId}`, payload);

      setSuccess('Profile saved successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const steps = ['Basic Info', 'Work Experience', 'Skills', 'Availability'];

  return (
    <div className="sb-page" style={{ maxWidth: 780, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="sb-page-title">Profile Builder</h1>
        <p style={{ color: 'var(--text-muted)' }}>Build your professional mentor profile — US01</p>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {steps.map((s, i) => (
          <div key={i} onClick={() => setStep(i + 1)}
            style={{
              flex: 1, minWidth: 100, padding: '0.6rem 1rem', borderRadius: 10, cursor: 'pointer',
              textAlign: 'center', fontSize: '0.82rem', fontWeight: 600,
              background: step === i + 1 ? 'var(--accent)' : step > i + 1 ? 'rgba(72,187,120,0.2)' : 'var(--card-bg)',
              border: step === i + 1 ? '2px solid var(--accent)' : step > i + 1 ? '2px solid var(--success)' : '2px solid var(--border)',
              color: step === i + 1 ? 'white' : step > i + 1 ? 'var(--success)' : 'var(--text-muted)',
            }}>
            {step > i + 1 ? '✓ ' : `${i + 1}. `}{s}
          </div>
        ))}
      </div>

      {error && <div className="sb-alert sb-alert-error">⚠️ {error}</div>}
      {success && <div className="sb-alert sb-alert-success">✅ {success}</div>}

      {/* ── STEP 1: Basic Info ──────────────────────────────────── */}
      {step === 1 && (
        <div className="sb-card">
          <h2 className="sb-section-title">Basic Information</h2>

          <div className="mb-3">
            <label className="sb-label">Professional Headline *</label>
            <input className="sb-input" placeholder="e.g. Senior Java Architect @ Infosys"
              value={basic.headline}
              onChange={e => setBasic({ ...basic, headline: e.target.value })} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="mb-3">
            <div>
              <label className="sb-label">Current Company</label>
              <input className="sb-input" placeholder="e.g. Infosys"
                value={basic.company}
                onChange={e => setBasic({ ...basic, company: e.target.value })} />
            </div>
            <div>
              <label className="sb-label">Designation</label>
              <input className="sb-input" placeholder="e.g. Senior Architect"
                value={basic.designation}
                onChange={e => setBasic({ ...basic, designation: e.target.value })} />
            </div>
          </div>

          <div className="mb-3">
            <label className="sb-label">Years of Experience</label>
            <input className="sb-input" type="number" min="0" max="50" placeholder="e.g. 8"
              value={basic.yearsOfExperience}
              onChange={e => setBasic({ ...basic, yearsOfExperience: e.target.value })} />
          </div>

          {/* US01 SRS: "Profile form includes fields for work experience, education, skills, and industry specializations" */}
          <div className="mb-3">
            <label className="sb-label">Education</label>
            <input className="sb-input"
              placeholder="e.g. B.Tech Computer Science, IIT Delhi"
              value={basic.education}
              onChange={e => setBasic({ ...basic, education: e.target.value })} />
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
              Your highest qualification and institution
            </div>
          </div>

          <div className="mb-3">
            <label className="sb-label">Professional Summary</label>
            <textarea className="sb-input" rows={4}
              placeholder="Describe your expertise, career journey, and what you can offer as a mentor..."
              value={basic.professionalSummary}
              onChange={e => setBasic({ ...basic, professionalSummary: e.target.value })}
              style={{ resize: 'vertical' }} />
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
              {basic.professionalSummary.length} characters
            </div>
          </div>

          <div className="mb-3">
            <label className="sb-label">
              Industry Specializations *
              {basic.industries.length > 0 && (
                <span style={{ marginLeft: '0.5rem', color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 600 }}>
                  ({basic.industries.length} selected)
                </span>
              )}
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
              {INDUSTRIES.map(ind => (
                <button key={ind} type="button" onClick={() => toggleIndustry(ind)}
                  style={{
                    padding: '0.4rem 0.9rem', borderRadius: 20, cursor: 'pointer',
                    fontSize: '0.82rem', fontWeight: 600,
                    background: basic.industries.includes(ind) ? 'rgba(233,69,96,0.15)' : 'transparent',
                    border: basic.industries.includes(ind) ? '2px solid var(--accent)' : '2px solid var(--border)',
                    color: basic.industries.includes(ind) ? 'var(--accent)' : 'var(--text-muted)',
                  }}>
                  {ind}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn-accent" onClick={() => { setError(''); setStep(2); }}>
              Next: Work Experience →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2: Work Experience ─────────────────────────────── */}
      {step === 2 && (
        <div className="sb-card">
          <h2 className="sb-section-title">Work Experience</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Add your work history with company names, dates, and descriptions
          </p>

          {experiences.map((exp, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '1.25rem', marginBottom: '1rem', position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>Experience {i + 1}</span>
                {experiences.length > 1 && (
                  <button onClick={() => removeExp(i)}
                    style={{ background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)', borderRadius: 8, padding: '0.3rem 0.7rem', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.8rem' }}>
                    Remove
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="mb-3">
                <div>
                  <label className="sb-label">Company Name *</label>
                  <input className="sb-input" placeholder="e.g. Infosys"
                    value={exp.companyName} onChange={e => updateExp(i, 'companyName', e.target.value)} />
                </div>
                <div>
                  <label className="sb-label">Job Title *</label>
                  <input className="sb-input" placeholder="e.g. Senior Developer"
                    value={exp.jobTitle} onChange={e => updateExp(i, 'jobTitle', e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="mb-3">
                <div>
                  <label className="sb-label">Start Date</label>
                  <input className="sb-input" type="month"
                    value={exp.startDate} onChange={e => updateExp(i, 'startDate', e.target.value)} />
                </div>
                <div>
                  <label className="sb-label">End Date</label>
                  <input className="sb-input" type="month" disabled={exp.currentJob}
                    value={exp.endDate} onChange={e => updateExp(i, 'endDate', e.target.value)}
                    style={{ opacity: exp.currentJob ? 0.4 : 1 }} />
                </div>
              </div>

              <div className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" id={`current-${i}`} checked={exp.currentJob}
                  onChange={e => updateExp(i, 'currentJob', e.target.checked)}
                  style={{ width: 16, height: 16, cursor: 'pointer' }} />
                <label htmlFor={`current-${i}`} style={{ cursor: 'pointer', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  I currently work here
                </label>
              </div>

              <div>
                <label className="sb-label">Description</label>
                <textarea className="sb-input" rows={3}
                  placeholder="Describe your role, responsibilities and achievements..."
                  value={exp.description} onChange={e => updateExp(i, 'description', e.target.value)}
                  style={{ resize: 'vertical' }} />
              </div>
            </div>
          ))}

          <button className="btn-ghost" onClick={addExp} style={{ width: '100%', marginBottom: '1.5rem' }}>
            + Add Another Experience
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="btn-accent" onClick={() => { setError(''); setStep(3); }}>Next: Skills →</button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Skills ──────────────────────────────────────── */}
      {step === 3 && (
        <div className="sb-card">
          <h2 className="sb-section-title">Skills & Expertise</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Add up to 20 skills with categories and expertise levels
          </p>

          {/* Column headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr 36px', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <label className="sb-label" style={{ margin: 0 }}>Skill Name *</label>
            <label className="sb-label" style={{ margin: 0 }}>Category</label>
            <label className="sb-label" style={{ margin: 0 }}>Expertise Level</label>
            <span />
          </div>

          {skills.map((skill, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr 36px', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
              <input className="sb-input" placeholder="e.g. Spring Boot"
                value={skill.skillName} onChange={e => updateSkill(i, 'skillName', e.target.value)} />
              <select className="sb-input" value={skill.category} onChange={e => updateSkill(i, 'category', e.target.value)}>
                {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select className="sb-input" value={skill.expertiseLevel} onChange={e => updateSkill(i, 'expertiseLevel', e.target.value)}>
                {EXPERTISE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              {skills.length > 1 ? (
                <button onClick={() => removeSkill(i)}
                  style={{ background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)', borderRadius: 8, width: 32, height: 36, color: 'var(--danger)', cursor: 'pointer', fontSize: '1rem' }}>
                  ×
                </button>
              ) : <span />}
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', marginBottom: '1.5rem' }}>
            <button className="btn-ghost" onClick={addSkill} disabled={skills.length >= 20}>
              + Add Skill {skills.length >= 20 ? '(max 20)' : `(${skills.length}/20)`}
            </button>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {skills.length}/20 skills added
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn-ghost" onClick={() => setStep(2)}>← Back</button>
            <button className="btn-accent" onClick={() => { setError(''); setStep(4); }}>Next: Availability →</button>
          </div>
        </div>
      )}

      {/* ── STEP 4: Availability ────────────────────────────────── */}
      {step === 4 && (
        <div className="sb-card">
          <h2 className="sb-section-title">Availability</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Set your weekly availability so mentees can book sessions when you are free
          </p>

          {availabilities.map((avail, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '1rem', marginBottom: '0.75rem'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr auto', gap: '0.75rem', alignItems: 'end' }}>
                <div>
                  <label className="sb-label">Day</label>
                  <select className="sb-input" value={avail.dayOfWeek} onChange={e => updateAvail(i, 'dayOfWeek', e.target.value)}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="sb-label">Start Time</label>
                  <input className="sb-input" type="time"
                    value={avail.startTime} onChange={e => updateAvail(i, 'startTime', e.target.value)} />
                </div>
                <div>
                  <label className="sb-label">End Time</label>
                  <input className="sb-input" type="time"
                    value={avail.endTime} onChange={e => updateAvail(i, 'endTime', e.target.value)} />
                </div>
                <div>
                  <label className="sb-label">Timezone</label>
                  <select className="sb-input" value={avail.timezone} onChange={e => updateAvail(i, 'timezone', e.target.value)}>
                    {['IST', 'UTC', 'EST', 'PST', 'GMT'].map(tz => <option key={tz} value={tz}>{tz}</option>)}
                  </select>
                </div>
                {availabilities.length > 1 && (
                  <button onClick={() => removeAvail(i)}
                    style={{ background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)', borderRadius: 8, padding: '0.4rem 0.6rem', color: 'var(--danger)', cursor: 'pointer' }}>
                    ×
                  </button>
                )}
              </div>

              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" id={`recurring-${i}`} checked={avail.recurring}
                  onChange={e => updateAvail(i, 'recurring', e.target.checked)}
                  style={{ width: 16, height: 16, cursor: 'pointer' }} />
                <label htmlFor={`recurring-${i}`} style={{ cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Recurring every week
                </label>
              </div>
            </div>
          ))}

          <button className="btn-ghost" onClick={addAvail} style={{ width: '100%', marginBottom: '1.5rem' }}>
            + Add Another Time Slot
          </button>

          {/* Summary preview */}
          <div style={{ background: 'rgba(233,69,96,0.06)', border: '1px solid rgba(233,69,96,0.2)', borderRadius: 12, padding: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '0.88rem' }}>📋 Profile Summary</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span>🏷️ <b>Headline:</b> {basic.headline || '—'}</span>
              <span>🏢 <b>Company:</b> {basic.company || '—'} · {basic.designation || '—'}</span>
              <span>💼 <b>Experience:</b> {basic.yearsOfExperience || '0'} years</span>
              <span>🎓 <b>Education:</b> {basic.education || '—'}</span>
              <span>⚡ <b>Skills:</b> {skills.filter(s => s.skillName).length} added</span>
              <span>📂 <b>Work History:</b> {experiences.filter(e => e.companyName).length} entries</span>
              <span>📅 <b>Availability:</b> {availabilities.length} time slots</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn-ghost" onClick={() => setStep(3)}>← Back</button>
            <button className="btn-accent" onClick={handleSubmit} disabled={saving}
              style={{ minWidth: 160, padding: '0.75rem 2rem' }}>
              {saving ? 'Saving...' : '✓ Save Profile'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}