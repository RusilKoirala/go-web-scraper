import { useState } from 'react'
import { useAuth } from './useAuth'
import PostsPage from './pages/PostsPage'
import FeedsPage from './pages/FeedsPage'
import AuthPage from './pages/AuthPage'
import './index.css'

type Page = 'posts' | 'feeds' | 'account'

const NAV: { id: Page; label: string }[] = [
  { id: 'posts',   label: 'Articles' },
  { id: 'feeds',   label: 'Feeds'    },
  { id: 'account', label: 'Account'  },
]

export default function App() {
  const [page, setPage] = useState<Page>('posts')
  const { apiKey, user, error, loading, login, register, logout } = useAuth()

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* Sidebar */}
      <aside style={{
        width: 200,
        flexShrink: 0,
        background: 'var(--bg)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        padding: '0',
      }}>

        {/* Logo */}
        <div style={{
          padding: '1.25rem 1.25rem 0',
          marginBottom: '1.75rem',
        }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--white)', letterSpacing: '-0.2px' }}>
            RSS Reader
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.15rem' }}>
            Go Web Scraper
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1px', padding: '0 0.5rem' }}>
          {NAV.map(n => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '0.5rem 0.75rem',
                borderRadius: 6,
                border: 'none',
                background: page === n.id ? 'var(--surface-2)' : 'transparent',
                color: page === n.id ? 'var(--white)' : 'var(--sub)',
                fontWeight: page === n.id ? 500 : 400,
                fontSize: '0.85rem',
                transition: 'background 0.1s, color 0.1s',
              }}
              onMouseEnter={e => {
                if (page !== n.id) e.currentTarget.style.color = 'var(--text)'
              }}
              onMouseLeave={e => {
                if (page !== n.id) e.currentTarget.style.color = 'var(--sub)'
              }}
            >
              {n.label}
            </button>
          ))}
        </nav>

        {/* User status */}
        <div style={{
          padding: '1rem 1.25rem',
          borderTop: '1px solid var(--border)',
        }}>
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text)' }}>{user.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>Signed in</span>
            </div>
          ) : (
            <button
              className="btn-ghost"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setPage('account')}
            >
              Sign in
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <main style={{
        flex: 1,
        padding: '2.5rem 3rem',
        overflowY: 'auto',
        maxWidth: 1100,
      }}>
        {page === 'posts'   && <PostsPage />}
        {page === 'feeds'   && <FeedsPage apiKey={apiKey} />}
        {page === 'account' && (
          <AuthPage
            user={user} apiKey={apiKey} error={error} loading={loading}
            onLogin={login} onRegister={register} onLogout={logout}
          />
        )}
      </main>
    </div>
  )
}
