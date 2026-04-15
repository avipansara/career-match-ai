import { useState, useEffect } from 'react';
import { Download, Loader2, Sparkles, AlertCircle, LayoutTemplate, Columns } from 'lucide-react';

interface ResumeEditorProps {
  resumeId: string;
  jobId: string;
  onCancel: () => void;
}

export function ResumeEditor({ resumeId, jobId, onCancel }: ResumeEditorProps) {
  const [resumeData, setResumeData] = useState<any>(null);
  const [bullets, setBullets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editedBullets, setEditedBullets] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'builder' | 'copilot'>('builder'); // Dual Mode!

  useEffect(() => {
    fetch('http://localhost:8080/api/tailor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume_id: resumeId, job_id: jobId })
    })
      .then(r => {
        if (!r.ok) throw new Error('API Error: Did you provide API Key? Fallback mock should work.');
        return r.json();
      })
      .then(data => {
        setResumeData(data);
        setBullets(data.experience || []);
        setEditedBullets((data.experience || []).map((x: any) => x.optimized));
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [resumeId, jobId]);

  const handleExport = () => {
    window.print();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (loading) return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px', gap: '16px', color: 'var(--text-muted)'}}>
      <Loader2 className="spin" size={32} color="var(--primary)" /> 
      <span>AI is rewriting your resume...</span>
    </div>
  );

  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}><AlertCircle /> {error}</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', animation: 'fadeIn 0.5s ease-out' }}>
      
      {/* Top Navigation Bar */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn-primary" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-main)' }} onClick={onCancel}>
          &larr; Back to Dashboard
        </button>
        
        {/* View Mode Toggle */}
        <div style={{ display: 'flex', background: 'var(--bg-dark)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border)' }}>
          <button 
            onClick={() => setViewMode('builder')}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: 'none', 
              background: viewMode === 'builder' ? 'var(--primary)' : 'transparent',
              color: viewMode === 'builder' ? '#fff' : 'var(--text-muted)',
              borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, transition: 'all 0.2s'
             }}
          >
            <LayoutTemplate size={18} /> Clean Template Mode
          </button>
          <button 
            onClick={() => setViewMode('copilot')}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: 'none', 
              background: viewMode === 'copilot' ? 'var(--primary)' : 'transparent',
              color: viewMode === 'copilot' ? '#fff' : 'var(--text-muted)',
              borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, transition: 'all 0.2s'
             }}
          >
            <Columns size={18} /> Side-by-Side Mode
          </button>
        </div>

        <button className="btn-primary" onClick={handleExport} disabled={viewMode === 'copilot'}>
          <Download size={18} /> Export PDF
        </button>
      </div>

      {viewMode === 'builder' ? (
        // ============================================
        // MODE 1: THE CLEAN WEB BUILDER (Printable ATS format)
        // ============================================
        <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="no-print" style={{ padding: '30px', borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem', marginBottom: '10px' }}>
              <Sparkles color="var(--primary)" /> Clean Template Builder
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              We've injected your AI rewrites directly into a clean, ATS-friendly framework. Tweak the textboxes below, then hit Export to generate a perfect PDF!
            </p>
          </div>

          {/* Printable Document Node */}
          <div className="resume-document" style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '40px' }}>
            {resumeData?.name && (
              <h1 className="print-element" style={{ color: 'var(--text-main)', borderBottom: '2px solid var(--border)', paddingBottom: '16px', fontSize: '2.5rem', margin: 0 }}>
                {resumeData.name}
              </h1>
            )}

            {resumeData?.skills?.length > 0 && (
              <div className="print-section">
                <h2 className="print-element" style={{ color: 'var(--primary)', fontSize: '1.25rem', marginBottom: '8px', fontWeight: 600 }}>Skills</h2>
                <p className="print-element" style={{ color: 'var(--text-main)', fontSize: '1rem', lineHeight: '1.6', margin: 0 }}>{resumeData.skills.join(' • ')}</p>
              </div>
            )}
            
            <div className="print-section">
              <h2 className="print-element" style={{ color: 'var(--primary)', fontSize: '1.25rem', marginBottom: '16px', fontWeight: 600 }}>
                Professional Experience
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {bullets.map((b, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="no-print" style={{ display: 'flex', gap: '12px', padding: '12px 16px', background: 'var(--bg-dark)', borderRadius: '8px', borderLeft: '3px solid var(--border)', color: 'var(--text-muted)' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)', minWidth: '70px', fontSize: '0.9rem' }}>Original:</span>
                      <span style={{ fontSize: '0.9rem' }}>{b.original}</span>
                    </div>
                    
                    <div style={{ position: 'relative' }}>
                      <textarea
                        value={editedBullets[i] || ''}
                        onChange={(e) => {
                          const newB = [...editedBullets];
                          newB[i] = e.target.value;
                          setEditedBullets(newB);
                        }}
                        className="editable-textarea"
                        style={{
                          width: '100%',
                          minHeight: '60px',
                          padding: '16px',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          background: 'var(--bg-dark)',
                          color: 'var(--text-main)',
                          fontFamily: 'inherit',
                          fontSize: '1rem',
                          lineHeight: '1.6',
                          resize: 'vertical'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {resumeData?.education?.length > 0 && (
              <div className="print-section">
                <h2 className="print-element" style={{ color: 'var(--primary)', fontSize: '1.25rem', marginBottom: '8px', fontWeight: 600 }}>Education</h2>
                {resumeData.education.map((edu: string, i: number) => (
                  <p key={i} className="print-element" style={{ color: 'var(--text-main)', fontSize: '1rem', lineHeight: '1.6', margin: 0 }}>{edu}</p>
                ))}
              </div>
            )}
            
            {resumeData?.projects?.length > 0 && (
              <div className="print-section">
                <h2 className="print-element" style={{ color: 'var(--primary)', fontSize: '1.25rem', marginBottom: '8px', fontWeight: 600 }}>Projects</h2>
                {resumeData.projects.map((proj: string, i: number) => (
                  <p key={i} className="print-element" style={{ color: 'var(--text-main)', fontSize: '1rem', lineHeight: '1.6', margin: 0 }}>{proj}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        // ============================================
        // MODE 2: THE SIDE-BY-SIDE COPILOT 
        // ============================================
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '30px', height: '800px' }}>
          
          {/* LEFT: Original PDF Embed */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px', background: 'var(--bg-dark)', borderBottom: '1px solid var(--border)', textAlign: 'center', fontWeight: 'bold' }}>
              Your Original Resume (PDF)
            </div>
            {/* Embed the PDF statically hosted by Go */}
            <object 
              data={`http://localhost:8080/uploads/${resumeId}.pdf`} 
              type="application/pdf" 
              width="100%" 
              height="100%"
              style={{ flexGrow: 1 }}
            >
              <p style={{ padding: '20px', textAlign: 'center' }}>PDF couldn't be loaded natively. Please check if the Go server is hosting static files.</p>
            </object>
          </div>

          {/* RIGHT: AI Copilot Suggestions */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem', marginBottom: '10px' }}>
              <Sparkles color="var(--primary)" /> AI Copilot Suggestions
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              Copy these optimized bullet points manually into your original document file if you prefer to retain your exact graphic layout!
            </p>

            {bullets.map((b, i) => (
              <div key={i} style={{ background: 'var(--bg-dark)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.2)' }}>
                  Targeted Revision
                </div>
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <p style={{ fontSize: '1rem', lineHeight: '1.6', color: 'var(--text-main)', margin: 0 }}>
                    {b.optimized}
                  </p>
                  <button 
                    onClick={() => copyToClipboard(b.optimized)}
                    style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid #10b981', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'bold', width: 'fit-content' }}>
                    Copy to Clipboard
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Advanced Print Styling injected explicitly for Builder Mode */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @media print {
          body { background: #fff !important; color: #000 !important; }
          .no-print { display: none !important; }
          .glass-panel { border: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; margin: 0 !important; }
          .resume-document { background: #fff !important; padding: 0 !important; color: #000 !important; }
          .print-element { color: #000 !important; border-color: #000 !important; }
          h2.print-element { color: #333 !important; }
          .editable-textarea { 
            border: none !important; 
            background: transparent !important; 
            color: #000 !important; 
            resize: none !important; 
            height: auto !important; 
            padding: 0 !important;
            font-size: 11pt !important;
            line-height: 1.4 !important;
            margin-bottom: 8px !important;
            overflow: hidden !important;
          }
          header, footer { display: none !important; }
        }
      `}</style>
    </div>
  );
}
