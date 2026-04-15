
import { Home } from './pages/Home'
import './index.css'

function App() {
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '40px 20px',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <header style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>
          Career Match AI
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Tailor your resume instantly to ace your next job application.
        </p>
      </header>

      <main style={{ flex: 1 }}>
        <Home />
      </main>

      <footer style={{ marginTop: '60px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        <p>© 2026 Career Match AI. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
