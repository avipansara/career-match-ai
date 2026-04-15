import { useRef, useState } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface ResumeUploadProps {
  onUploadSuccess: (resumeId: string) => void;
}

export function ResumeUpload({ onUploadSuccess }: ResumeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus('idle');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    setErrorMessage('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:8080/api/resume/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Upload failed');
      }

      const data = await res.json();
      setStatus('success');
      onUploadSuccess(data.resume_id);
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err.message || 'Something went wrong during upload.');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <input
        type="file"
        accept=".pdf,.docx"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      
      <div 
        onClick={() => status !== 'uploading' && fileInputRef.current?.click()}
        style={{
          border: '2px dashed var(--border)',
          borderRadius: '8px',
          padding: '40px 20px',
          textAlign: 'center',
          cursor: status === 'uploading' ? 'default' : 'pointer',
          background: 'var(--bg-dark)',
          transition: 'all 0.2s',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px'
        }}
        onMouseOver={e => {
          if (status !== 'uploading') e.currentTarget.style.borderColor = 'var(--primary)';
        }}
        onMouseOut={e => {
          e.currentTarget.style.borderColor = 'var(--border)';
        }}
      >
        <UploadCloud size={48} color={status === 'success' ? '#10b981' : 'var(--text-muted)'} />
        
        <div>
          {file ? (
            <p style={{ fontWeight: 500, color: 'var(--text-main)' }}>{file.name}</p>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Click to browse or drag PDF/DOCX here</p>
          )}
        </div>
      </div>

      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
          {status === 'success' && <><CheckCircle size={18} color="#10b981" /><span style={{ color: '#10b981' }}>Uploaded Successfully</span></>}
          {status === 'error' && <><AlertCircle size={18} color="#ef4444" /><span style={{ color: '#ef4444' }}>{errorMessage}</span></>}
          {status === 'uploading' && <><Loader2 size={18} className="spin" color="var(--primary)" /><span style={{ color: 'var(--text-muted)' }}>Uploading...</span></>}
        </div>

        <button 
          className="btn-primary" 
          onClick={handleUpload} 
          disabled={!file || status === 'uploading' || status === 'success'}
        >
          Upload
        </button>
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
