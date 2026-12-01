import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import api, { ensureCsrfCookie } from '../services/api'

export const AuthContext = createContext(null)

/**
 * Owns the authenticated user. On first load it asks the API "who am I?"
 * using the existing session cookie, which keeps the user logged in
 * across page refreshes.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/user')
      setUser(data.data)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const login = useCallback(async (email, password) => {
    await ensureCsrfCookie()
    const { data } = await api.post('/login', { email, password })
    setUser(data.data)
    return data.data
  }, [])

  const register = useCallback(async ({ name, email, password, password_confirmation }) => {
    await ensureCsrfCookie()
    const { data } = await api.post('/register', {
      name,
      email,
      password,
      password_confirmation,
    })
    setUser(data.data)
    return data.data
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/logout')
    } catch {
      // Even if the request fails, drop the local user.
    } finally {
      setUser(null)
    }
  }, [])

  const updateProfile = useCallback(async (payload) => {
    const { data } = await api.put('/profile', payload)
    setUser(data.data)
    return data.data
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateProfile, refresh }),
    [user, loading, login, register, logout, updateProfile, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
