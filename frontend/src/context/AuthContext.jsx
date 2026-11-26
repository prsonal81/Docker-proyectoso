import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('access'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadUser(currentToken) {
    if (!currentToken) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const response = await fetch('/api/auth/me/', {
        headers: { Authorization: `Bearer ${currentToken}` },
      })
      if (!response.ok) throw new Error('Sesión no válida')
      setUser(await response.json())
    } catch {
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadUser(token) }, [])

  async function login(email, password) {
    const response = await fetch('/api/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.detail || 'No se pudo iniciar sesión')
    localStorage.setItem('access', data.access)
    localStorage.setItem('refresh', data.refresh)
    setToken(data.access)
    await loadUser(data.access)
  }

  async function register(form) {
    const response = await fetch('/api/register/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await response.json()
    if (!response.ok) {
      const message = Object.values(data).flat().join(' ')
      throw new Error(message || 'No se pudo crear la cuenta')
    }
    return data
  }

  function logout() {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
