import { useEffect, useState } from 'react'
import * as api from '../api'
import type { Feed, FeedFollow } from '../types'

interface Props {
  apiKey: string
}

export default function FeedsPage({ apiKey }: Props) {
  const [feeds, setFeeds] = useState<Feed[]>([])
  const [follows, setFollows] = useState<FeedFollow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState('')
  const [showForm, setShowForm] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [f, ff] = await Promise.all([
        api.getFeeds(),
        apiKey ? api.getFeedFollows(apiKey) : Promise.resolve([]),
      ])
      setFeeds(f ?? [])
      setFollows(ff ?? [])
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load feeds')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [apiKey])

  const followedIds = new Set(follows.map(f => f.feed_id))

  async function handleFollow(feedId: string) {
    if (!apiKey) return
    try {
      const ff = await api.followFeed(apiKey, feedId)
      setFollows(prev => [...prev, ff])
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Failed to follow')
    }
  }

  async function handleUnfollow(feedId: string) {
    if (!apiKey) return
    const follow = follows.find(f => f.feed_id === feedId)
    if (!follow) return
    try {
      await api.unfollowFeed(apiKey, follow.id)
      setFollows(prev => prev.filter(f => f.id !== follow.id))
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Failed to unfollow')
    }
  }

  async function handleAddFeed(e: React.FormEvent) {
    e.preventDefault()
    if (!apiKey) { setAddError('Sign in first to add a feed'); return }
    if (!name.trim() || !url.trim()) return
    setAdding(true)
    setAddError('')
    try {
      const feed = await api.createFeed(apiKey, name.trim(), url.trim())
      setFeeds(prev => [feed, ...prev])
      setName('')
      setUrl('')
      setShowForm(false)
    } catch (e: unknown) {
      setAddError(e instanceof Error ? e.message : 'Failed to add feed')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--white)', letterSpacing: '-0.3px' }}>
            Feeds
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '0.3rem' }}>
            {feeds.length > 0 ? `${feeds.length} feed${feeds.length !== 1 ? 's' : ''}` : 'Browse and follow RSS feeds'}
          </p>
        </div>
        {apiKey && (
          <button
            className={showForm ? 'btn-ghost' : 'btn-primary'}
            onClick={() => setShowForm(v => !v)}
          >
            {showForm ? 'Cancel' : '+ Add feed'}
          </button>
        )}
      </div>

      {/* Add feed form */}
      {showForm && apiKey && (
        <form onSubmit={handleAddFeed} style={{
          border: '1px solid var(--border-2)',
          borderRadius: 8,
          padding: '1.25rem',
          marginBottom: '1.5rem',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--sub)', fontWeight: 500 }}>Add a new RSS feed</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem' }}>
            <div>
              <label className="label">Name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Hacker News"
                required
              />
            </div>
            <div>
              <label className="label">RSS URL</label>
              <input
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://example.com/rss.xml"
                type="url"
                required
              />
            </div>
          </div>
          {addError && <p className="error">{addError}</p>}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn-primary" type="submit" disabled={adding}>
              {adding ? <span className="spinner" /> : 'Add feed'}
            </button>
            <button className="btn-ghost" type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 6, padding: '0.65rem 0.9rem', marginBottom: '1.5rem',
        }}>
          <p className="error">{error}</p>
        </div>
      )}

      {loading && feeds.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{
              height: 60, borderRadius: 6, background: 'var(--surface)',
              animation: 'pulse 1.5s ease-in-out infinite',
              animationDelay: `${i * 0.08}s`,
            }} />
          ))}
        </div>
      )}

      {!loading && feeds.length === 0 && !error && (
        <div style={{
          border: '1px dashed var(--border-2)', borderRadius: 8,
          padding: '5rem 2rem', textAlign: 'center',
        }}>
          <p style={{ fontSize: '0.9rem', color: 'var(--sub)', marginBottom: '0.4rem' }}>No feeds yet</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            {apiKey ? 'Click "+ Add feed" to get started.' : 'Sign in to add feeds.'}
          </p>
        </div>
      )}

      {/* Feed list */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {feeds.map((feed, i) => {
          const followed = followedIds.has(feed.id)
          return (
            <div
              key={feed.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1.5rem',
                padding: '0.9rem 0',
                borderBottom: i < feeds.length - 1 ? '1px solid var(--border)' : 'none',
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{
                  fontSize: '0.875rem', fontWeight: 500, color: 'var(--text)',
                  marginBottom: '0.2rem',
                }}>
                  {feed.name}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {feed.url}
                </div>
              </div>

              {followed && (
                <span style={{
                  fontSize: '0.68rem', color: 'var(--sub)', border: '1px solid var(--border)',
                  borderRadius: 4, padding: '0.15rem 0.5rem', letterSpacing: '0.03em',
                  textTransform: 'uppercase', flexShrink: 0,
                }}>
                  Following
                </span>
              )}

              {apiKey && (
                <button
                  className={followed ? 'btn-danger' : 'btn-ghost'}
                  style={{ flexShrink: 0, fontSize: '0.75rem' }}
                  onClick={() => followed ? handleUnfollow(feed.id) : handleFollow(feed.id)}
                >
                  {followed ? 'Unfollow' : 'Follow'}
                </button>
              )}
            </div>
          )
        })}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}
