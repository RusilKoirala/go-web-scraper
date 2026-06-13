import type { User, Feed, FeedFollow, Post } from './types'

const BASE = '/api/v1'

function authHeaders(apiKey: string) {
  return { Authorization: `ApiKey ${apiKey}`, 'Content-Type': 'application/json' }
}

async function req<T>(url: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(url, opts)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
  // 204 or empty body
  const text = await res.text()
  return text ? JSON.parse(text) : ({} as T)
}

// ── Users ────────────────────────────────────────────────────────────────────
export const createUser = (name: string) =>
  req<User>(`${BASE}/user`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })

export const getUser = (apiKey: string) =>
  req<User>(`${BASE}/user`, { headers: authHeaders(apiKey) })

// ── Feeds ────────────────────────────────────────────────────────────────────
export const getFeeds = () => req<Feed[]>(`${BASE}/feed`)

export const createFeed = (apiKey: string, name: string, url: string) =>
  req<Feed>(`${BASE}/feed`, {
    method: 'POST',
    headers: authHeaders(apiKey),
    body: JSON.stringify({ name, url }),
  })

// ── Feed follows ─────────────────────────────────────────────────────────────
export const getFeedFollows = (apiKey: string) =>
  req<FeedFollow[]>(`${BASE}/feed_follows`, { headers: authHeaders(apiKey) })

export const followFeed = (apiKey: string, feedId: string) =>
  req<FeedFollow>(`${BASE}/feed_follows`, {
    method: 'POST',
    headers: authHeaders(apiKey),
    body: JSON.stringify({ feed_id: feedId }),
  })

export const unfollowFeed = (apiKey: string, followId: string) =>
  req<{ message: string }>(`${BASE}/feed_follows`, {
    method: 'DELETE',
    headers: authHeaders(apiKey),
    body: JSON.stringify({ id: followId }),
  })

// ── Posts ────────────────────────────────────────────────────────────────────
export const getPosts = (limit = 20, offset = 0) =>
  req<Post[]>(`${BASE}/posts?limit=${limit}&offset=${offset}`)
