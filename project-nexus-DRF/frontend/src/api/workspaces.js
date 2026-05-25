import api from './axios';

export const workspaceAPI = {
  getAll: async () => {
    const response = await api.get('/workspaces/');
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/workspaces/${id}/`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await api.post('/workspaces/', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await api.patch(`/workspaces/${id}/`, data);
    return response.data;
  },
  
  delete: async (id) => {
    await api.delete(`/workspaces/${id}/`);
  },
  
  getMembers: async (id) => {
    const response = await api.get(`/workspaces/${id}/members/`);
    return response.data;
  },
  
  inviteMember: async (id, data) => {
    const response = await api.post(`/workspaces/${id}/invite_member/`, data);
    return response.data;
  },
  
  removeMember: async (id, userId) => {
    await api.post(`/workspaces/${id}/remove_member/`, { user_id: userId });
  },
};