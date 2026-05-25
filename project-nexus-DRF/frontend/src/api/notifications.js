import api from './axios';

export const notificationAPI = {
  getAll: async () => {
    const response = await api.get('/notifications/');
    return response.data;
  },
  
  markRead: async (id) => {
    await api.post(`/notifications/${id}/mark_read/`);
  },
  
  markAllRead: async () => {
    await api.post('/notifications/mark_all_read/');
  },
  
  getUnreadCount: async () => {
    const response = await api.get('/notifications/unread_count/');
    return response.data;
  },
  
  delete: async (id) => {
    await api.delete(`/notifications/${id}/`);
  },
};