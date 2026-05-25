import api from './api'

export const notificationService = {
  // ✅ All URLs are relative to /api/v1 (set in api.js)
  getNotifications: async () => {
    try {
      const response = await api.get('/notifications/')
      return response.data
    } catch (error) {
      console.error('Error fetching notifications:', error)
      return { results: [], count: 0 }
    }
  },

  getUnreadCount: async () => {
    try {
      // ✅ This calls /api/v1/notifications/unread-count/
      const response = await api.get('/notifications/unread-count/')
      return response.data
    } catch (error) {
      console.error('Error fetching unread count:', error)
      return { count: 0 }
    }
  },

  markAsRead: async (id) => {
    try {
      const response = await api.post(`/notifications/${id}/mark-as-read/`)
      return response.data
    } catch (error) {
      console.error('Error marking as read:', error)
      throw error
    }
  },

  markAllAsRead: async () => {
    try {
      const response = await api.post('/notifications/mark-all-as-read/')
      return response.data
    } catch (error) {
      console.error('Error marking all as read:', error)
      throw error
    }
  },
}