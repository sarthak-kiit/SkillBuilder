// pages/MentorsPage.tsx
// US05: mentee searches mentors by industry — multiple industries selected simultaneously
// US06: mentee filters mentors by specific skills — multiple skills selected simultaneously
import React, { useEffect, useState, useCallback } from 'react';
import { getAllMentors } from '../services/api';
import { MentorProfile } from '../types';
import MentorCard from '../components/MentorCard';

// US05 SRS: "Industry filter shows all available industry categories"
const INDUSTRIES = [
  'Technology', 'FinTech', 'Cloud Computing', 'E-Commerce',
  'Healthcare', 'Education', 'Data Science', 'Consulting', 'Startups',
];

// US06 SRS: "System provides searchable skill categories"
const SKILLS = [
  'Java', 'Spring Boot', 'React', 'Angular', 'AWS', 'Docker',
  'Kubernetes', 'TypeScript', 'Python', 'Microservices',
  'Hibernate', 'Kafka', 'Apache Spark', 'BigQuery', 'Terraform', 'CSS3',
];

const SORT_OPTIONS = [
  { value: 'rating',     label: 'Top Rated' },
  { value: 'sessions',   label: 'Most Sessions' },
  { value: 'experience', label: 'Most Experienced' },
];

export default function MentorsPage() {
  const [mentors,  setMentors]  = useState<MentorProfile[]>([]);
  const [filtered, setFiltered] = useState<MentorProfile[]>([]);
  const [search,   setSearch]   = useState('');

  // US05: multiple industries — array instead of single string
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  // US06: multiple skills — array instead of single string
  const [selectedSkills,     setSelectedSkills]     = useState<string[]>([]);

  const [sortBy,       setSortBy]       = useState<'rating' | 'sessions' | 'experience'>('rating');
  const [loading,      setLoading]      = useState(true);
  const [industryOpen, setIndustryOpen] = useState(true);
  const [skillOpen,    setSkillOpen]    = useState(true);

  useEffect(() => {
    getAllMentors()
      .then(data => { setMentors(data); setFiltered(data); })
      .finally(() => setLoading(false));
  }, []);

  // ── Toggle helpers ─────────────────────────────────────────
  const toggleIndustry = (ind: string) =>
    setSelectedIndustries(prev =>
      prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]);

  const toggleSkill = (skill: string) =>
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);

  // ── Filter + sort logic ────────────────────────────────────
  const applyFilters = useCallback(() => {
    let result = [...mentors];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(m =>
        m.fullName.toLowerCase().includes(q) ||
        m.headline?.toLowerCase().includes(q) ||
        m.company?.toLowerCase().includes(q) ||
        m.skills?.some(s => s.skillName.toLowerCase().includes(q)) ||
        m.industries?.some(i => i.toLowerCase().includes(q))
      );
    }

    // US05: "Multiple industries can be selected simultaneously"
    if (selectedIndustries.length > 0) {
      result = result.filter(m =>
        m.industries?.some(i => selectedIndustries.includes(i))
      );
    }

    // US06: "Multiple skills can be selected simultaneously"
    if (selectedSkills.length > 0) {
      result = result.filter(m =>
        m.skills?.some(s => selectedSkills.includes(s.skillName))
      );
    }

    // US05: "Most relevant results appear first based on exact industry matches"
    if (selectedIndustries.length > 0 || selectedSkills.length > 0) {
      result.sort((a, b) => {
        const aScore =
          (a.industries?.filter(i => selectedIndustries.includes(i)).length ?? 0) +
          (a.skills?.filter(s => selectedSkills.includes(s.skillName)).length ?? 0);
        const bScore =
          (b.industries?.filter(i => selectedIndustries.includes(i)).length ?? 0) +
          (b.skills?.filter(s => selectedSkills.includes(s.skillName)).length ?? 0);
        if (bScore !== aScore) return bScore - aScore;
        return b.averageRating - a.averageRating;
      });
    } else {
      result.sort((a, b) => {
        if (sortBy === 'rating')   return b.averageRating - a.averageRating;
        if (sortBy === 'sessions') return b.totalSessions - a.totalSessions;
        return (b.yearsOfExperience ?? 0) - (a.yearsOfExperience ?? 0);
      });
    }

    setFiltered(result);
  }, [mentors, search, selectedIndustries, selectedSkills, sortBy]);

  useEffect(() => { applyFilters(); }, [applyFilters]);

  const clearFilters = () => {
    setSearch('');
    setSelectedIndustries([]);
    setSelectedSkills([]);
    setSortBy('rating');
  };

  const totalActive = selectedIndustries.length + selectedSkills.length;
  const hasActive   = totalActive > 0 || search.trim() !== '';

  // ── Pill style helper ──────────────────────────────────────
  const pill = (active: boolean, color = '#e94560'): React.CSSProperties => ({
    display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
    padding: '0.3rem 0.75rem', borderRadius: 20, cursor: 'pointer',
    fontSize: '0.78rem', fontWeight: active ? 600 : 400,
    border: `1.5px solid ${active ? color : 'rgba(255,255,255,0.1)'}`,
    background: active ? `${color}1a` : 'rgba(255,255,255,0.03)',
    color: active ? color : 'rgba(255,255,255,0.5)',
    transition: 'all 0.15s', userSelect: 'none' as const,
    whiteSpace: 'nowrap' as const,
  });

  return (
    <div style={{
      display: 'flex', gap: '1.75rem', alignItems: 'flex-start',
      maxWidth: 1300, margin: '0 auto', padding: '1.5rem 2rem 3rem',
      fontFamily: "'DM Sans', sans-serif",
    }}>

      {/* ══ LEFT SIDEBAR ══════════════════════════════════════ */}
      <aside style={{
        width: 256, flexShrink: 0,
        position: 'sticky', top: 80,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 16,
      }}>

        {/* Sidebar header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1rem 1.1rem 0.85rem',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}>
          <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f0f0f0' }}>
            Filters
            {totalActive > 0 && (
              <span style={{
                marginLeft: '0.45rem', fontSize: '0.68rem', fontWeight: 700,
                background: '#e94560', color: 'white',
                padding: '1px 7px', borderRadius: 10,
              }}>{totalActive}</span>
            )}
          </span>
          {hasActive && (
            <button onClick={clearFilters} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '0.75rem', color: '#e94560', fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif", padding: 0,
            }}>Clear all</button>
          )}
        </div>

        <div style={{ padding: '1rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

          {/* Search */}
          <div>
            <div style={{
              fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.7px',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)',
              marginBottom: '0.5rem',
            }}>Search</div>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute', left: '0.7rem', top: '50%',
                transform: 'translateY(-50%)', fontSize: '0.8rem', opacity: 0.35,
                pointerEvents: 'none',
              }}>🔍</span>
              <input className="sb-input"
                placeholder="Name, company, skill…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: '2rem', fontSize: '0.83rem', padding: '0.6rem 0.8rem 0.6rem 2rem' }}
              />
            </div>
          </div>

          {/* Sort */}
          <div>
            <div style={{
              fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.7px',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)',
              marginBottom: '0.5rem',
            }}>Sort By</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {SORT_OPTIONS.map(opt => (
                <button key={opt.value} onClick={() => setSortBy(opt.value as any)}
                  style={{
                    padding: '0.45rem 0.8rem', borderRadius: 8, cursor: 'pointer',
                    textAlign: 'left', fontSize: '0.82rem',
                    fontFamily: "'DM Sans', sans-serif",
                    background: sortBy === opt.value ? 'rgba(233,69,96,0.1)' : 'transparent',
                    border: sortBy === opt.value ? '1px solid rgba(233,69,96,0.3)' : '1px solid transparent',
                    color: sortBy === opt.value ? '#e94560' : 'rgba(255,255,255,0.5)',
                    fontWeight: sortBy === opt.value ? 600 : 400,
                    transition: 'all 0.15s',
                  }}>
                  {sortBy === opt.value && '● '}{opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }} />

          {/* ── US05: Industry multi-select ────────────────── */}
          <div>
            <div onClick={() => setIndustryOpen(p => !p)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                cursor: 'pointer', marginBottom: industryOpen ? '0.6rem' : 0,
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{
                  fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.7px',
                  textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)',
                }}>Industry</span>
                {selectedIndustries.length > 0 && (
                  <span style={{
                    fontSize: '0.68rem', fontWeight: 700,
                    background: '#e94560', color: 'white',
                    padding: '1px 6px', borderRadius: 10,
                  }}>{selectedIndustries.length}</span>
                )}
              </div>
              <span style={{
                fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)',
                display: 'inline-block',
                transform: industryOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
              }}>▼</span>
            </div>

            {industryOpen && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {INDUSTRIES.map(ind => (
                  <button key={ind} type="button" onClick={() => toggleIndustry(ind)}
                    style={pill(selectedIndustries.includes(ind))}>
                    {selectedIndustries.includes(ind) && <span style={{ fontSize: '0.6rem' }}>✓</span>}
                    {ind}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── US06: Skill multi-select ───────────────────── */}
          <div>
            <div onClick={() => setSkillOpen(p => !p)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                cursor: 'pointer', marginBottom: skillOpen ? '0.6rem' : 0,
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{
                  fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.7px',
                  textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)',
                }}>Skills</span>
                {selectedSkills.length > 0 && (
                  <span style={{
                    fontSize: '0.68rem', fontWeight: 700,
                    background: '#48bb78', color: 'white',
                    padding: '1px 6px', borderRadius: 10,
                  }}>{selectedSkills.length}</span>
                )}
              </div>
              <span style={{
                fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)',
                display: 'inline-block',
                transform: skillOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
              }}>▼</span>
            </div>

            {skillOpen && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {SKILLS.map(skill => (
                  <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                    style={pill(selectedSkills.includes(skill), '#48bb78')}>
                    {selectedSkills.includes(skill) && <span style={{ fontSize: '0.6rem' }}>✓</span>}
                    {skill}
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      </aside>

      {/* ══ RIGHT CONTENT ═════════════════════════════════════ */}
      <div style={{ flex: 1, minWidth: 0 }}>

        {/* Page title + result count */}
        <div style={{ marginBottom: '1.25rem' }}>
          <h1 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '2rem', fontWeight: 900, color: '#f0f0f0', marginBottom: '0.2rem',
          }}>Browse Mentors</h1>
          {/* US05 + US06 SRS: "Number of matching mentors is displayed" */}
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem' }}>
            {filtered.length} mentor{filtered.length !== 1 ? 's' : ''} found
            {totalActive > 0 && (
              <span style={{ color: '#e94560', marginLeft: '0.4rem', fontWeight: 600 }}>
                · {totalActive} filter{totalActive > 1 ? 's' : ''} active
              </span>
            )}
          </p>
        </div>

        {/* Active chip strip — click to remove */}
        {totalActive > 0 && (
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '0.4rem',
            padding: '0.7rem 1rem', borderRadius: 12, marginBottom: '1.1rem',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}>
            <span style={{
              fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)',
              alignSelf: 'center', marginRight: '0.2rem',
            }}>Active:</span>

            {selectedIndustries.map(ind => (
              <span key={ind} onClick={() => toggleIndustry(ind)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                  padding: '0.2rem 0.65rem', borderRadius: 20, cursor: 'pointer',
                  fontSize: '0.76rem', fontWeight: 600,
                  background: 'rgba(233,69,96,0.12)',
                  border: '1px solid rgba(233,69,96,0.3)', color: '#e94560',
                }}>
                🏢 {ind} <span style={{ fontSize: '0.6rem' }}>✕</span>
              </span>
            ))}

            {selectedSkills.map(skill => (
              <span key={skill} onClick={() => toggleSkill(skill)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                  padding: '0.2rem 0.65rem', borderRadius: 20, cursor: 'pointer',
                  fontSize: '0.76rem', fontWeight: 600,
                  background: 'rgba(72,187,120,0.12)',
                  border: '1px solid rgba(72,187,120,0.3)', color: '#48bb78',
                }}>
                💡 {skill} <span style={{ fontSize: '0.6rem' }}>✕</span>
              </span>
            ))}

            <button onClick={clearFilters} style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              cursor: 'pointer', fontSize: '0.73rem',
              color: 'rgba(255,255,255,0.25)',
              fontFamily: "'DM Sans', sans-serif",
            }}>Clear all ✕</button>
          </div>
        )}

        {/* Section divider */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: '1.1rem', paddingBottom: '0.7rem',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          <h2 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '1rem', fontWeight: 700, color: '#f0f0f0', margin: 0,
          }}>
            {filtered.length} Mentor{filtered.length !== 1 ? 's' : ''} Found
          </h2>
          <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.3)' }}>
            {SORT_OPTIONS.find(o => o.value === sortBy)?.label}
            {totalActive > 0 && ' · by relevance'}
          </span>
        </div>

        {/* Results grid */}
        {loading ? (
          <div className="sb-spinner"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'rgba(255,255,255,0.4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem', color: '#f0f0f0' }}>
              No mentors found
            </div>
            <div style={{ fontSize: '0.88rem', marginBottom: '1.5rem' }}>
              Try removing some filters or broadening your search
            </div>
            <button className="btn-accent" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="mentor-grid">
            {filtered.map(m => <MentorCard key={m.id} mentor={m} />)}
          </div>
        )}
      </div>
    </div>
  );
}