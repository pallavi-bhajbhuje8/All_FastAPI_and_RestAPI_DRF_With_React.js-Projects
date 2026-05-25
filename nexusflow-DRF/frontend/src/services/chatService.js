import api from './api'

export const chatService = {
  getConversations: async () => { const res = await api.get('/chat/conversations/'); return res.data },
  getMessages: async (convId) => { const res = await api.get(`/chat/conversations/${convId}/messages/`); return res.data },
  startDM: async (userId) => { const res = await api.post('/chat/conversations/start_dm/', { user_id: userId }); return res.data },
}