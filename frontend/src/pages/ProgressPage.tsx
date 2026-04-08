import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProgress, saveSessionNote, getNextSkillSuggestions, getSessionsForUser } from '../services/api';
import { SessionNoteDTO, SessionDTO } from '../types';

// All skills a mentee might tag — combined from common skills list
const ALL_SKILLS = [
  'Java', 'Spring Boot', 'Python', 'React', 'Angular', 'TypeScript',
  'AWS', 'Docker', 'Kubernetes', 'MySQL', 'MongoDB', 'Microservices',
  'REST APIs', 'Git', 'Agile/Scrum', 'Machine Learning', 'Data Analysis',
  'DevOps', 'Node.js', 'System Design', 'Spring Security', 'Hibernate',
  'Apache Spark', 'Kafka', 'BigQuery', 'Terraform', 'CSS3'
];

// Inline note editor for a completed session
function NoteEditor({ session, existingNote, menteeId, onSaved }: {
  session: SessionDTO;
  existingNote: SessionNoteDTO | null;
  menteeId: number;
  onSaved: (note: SessionNoteDTO) => void;
}) {
  const [notes, setNotes] = useState(existingNote?.notes ?? '');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(existingNote?.skillsTags ?? []);
  const [customSkill, setCustomSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  const toggleSkill = (skill: string) =>
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);

  const addCustom = () => {
    const s = customSkill.trim();
    if (!s || selectedSkills.includes(s)) return;
    setSelectedSkills(prev => [...prev, s]);
    setCustomSkill('');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const saved = await saveSessionNote(menteeId, {
        sessionId: session.id,
        notes: notes.trim() || undefined,
        skillsTags: selectedSkills,
      });
      onSaved(saved);
      setOpen(false);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          marginTop: '0.75rem', background: 'transparent',
          border: '1px solid var(--border)', borderRadius: 8,
          padding: '0.35rem 0.85rem', cursor: 'pointer',
          color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 500
        }}>
        {existingNote ? '✏️ Edit Notes & Skills' : '📝 Add Notes & Tag Skills'}
      </button>
    );
  }

  return (
    <div style={{
      marginTop: '0.75rem',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(233,69,96,0.2)',
      borderRadius: 12, padding: '1rem'
    }}>
      {/* Notes textarea */}
      <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '0.4rem' }}>
        Personal Notes
      </label>
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        rows={3}
        placeholder="What did you learn? What will you practice next?"
        style={{
          width: '100%', borderRadius: 8, padding: '0.6rem 0.8rem',
          background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)',
          color: 'var(--text-main)', fontSize: '0.88rem',
          resize: 'vertical', fontFamily: 'inherit', marginBottom: '1rem'
        }}
      />

      {/* Skill tags */}
      <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '0.5rem' }}>
        Skills Covered in This Session
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {ALL_SKILLS.map(skill => (
          <button key={skill} type="button" onClick={() => toggleSkill(skill)}
            style={{
              padding: '0.25rem 0.7rem', borderRadius: 20, cursor: 'pointer',
              fontSize: '0.78rem', fontWeight: 500,
              border: selectedSkills.includes(skill) ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              background: selectedSkills.includes(skill) ? 'rgba(233,69,96,0.12)' : 'transparent',
              color: selectedSkills.includes(skill) ? 'var(--accent)' : 'var(--text-muted)',
            }}>
            {selectedSkills.includes(skill) ? '✓ ' : '+ '}{skill}
          </button>
        ))}
      </div>

      {/* Custom skill input */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <input
          value={customSkill}
          onChange={e => setCustomSkill(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addCustom()}
          placeholder="Add custom skill..."
          style={{
            flex: 1, borderRadius: 8, padding: '0.4rem 0.75rem',
            background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)',
            color: 'var(--text-main)', fontSize: '0.85rem', fontFamily: 'inherit'
          }}
        />
        <button onClick={addCustom} className="btn-ghost"
          style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}>
          + Add
        </button>
      </div>

      {/* Selected skills preview */}
      {selectedSkills.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem' }}>
          {selectedSkills.map(s => (
            <span key={s} onClick={() => toggleSkill(s)}
              style={{
                padding: '0.2rem 0.6rem', borderRadius: 20, cursor: 'pointer',
                fontSize: '0.75rem', fontWeight: 600,
                background: 'rgba(233,69,96,0.15)', color: 'var(--accent)',
                border: '1px solid rgba(233,69,96,0.3)'
              }}>
              {s} ×
            </span>
          ))}
        </div>
      )}

      {error && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button className="btn-accent" onClick={handleSave} disabled={saving}
          style={{ fontSize: '0.82rem', padding: '0.4rem 1rem', opacity: saving ? 0.7 : 1 }}>
          {saving ? 'Saving...' : '✓ Save'}
        </button>
        <button className="btn-ghost" onClick={() => setOpen(false)}
          style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const { user } = useAuth();
  const [progressNotes, setProgressNotes] = useState<SessionNoteDTO[]>([]);
  const [completedSessions, setCompletedSessions] = useState<SessionDTO[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [notes, sessions, sugg] = await Promise.all([
        getProgress(user.userId).catch(() => []),
        getSessionsForUser(user.userId).catch(() => []),
        getNextSkillSuggestions(user.userId).catch(() => []),
      ]);
      setProgressNotes(notes);
      // Only COMPLETED sessions are relevant for progress
      setCompletedSessions((sessions as SessionDTO[]).filter(s => s.status === 'COMPLETED'));
      setSuggestions(sugg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user]);

  const handleNoteSaved = (savedNote: SessionNoteDTO) => {
    setProgressNotes(prev => {
      const exists = prev.find(n => n.sessionId === savedNote.sessionId);
      if (exists) return prev.map(n => n.sessionId === savedNote.sessionId ? savedNote : n);
      return [savedNote, ...prev];
    });
    // Refresh suggestions after saving new skill tags
    if (user) getNextSkillSuggestions(user.userId).then(setSuggestions).catch(() => {});
  };

  // Merge: completed sessions + their notes (some sessions may not have notes yet)
  const notesBySessionId = new Map(progressNotes.map(n => [n.sessionId, n]));

  // All unique skills tagged across all sessions
  const allTaggedSkills = [...new Set(progressNotes.flatMap(n => n.skillsTags))];

  if (loading) return <div className="sb-spinner"><div className="spinner" /></div>;

  return (
    <div className="sb-page">

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.3rem' }}>
          My Learning Progress
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Track skills covered, add notes, and see what to learn next
        </p>
      </div>

      {/* Stats row */}
      <div className="stats-grid mb-4">
        <div className="sb-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{completedSessions.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Sessions Completed</div>
        </div>
        <div className="sb-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{allTaggedSkills.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Skills Covered</div>
        </div>
        <div className="sb-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{progressNotes.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Notes Written</div>
        </div>
        <div className="sb-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{suggestions.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Skills Remaining</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>

        {/* Left: session timeline */}
        <div>
          <h2 className="sb-section-title" style={{ marginBottom: '1rem' }}>
            Session History
          </h2>

          {completedSessions.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '3rem 1rem',
              border: '1px dashed var(--border)', borderRadius: 12,
              color: 'var(--text-muted)'
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📚</div>
              <p style={{ fontWeight: 600, marginBottom: '0.4rem' }}>No completed sessions yet</p>
              <p style={{ fontSize: '0.85rem' }}>Your progress will appear here after your first session is completed.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {completedSessions.map(session => {
                const note = notesBySessionId.get(session.id) ?? null;
                return (
                  <div key={session.id} className="sb-card" style={{ padding: '1.25rem 1.5rem' }}>

                    {/* Session header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                          with {session.mentorName}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          📅 {new Date(session.scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                          &nbsp;·&nbsp;⏱ {session.durationMinutes} min
                        </div>
                        {session.agenda && (
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                            📋 {session.agenda}
                          </div>
                        )}
                      </div>
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.65rem',
                        borderRadius: 20, background: 'rgba(72,187,120,0.15)',
                        color: 'var(--success)', border: '1px solid rgba(72,187,120,0.3)'
                      }}>
                        ✓ Completed
                      </span>
                    </div>

                    {/* Skills tagged */}
                    {note && note.skillsTags.length > 0 && (
                      <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {note.skillsTags.map(skill => (
                          <span key={skill} style={{
                            padding: '0.2rem 0.65rem', borderRadius: 20,
                            fontSize: '0.75rem', fontWeight: 600,
                            background: 'rgba(233,69,96,0.1)', color: 'var(--accent)',
                            border: '1px solid rgba(233,69,96,0.25)'
                          }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Personal notes */}
                    {note?.notes && (
                      <div style={{
                        marginTop: '0.75rem', padding: '0.65rem 0.85rem',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--border)',
                        borderRadius: 8, fontSize: '0.87rem',
                        color: 'var(--text-muted)', lineHeight: 1.6
                      }}>
                        💬 {note.notes}
                      </div>
                    )}

                    {/* Note editor */}
                    <NoteEditor
                      session={session}
                      existingNote={note}
                      menteeId={user!.userId}
                      onSaved={handleNoteSaved}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Skills covered */}
          {allTaggedSkills.length > 0 && (
            <div className="sb-card" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                🎯 Skills Covered
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {allTaggedSkills.map(skill => (
                  <span key={skill} style={{
                    padding: '0.25rem 0.7rem', borderRadius: 20,
                    fontSize: '0.78rem', fontWeight: 600,
                    background: 'rgba(72,187,120,0.12)', color: 'var(--success)',
                    border: '1px solid rgba(72,187,120,0.25)'
                  }}>
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* US23: next-skill suggestions */}
          {suggestions.length > 0 && (
            <div className="sb-card" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                💡 Suggested Next Skills
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                From your desired skills list, not yet covered in sessions
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {suggestions.map(skill => (
                  <div key={skill} style={{
                    padding: '0.45rem 0.75rem', borderRadius: 8,
                    background: 'rgba(233,69,96,0.07)',
                    border: '1px solid rgba(233,69,96,0.2)',
                    fontSize: '0.85rem', color: 'var(--text-main)',
                    display: 'flex', alignItems: 'center', gap: '0.5rem'
                  }}>
                    <span style={{ color: 'var(--accent)' }}>→</span> {skill}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state for sidebar */}
          {allTaggedSkills.length === 0 && suggestions.length === 0 && (
            <div className="sb-card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🌱</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Tag skills in your completed sessions to track your progress and get next-step suggestions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}