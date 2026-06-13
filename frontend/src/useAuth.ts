import { useState } from 'react'
import * as api from './api'
import type { User } from './types'

const STORAGE_KEY = 'rss_api_key'

export function useAuth() {
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem(STORAGE_KEY) ?? '')
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function login(key: string) {
    setLoading(true)
    setError('')
    try {
      const u = await api.getUser(key)
      localStorage.setItem(STORAGE_KEY, key)
      setApiKey(key)
      setUser(u)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Invalid API key')
    } finally {
      setLoading(false)
    }
  }

  async function register(name: string) {
    setLoading(true)
    setError('')
    try {
      const u = await api.createUser(name)
      localStorage.setItem(STORAGE_KEY, u.api_key)
      setApiKey(u.api_key)
      setUser(u)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setApiKey('')
    setUser(null)
  }

  return { apiKey, user, error, loading, login, register, logout }
}
