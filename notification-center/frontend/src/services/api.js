import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'An error occurred'
    return Promise.reject(new Error(message))
  }
)

export const notificationService = {
  getNotifications: (params = {}) =>
    api.get('/notifications/', { params }).then((r) => r.data),

  createNotification: (data) =>
    api.post('/notifications/', data).then((r) => r.data),

  markAsRead: (id, userId = 'user_1') =>
    api.patch(`/notifications/${id}/read`, null, { params: { user_id: userId } }).then((r) => r.data),

  markAllRead: (userId = 'user_1') =>
    api.patch('/notifications/read-all', null, { params: { user_id: userId } }).then((r) => r.data),

  deleteNotification: (id, userId = 'user_1') =>
    api.delete(`/notifications/${id}`, { params: { user_id: userId } }).then((r) => r.data),

  deleteAllRead: (userId = 'user_1') =>
    api.delete('/notifications/', { params: { user_id: userId } }).then((r) => r.data),

  getUnreadCount: (userId = 'user_1') =>
    api.get('/notifications/unread-count', { params: { user_id: userId } }).then((r) => r.data),

  getStats: (userId = 'user_1') =>
    api.get('/notifications/stats', { params: { user_id: userId } }).then((r) => r.data),
}

export default api