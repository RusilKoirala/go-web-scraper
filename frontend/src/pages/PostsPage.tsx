import { useEffect, useState } from 'react'
import * as api from '../api'
import type { Post } from '../types'

const LIMIT = 20

function stripHtml(s: string) {
  return s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function fmtDate(s?: string) {
  if (!s) return null
  const d = new Date(s)
  return isNaN(d.getTime())
    ? null
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function getDomain(url: string) {
  try { return new URL(url).hostname.replace('www.', '') } catch { return '' }
}

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function load(off: number) {
    setLoading(true)
    setError('')
    try {
      const data = await api.getPosts(LIMIT, off)
      setPosts(data ?? [])
      setOffset(off)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [])

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--white)', letterSpacing: '-0.3px' }}>
            Articles
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '0.3rem' }}>
            Latest posts from all feeds
          </p>
        </div>
        <button className="btn-ghost" onClick={() => load(offset)} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {loading ? <span className="spinner" /> : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
                <path d="M21 3v5h-5"/>
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
                <path d="M8 16H3v5"/>
              </svg>
              Refresh
            </>
          )}
        </button>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 6, padding: '0.65rem 0.9rem', marginBottom: '1.5rem',
        }}>
          <p className="error">{error}</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && posts.length === 0 && !error && (
        <div style={{
          border: '1px dashed var(--border-2)', borderRadius: 8,
          padding: '5rem 2rem', textAlign: 'center',
        }}>
          <p style={{ fontSize: '0.9rem', color: 'var(--sub)', marginBottom: '0.4rem' }}>No posts yet</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            Add some feeds — the scraper runs every 60 seconds.
          </p>
        </div>
      )}

      {/* Loading shimmer rows */}
      {loading && posts.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
          {[...Array(8)].map((_, i) => (
            <div key={i} style={{
              height: 72, borderRadius: 6,
              background: 'var(--surface)',
              animation: 'pulse 1.5s ease-in-out infinite',
              animationDelay: `${i * 0.07}s`,
              opacity: 1 - i * 0.08,
            }} />
          ))}
        </div>
      )}

      {/* Post list — clean rows like Hacker News / linear */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {posts.map((p, i) => {
          const desc = p.description ? stripHtml(p.description) : ''
          const date = fmtDate(p.published_at)
          const domain = getDomain(p.url)
          return (
            <a
              key={p.id}
              href={p.url}
              target="_blank"
              rel="noopener"
              style={{
                display: 'block',
                padding: '1rem 0',
                borderBottom: i < posts.length - 1 ? '1px solid var(--border)' : 'none',
                textDecoration: 'none',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{
                  fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'monospace',
                  minWidth: '1.5rem', textAlign: 'right',
                }}>
                  {offset + i + 1}
                </span>
                <h3 style={{
                  fontSize: '0.9rem', fontWeight: 500, color: 'var(--text)',
                  lineHeight: 1.4, flex: 1,
                }}>
                  {p.title}
                </h3>
              </div>

              {desc && (
                <p style={{
                  fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.5,
                  paddingLeft: '2rem',
                  display: '-webkit-box', WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  marginBottom: '0.35rem',
                }}>
                  {desc}
                </p>
              )}

              <div style={{
                display: 'flex', gap: '1rem', paddingLeft: '2rem',
                alignItems: 'center',
              }}>
                {domain && (
                  <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{domain}</span>
                )}
                {date && (
                  <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{date}</span>
                )}
              </div>
            </a>
          )
        })}
      </div>

      {/* Pagination */}
      {(offset > 0 || posts.length === LIMIT) && (
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)',
        }}>
          <button className="btn-ghost"
            disabled={offset === 0 || loading}
            onClick={() => load(Math.max(0, offset - LIMIT))}>
            ← Previous
          </button>
          <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            Page {Math.floor(offset / LIMIT) + 1}
          </span>
          <button className="btn-ghost"
            disabled={posts.length < LIMIT || loading}
            onClick={() => load(offset + LIMIT)}>
            Next →
          </button>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}
