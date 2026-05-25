import api from './axios';

export const chatAPI = {
  getChannels: async () => {
    const response = await api.get('/chat/channels/');
    return response.data;
  },
  
  getChannel: async (id) => {
    const response = await api.get(`/chat/channels/${id}/`);
    return response.data;
  },
  
  createChannel: async (data) => {
    const response = await api.post('/chat/channels/', data);
    return response.data;
  },
  
  getMessages: async (channelId, page = 1) => {
    const response = await api.get(`/chat/channels/${channelId}/messages/`, {
      params: { page },
    });
    return response.data;
  },
  
  sendMessage: async (channelId, content, parentId = null) => {
    const response = await api.post('/chat/messages/', {
      channel: channelId,
      content,
      parent: parentId,
    });
    return response.data;
  },
  
  addReaction: async (messageId, emoji) => {
    await api.post(`/chat/messages/${messageId}/add_reaction/`, { emoji });
  },
};