import { create } from 'zustand';
import api from '../api';

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async () => {
    try {
      const res = await api.get('/users/notifications');
      set({
        notifications: res.data,
        unreadCount: res.data.filter(n => !n.is_read).length
      });
    } catch (err) {
      console.error('Notification fetch error:', err);
    }
  },

  addNotification: (notif) => {
    set(state => ({
      notifications: [{ ...notif, is_read: false, id: Date.now() }, ...state.notifications],
      unreadCount: state.unreadCount + 1
    }));
  },

  markRead: async (id) => {
    try {
      await api.put(`/users/notifications/${id}/read`);
      set(state => ({
        notifications: state.notifications.map(n =>
          n.id === id ? { ...n, is_read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1)
      }));
    } catch (err) {
      console.error('Mark read error:', err);
    }
  },

  markAllRead: () => {
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, is_read: true })),
      unreadCount: 0
    }));
  },
}));

export default useNotificationStore;