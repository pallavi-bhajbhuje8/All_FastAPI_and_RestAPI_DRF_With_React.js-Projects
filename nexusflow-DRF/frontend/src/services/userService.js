import api from './api'

export const userService = {
  // ── Profile ───────────────────────────────────────
  getMe: () => api.get('/auth/users/me/').then((r) => r.data),

  getProfile: (username) =>
    api.get(`/auth/users/?search=${username}`).then((r) => {
      const list = r.data?.results || r.data || []
      return list.find((u) => u.username === username) || null
    }),

  // FIX: Correct endpoint + multipart for avatar upload
  updateProfile: async (data) => {
    const formData = new FormData()
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, value)
      }
    })
    const res = await api.patch('/auth/users/update_profile/', formData)
    return res.data
  },

  // ── Follow ────────────────────────────────────────
  followUser: async (userId) => {
    const res = await api.post(`/auth/users/${userId}/follow/`)
    return res.data
  },

  getSuggested:  () => api.get('/auth/users/suggested/').then((r) => r.data),
  searchUsers:   (q) => api.get(`/auth/users/search/?q=${q}`).then((r) => r.data),
  getUserFollowers: (userId) => api.get(`/auth/users/${userId}/followers/`).then((r) => r.data),
  getUserFollowing: (userId) => api.get(`/auth/users/${userId}/following/`).then((r) => r.data),
}