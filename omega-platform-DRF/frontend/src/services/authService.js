import api from './api'

export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login/', credentials)
    return response.data
  },

  register: async (userData) => {
    const response = await api.post('/auth/register/', userData)
    return response.data
  },

  logout: async () => {
    try {
      await api.post('/auth/logout/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  },

  getCurrentUser: async () => {
    const response = await api.get('/users/me/')
    return response.data
  },

  updateProfile: async (data) => {
    const response = await api.put('/users/update_profile/', data)
    return response.data
  },

  changePassword: async (passwords) => {
    const response = await api.post('/auth/change-password/', passwords)
    return response.data
  },

  setup2FA: async () => {
    const response = await api.get('/auth/2fa/setup/')
    return response.data
  },

  verify2FA: async (code) => {
    const response = await api.post('/auth/2fa/verify/', { code })
    return response.data
  },
}