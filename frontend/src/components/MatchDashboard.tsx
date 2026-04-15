import { ArrowLeft, CheckCircle2, XCircle, Target, Briefcase, GraduationCap, Sparkles } from 'lucide-react';

interface MatchDashboardProps {
  matchData: {
    overall_score: number;
    skills_match: number;
    keyword_match: number;
    experience_match: number;
    education_match: number;
    missing_keywords: string[];
    matched_keywords: string[];
  };
  onBack: () => void;
  onTailor: () => void;
}

export function MatchDashboard({ matchData, onBack, onTailor }: MatchDashboardProps) {
  // Determine color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981'; // Green
    if (score >= 60) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const primaryColor = getScoreColor(matchData.overall_score);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', animation: 'fadeIn 0.5s ease-out' }}>
      <button 
        onClick={onBack}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px', 
          background: 'none', border: 'none', color: 'var(--text-muted)',
          cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem', width: 'fit-content'
        }}
      >
        <ArrowLeft size={18} /> Back to Edit
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: '30px' }}>
        
        {/* Overall Score Circle */}
        <div className="glass-panel" style={{ padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Overall Match</h2>
          <div style={{
            position: 'relative', width: '150px', height: '150px', 
            borderRadius: '50%', background: `conic-gradient(${primaryColor} ${matchData.overall_score}%, var(--border) 0)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <div style={{
              position: 'absolute', width: '130px', height: '130px',
              borderRadius: '50%', background: 'var(--bg-card)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-main)'
            }}>
              {matchData.overall_score}%
            </div>
          </div>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '10px' }}>
             {matchData.overall_score >= 80 ? "Great candidate for this role!" : matchData.overall_score >= 60 ? "Good match, but tailoring required." : "Significant gaps identified."}
          </p>
        </div>

        {/* Detailed Breakdown */}
        <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Score Breakdown</h2>
          
          <ScoreBar icon={<Target size={18}/>} label="Skills Alignment" score={matchData.skills_match} />
          <ScoreBar icon={<Briefcase size={18}/>} label="Experience Fit" score={matchData.experience_match} />
          <ScoreBar icon={<GraduationCap size={18}/>} label="Education/Certifications" score={matchData.education_match} />
          
        </div>
      </div>

      {/* Keywords Gap Analysis */}
      <div className="glass-panel" style={{ padding: '30px' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Keyword Gap Analysis</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '30px' }}>
          
          <div>
            <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--text-main)' }}>
              <CheckCircle2 color="#10b981" size={18} /> Matched Keywords
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {matchData.matched_keywords.length > 0 ? matchData.matched_keywords.map((kw, i) => (
                <span key={i} style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '6px 12px', borderRadius: '16px', fontSize: '0.85rem', border: '1px solid rgba(16,185,129,0.2)' }}>
                  {kw}
                </span>
              )) : <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No direct matches found.</span>}
            </div>
          </div>

          <div>
             <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--text-main)' }}>
              <XCircle color="#ef4444" size={18} /> Missing Requirements
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {matchData.missing_keywords.length > 0 ? matchData.missing_keywords.map((kw, i) => (
                <span key={i} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '6px 12px', borderRadius: '16px', fontSize: '0.85rem', border: '1px solid rgba(239,68,68,0.2)' }}>
                  {kw}
                </span>
              )) : <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>You hit all the requirements!</span>}
            </div>
          </div>
          
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <button className="btn-primary" style={{ padding: '16px 40px', fontSize: '1.1rem' }} onClick={onTailor}>
          <Sparkles size={20} /> Generate AI Tailored Edits
        </button>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

function ScoreBar({ icon, label, score }: { icon: any, label: string, score: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ width: '180px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
        <span style={{ color: 'var(--primary)' }}>{icon}</span> {label}
      </div>
      <div style={{ flex: 1, height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score}%`, background: 'var(--primary)', borderRadius: '4px' }}></div>
      </div>
      <div style={{ width: '40px', textAlign: 'right', fontWeight: 600 }}>{score}%</div>
    </div>
  )
}
