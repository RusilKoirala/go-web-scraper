import { useState } from 'react'
import type { User } from '../types'

interface Props {
  user: User | null
  apiKey: string
  error: string
  loading: boolean
  onLogin: (key: string) => void
  onRegister: (name: string) => void
  onLogout: () => void
}

export default function AuthPage({ user, apiKey, error, loading, onLogin, onRegister, onLogout }: Props) {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [keyInput, setKeyInput] = useState(apiKey)
  const [nameInput, setNameInput] = useState('')
  const [copied, setCopied] = useState(false)

  function copyKey(key: string) {
    navigator.clipboard.writeText(key)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (user) {
    return (
      <div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--white)', letterSpacing: '-0.3px', marginBottom: '0.3rem' }}>
          Account
        </h1>
        <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '2rem' }}>
          Your profile and API key
        </p>

        <div style={{ maxWidth: 440, display: 'flex', flexDirection: 'column', gap: '0' }}>

          {/* Name row */}
          <div style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
            <span className="label">Name</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--text)', fontWeight: 500 }}>{user.name}</span>
          </div>

          {/* Member since */}
          <div style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
            <span className="label">Member since</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
              {new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>

          {/* User ID */}
          <div style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
            <span className="label">User ID</span>
            <code style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'monospace' }}>
              {user.id}
            </code>
          </div>

          {/* API Key */}
          <div style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
            <span className="label">API Key</span>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem' }}>
              <code style={{
                flex: 1, fontSize: '0.72rem', color: 'var(--muted)',
                background: 'var(--surface-2)', padding: '0.5rem 0.65rem',
                borderRadius: 6, border: '1px solid var(--border)',
                wordBreak: 'break-all', lineHeight: 1.6,
                fontFamily: 'monospace',
              }}>
                {user.api_key}
              </code>
              <button
                className="btn-ghost"
                style={{ flexShrink: 0, fontSize: '0.75rem', minWidth: 64 }}
                onClick={() => copyKey(user.api_key)}
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Logout */}
          <div style={{ paddingTop: '1.25rem' }}>
            <button className="btn-danger" onClick={onLogout} style={{ fontSize: '0.8rem' }}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--white)', letterSpacing: '-0.3px', marginBottom: '0.3rem' }}>
        Account
      </h1>
      <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '2rem' }}>
        Sign in or create an account to follow feeds
      </p>

      <div style={{ maxWidth: 380 }}>

        {/* Tab bar */}
        <div style={{
          display: 'flex', background: 'var(--surface-2)',
          borderRadius: 7, padding: '3px', marginBottom: '1.5rem',
          border: '1px solid var(--border)',
        }}>
          {(['login', 'register'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                background: tab === t ? 'var(--surface)' : 'transparent',
                color: tab === t ? 'var(--white)' : 'var(--muted)',
                border: tab === t ? '1px solid var(--border-2)' : '1px solid transparent',
                borderRadius: 5,
                fontWeight: tab === t ? 500 : 400,
                fontSize: '0.82rem',
                padding: '0.4rem',
                transition: 'all 0.15s',
              }}
            >
              {t === 'login' ? 'Sign in' : 'Register'}
            </button>
          ))}
        </div>

        {tab === 'login' ? (
          <form
            onSubmit={e => { e.preventDefault(); onLogin(keyInput.trim()) }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div>
              <label className="label">API Key</label>
              <input
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                placeholder="Paste your API key here"
                required
              />
            </div>
            {error && <p className="error">{error}</p>}
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Sign in'}
            </button>
          </form>
        ) : (
          <form
            onSubmit={e => { e.preventDefault(); onRegister(nameInput.trim()) }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div>
              <label className="label">Name</label>
              <input
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
            {error && <p className="error">{error}</p>}
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Create account'}
            </button>
            <p style={{ fontSize: '0.75rem', color: 'var(--muted)', lineHeight: 1.5 }}>
              After registering your API key will be shown on this page. Save it — it is how you sign in.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
