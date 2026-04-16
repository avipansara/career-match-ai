import { useState, useEffect, useMemo } from 'react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { ResumeDocument, type ResumeDocumentData } from './ResumeTemplate';
import { Download, Loader2, Sparkles, AlertCircle, LayoutTemplate, Columns, Eye } from 'lucide-react';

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
  const [viewMode, setViewMode] = useState<'builder' | 'copilot' | 'preview'>('builder');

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

  // Build the PDF data from the current editor state
  const pdfData: ResumeDocumentData = useMemo(() => ({
    name: resumeData?.name || '',
    skills: resumeData?.skills || [],
    experience: editedBullets,
    education: resumeData?.education || [],
    projects: resumeData?.projects || [],
    certifications: resumeData?.certifications || [],
  }), [resumeData, editedBullets]);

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
            <LayoutTemplate size={18} /> Editor
          </button>
          <button 
            onClick={() => setViewMode('preview')}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: 'none', 
              background: viewMode === 'preview' ? 'var(--primary)' : 'transparent',
              color: viewMode === 'preview' ? '#fff' : 'var(--text-muted)',
              borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, transition: 'all 0.2s'
             }}
          >
            <Eye size={18} /> Live PDF Preview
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
            <Columns size={18} /> Side-by-Side
          </button>
        </div>

        {/* PDF Download Button */}
        <PDFDownloadLink
          document={<ResumeDocument data={pdfData} />}
          fileName={`${(resumeData?.name || 'resume').replace(/\s+/g, '_')}_tailored.pdf`}
          style={{ textDecoration: 'none' }}
        >
          {({ loading: pdfLoading }) => (
            <button className="btn-primary" disabled={pdfLoading}>
              {pdfLoading ? <Loader2 className="spin" size={18} /> : <Download size={18} />}
              {pdfLoading ? 'Generating...' : 'Download PDF'}
            </button>
          )}
        </PDFDownloadLink>
      </div>

      {viewMode === 'builder' && (
        // ============================================
        // MODE 1: THE EDITOR (Editable text areas)
        // ============================================
        <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="no-print" style={{ padding: '30px', borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem', marginBottom: '10px' }}>
              <Sparkles color="var(--primary)" /> Resume Editor
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              Edit your AI-optimized bullet points below. Switch to <strong>Live PDF Preview</strong> to see changes rendered in real-time as a downloadable PDF!
            </p>
          </div>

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
      )}

      {viewMode === 'preview' && (
        // ============================================
        // MODE 2: LIVE PDF PREVIEW (Real-time rendering)
        // ============================================
        <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 30px', borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Eye size={20} color="var(--primary)" />
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Live PDF Preview</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                This is a real-time preview of your final PDF. Switch to Editor mode to make changes — they'll reflect here instantly.
              </p>
            </div>
          </div>
          <div style={{ height: '85vh', background: '#4a4a4a' }}>
            <PDFViewer
              width="100%"
              height="100%"
              showToolbar={true}
              style={{ border: 'none' }}
            >
              <ResumeDocument data={pdfData} />
            </PDFViewer>
          </div>
        </div>
      )}

      {viewMode === 'copilot' && (
        // ============================================
        // MODE 3: SIDE-BY-SIDE (Editor + Live PDF)
        // ============================================
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '20px', height: '85vh' }}>
          
          {/* LEFT: Edit Panel */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={18} color="var(--primary)" />
              <span style={{ fontWeight: 600 }}>Edit Content</span>
            </div>
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {bullets.map((b, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '8px', padding: '8px 12px', background: 'var(--bg-dark)', borderRadius: '6px', borderLeft: '3px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-main)', minWidth: '55px' }}>Original:</span>
                    <span>{b.original}</span>
                  </div>
                  <textarea
                    value={editedBullets[i] || ''}
                    onChange={(e) => {
                      const newB = [...editedBullets];
                      newB[i] = e.target.value;
                      setEditedBullets(newB);
                    }}
                    style={{
                      width: '100%',
                      minHeight: '50px',
                      padding: '12px',
                      borderRadius: '6px',
                      border: '1px solid var(--border)',
                      background: 'var(--bg-dark)',
                      color: 'var(--text-main)',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                      lineHeight: '1.5',
                      resize: 'vertical'
                    }}
                  />
                  <button
                    onClick={() => copyToClipboard(editedBullets[i] || b.optimized)}
                    style={{ 
                      background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', 
                      border: '1px solid rgba(16,185,129,0.3)', padding: '6px 12px', 
                      borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', 
                      fontWeight: 600, width: 'fit-content', fontSize: '0.8rem'
                    }}
                  >
                    Copy
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Live PDF */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Eye size={18} color="var(--primary)" />
              <span style={{ fontWeight: 600 }}>Live PDF Output</span>
            </div>
            <div style={{ flex: 1, background: '#4a4a4a' }}>
              <PDFViewer
                width="100%"
                height="100%"
                showToolbar={false}
                style={{ border: 'none' }}
              >
                <ResumeDocument data={pdfData} />
              </PDFViewer>
            </div>
          </div>

        </div>
      )}

      {/* Styling */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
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
