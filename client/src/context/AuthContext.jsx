import { createContext, useContext, useState } from 'react'
import API from '../api/axios'

// create the context - exported so components can consume it
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // try to restore user from localStorage on first load
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('nexafian_user')
    return stored ? JSON.parse(stored) : null
  })

  const [loading, setLoading] = useState(false)

  const login = async (email, password) => {
    setLoading(true)
    try {
      const { data } = await API.post('/api/auth/login', { email, password })

      // save token and user to localStorage
      localStorage.setItem('nexafian_token', data.access_token)
      localStorage.setItem('nexafian_user', JSON.stringify(data.user))
      setUser(data.user)

      return { success: true, user: data.user }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Please try again.'
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }

  const register = async (name, email, password, phone) => {
    setLoading(true)
    try {
      const { data } = await API.post('/api/auth/register', { name, email, password, phone })

      localStorage.setItem('nexafian_token', data.access_token)
      localStorage.setItem('nexafian_user', JSON.stringify(data.user))
      setUser(data.user)

      return { success: true, user: data.user }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed. Please try again.'
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('nexafian_token')
    localStorage.removeItem('nexafian_user')
    setUser(null)
  }

  // helper functions used throughout the app
  const isAdmin = () => user?.role === 'admin'
  const isAuthenticated = () => !!user
  const isSuperAdmin = () => user?.email === 'admin@nexafian.tech'

  // call this after any profile update to sync localStorage + context
  const updateUser = (updatedUser) => {
    const merged = { ...user, ...updatedUser }
    localStorage.setItem('nexafian_user', JSON.stringify(merged))
    setUser(merged)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isAuthenticated, isSuperAdmin, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// custom hook - throws a helpful error if used outside AuthProvider
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider')
  return ctx
}
