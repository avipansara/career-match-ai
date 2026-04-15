import { useState } from 'react';
import { ResumeUpload } from '../components/ResumeUpload';
import { JobInput } from '../components/JobInput';
import { MatchDashboard } from '../components/MatchDashboard';
import { ResumeEditor } from '../components/ResumeEditor';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';

export function Home() {
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [matchData, setMatchData] = useState<any>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleRunAnalysis = async () => {
    if (!resumeId || !jobId) return;
    setIsAnalyzing(true);
    setError('');

    try {
      const res = await fetch('http://localhost:8080/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume_id: resumeId, job_id: jobId })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to analyze match');
      }

      const data = await res.json();
      setMatchData(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while matching.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (showEditor && resumeId && jobId) {
    return <ResumeEditor resumeId={resumeId} jobId={jobId} onCancel={() => setShowEditor(false)} />;
  }

  if (matchData) {
    return <MatchDashboard matchData={matchData} onBack={() => setMatchData(null)} onTailor={() => setShowEditor(true)} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
        gap: '30px'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>1. Upload Resume</h2>
          <ResumeUpload onUploadSuccess={(id) => setResumeId(id)} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>2. Job Description</h2>
          <JobInput onJobSubmitted={(id) => setJobId(id)} />
        </div>
      </div>

      {error && (
        <div style={{ color: '#ef4444', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <button
          className="btn-primary"
          style={{ fontSize: '1.1rem', padding: '16px 40px' }}
          disabled={!resumeId || !jobId || isAnalyzing}
          onClick={handleRunAnalysis}
        >
          {isAnalyzing ? <Loader2 className="spin" size={20} /> : <Sparkles size={20} />}
          {isAnalyzing ? 'Analyzing Match...' : 'Analyze Match & Tailor Resume'}
        </button>
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
