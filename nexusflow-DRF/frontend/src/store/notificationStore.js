import { create } from 'zustand'
import api from '../services/api'

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isOpen: false,

  fetchNotifications: async () => {
    try {
      const res = await api.get('/notifications/')
      set({ notifications: res.data.results || res.data })
    } catch {}
  },

  fetchUnreadCount: async () => {
    try {
      const res = await api.get('/notifications/unread_count/')
      set({ unreadCount: res.data.count })
    } catch {}
  },

  addNotification: (notification) => {
    set((s) => ({
      notifications: [notification, ...s.notifications],
      unreadCount: s.unreadCount + 1,
    }))
  },

  markAllRead: async () => {
    try {
      await api.post('/notifications/mark_all_read/')
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, is_read: true })),
        unreadCount: 0,
      }))
    } catch {}
  },

  markRead: async (id) => {
    try {
      await api.post(`/notifications/${id}/mark_read/`)
      set((s) => ({
        notifications: s.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
        unreadCount: Math.max(0, s.unreadCount - 1),
      }))
    } catch {}
  },

  toggleOpen: () => set((s) => ({ isOpen: !s.isOpen })),
}))