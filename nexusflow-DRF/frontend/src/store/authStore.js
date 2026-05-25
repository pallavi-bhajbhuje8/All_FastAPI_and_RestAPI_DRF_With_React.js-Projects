import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:            null,
      tokens:          null,
      isAuthenticated: false,
      isLoading:       false,
      error:           null,

      // ── Init on page load ──────────────────────────
      initAuth: () => {
        const { tokens, user } = get()
        if (tokens?.access && user) {
          api.defaults.headers.common.Authorization = `Bearer ${tokens.access}`
          set({ isAuthenticated: true })
        }
      },

      // ── Login ──────────────────────────────────────
      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const res    = await api.post('/auth/login/', { email, password })
          const { user, access, refresh } = res.data
          const tokens = { access, refresh }

          api.defaults.headers.common.Authorization = `Bearer ${access}`
          set({ user, tokens, isAuthenticated: true, isLoading: false, error: null })
          return { success: true, user }

        } catch (err) {
          const message = err.response?.data?.detail
            || err.response?.data?.non_field_errors?.[0]
            || 'Login failed. Check your credentials.'
          set({ isLoading: false, error: message })
          return { success: false, error: message }
        }
      },

      // ── Register ───────────────────────────────────
      register: async (data) => {
        set({ isLoading: true, error: null })
        try {
          const res    = await api.post('/auth/register/', data)
          const { user, tokens } = res.data

          api.defaults.headers.common.Authorization = `Bearer ${tokens.access}`
          set({ user, tokens, isAuthenticated: true, isLoading: false })
          return { success: true, user }

        } catch (err) {
          const errors = err.response?.data || {}
          set({ isLoading: false, error: errors })
          return { success: false, error: errors }
        }
      },

      // ── Logout ─────────────────────────────────────
      logout: async () => {
        try {
          const { tokens } = get()
          if (tokens?.refresh) {
            await api.post('/auth/logout/', { refresh: tokens.refresh })
          }
        } catch {}

        delete api.defaults.headers.common.Authorization
        set({ user: null, tokens: null, isAuthenticated: false, error: null })
      },

      // ── Update user in store ───────────────────────
      updateUser: (userData) => {
        set((s) => ({
          user: { ...s.user, ...userData }
        }))
      },

      // ── Refresh user from API ──────────────────────
      refreshUser: async () => {
        try {
          const res = await api.get('/auth/users/me/')
          set((s) => ({ user: { ...s.user, ...res.data } }))
          return res.data
        } catch {
          return null
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name:        'nexusflow-auth',
      partialize:  (s) => ({
        user:            s.user,
        tokens:          s.tokens,
        isAuthenticated: s.isAuthenticated,
      }),
    }
  )
)