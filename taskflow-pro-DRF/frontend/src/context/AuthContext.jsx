import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    const savedUser = localStorage.getItem('user')
    if (token && savedUser) {
      setUser(JSON.parse(savedUser))
      fetchProfile()
    }
    setLoading(false)
  }, [])

  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await authAPI.getProfile()
      setUser(data)
      localStorage.setItem('user', JSON.stringify(data))
    } catch (err) {
      console.error('Failed to fetch profile:', err)
    }
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await authAPI.getDashboardStats()
      setStats(data)
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await authAPI.login(credentials)
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success(`Welcome back, ${data.user.first_name || data.user.username}! 👋`)
    return data
  }, [])

  const register = useCallback(async (userData) => {
    const { data } = await authAPI.register(userData)
    localStorage.setItem('access_token', data.tokens.access)
    localStorage.setItem('refresh_token', data.tokens.refresh)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success('Account created! Welcome to TaskFlow Pro 🚀')
    return data
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('refresh_token')
    try {
      if (refreshToken) await authAPI.logout(refreshToken)
    } catch {}
    localStorage.clear()
    setUser(null)
    setStats(null)
    toast.success('Logged out successfully.')
  }, [])

  const updateUser = useCallback(async (data) => {
    const { data: updated } = await authAPI.updateProfile(data)
    setUser(updated)
    localStorage.setItem('user', JSON.stringify(updated))
    toast.success('Profile updated!')
    return updated
  }, [])

  return (
    <AuthContext.Provider value={{
      user, loading, stats,
      login, register, logout,
      updateUser, fetchProfile, fetchStats
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}