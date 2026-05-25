import { create } from 'zustand'
import { authService } from '../services/auth'
import toast from 'react-hot-toast'

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: false,

  initAuth: async () => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const user = await authService.getCurrentUser()
        set({ user, isAuthenticated: true, token })
      } catch (error) {
        localStorage.removeItem('token')
        set({ user: null, isAuthenticated: false, token: null })
      }
    }
  },

  login: async (username, password) => {
    set({ loading: true })
    try {
      const data = await authService.login(username, password)
      localStorage.setItem('token', data.access_token)
      set({ 
        user: data.user, 
        token: data.access_token, 
        isAuthenticated: true,
        loading: false 
      })
      toast.success(`Welcome back, ${data.user.username}!`)
      return data
    } catch (error) {
      set({ loading: false })
      toast.error(error.response?.data?.detail || 'Login failed')
      throw error
    }
  },

  register: async (userData) => {
    set({ loading: true })
    try {
      const data = await authService.register(userData)
      localStorage.setItem('token', data.access_token)
      set({ 
        user: data.user, 
        token: data.access_token, 
        isAuthenticated: true,
        loading: false 
      })
      toast.success('Account created successfully!')
      return data
    } catch (error) {
      set({ loading: false })
      toast.error(error.response?.data?.detail || 'Registration failed')
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
    toast.success('Logged out successfully')
  },

  updateProfile: async (userData) => {
    try {
      const user = await authService.updateProfile(userData)
      set({ user })
      toast.success('Profile updated successfully')
      return user
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Update failed')
      throw error
    }
  },
}))