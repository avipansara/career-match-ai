import { useState } from 'react';
import { CheckCircle, AlertCircle, Loader2, Link as LinkIcon, AlignLeft } from 'lucide-react';

interface JobInputProps {
  onJobSubmitted: (jobId: string) => void;
}

type TabMode = 'text' | 'url';

export function JobInput({ onJobSubmitted }: JobInputProps) {
  const [tab, setTab] = useState<TabMode>('text');
  const [jobText, setJobText] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async () => {
    // Basic validation
    if (tab === 'text' && !jobText.trim()) return;
    if (tab === 'url' && !jobUrl.trim()) return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const payload = tab === 'text' 
        ? { type: 'text', content: jobText }
        : { type: 'url', content: jobUrl };

      // Make sure the Go backend `POST /api/job` exists to handle this
      const res = await fetch('http://localhost:8080/api/job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error('Failed to process job description');
      }

      const data = await res.json();
      setStatus('success');
      onJobSubmitted(data.job_id);

    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err.message || 'Something went wrong.');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
      
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button 
          onClick={() => { setTab('text'); setStatus('idle'); }}
          style={{
            flex: 1, padding: '10px', borderRadius: '6px', cursor: 'pointer',
            border: '1px solid',
            borderColor: tab === 'text' ? 'var(--primary)' : 'var(--border)',
            background: tab === 'text' ? 'var(--accent-bg)' : 'transparent',
            color: tab === 'text' ? 'var(--primary)' : 'var(--text-muted)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <AlignLeft size={18} /> Paste Text
        </button>
        <button 
          onClick={() => { setTab('url'); setStatus('idle'); }}
          style={{
            flex: 1, padding: '10px', borderRadius: '6px', cursor: 'pointer',
            border: '1px solid',
            borderColor: tab === 'url' ? 'var(--primary)' : 'var(--border)',
            background: tab === 'url' ? 'var(--accent-bg)' : 'transparent',
            color: tab === 'url' ? 'var(--primary)' : 'var(--text-muted)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <LinkIcon size={18} /> Import URL
        </button>
      </div>

      {/* Input Area */}
      <div style={{ flex: 1, display: 'flex', minHeight: '180px' }}>
        {tab === 'text' ? (
          <textarea
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            disabled={status === 'success'}
            placeholder="Paste the target job description here..."
            style={{
              width: '100%',
              resize: 'none',
              padding: '16px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--bg-dark)',
              color: 'var(--text-main)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.95rem'
            }}
          />
        ) : (
          <div style={{ width: '100%', display: 'flex', alignItems: 'center' }}>
            <input
              type="url"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              disabled={status === 'success'}
              placeholder="https://linkedin.com/jobs/view/..."
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--bg-dark)',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.95rem'
              }}
            />
          </div>
        )}
      </div>

      {/* Footer / Actions */}
      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
          {status === 'success' && <><CheckCircle size={18} color="#10b981" /><span style={{ color: '#10b981' }}>Job Processed</span></>}
          {status === 'error' && <><AlertCircle size={18} color="#ef4444" /><span style={{ color: '#ef4444' }}>{errorMessage}</span></>}
          {status === 'submitting' && <><Loader2 size={18} className="spin" color="var(--primary)" /><span style={{ color: 'var(--text-muted)' }}>Processing...</span></>}
        </div>

        <button 
          className="btn-primary" 
          onClick={handleSubmit} 
          disabled={status === 'submitting' || status === 'success' || (tab === 'text' ? !jobText.trim() : !jobUrl.trim())}
        >
          Submit Job
        </button>
      </div>
    </div>
  );
}
