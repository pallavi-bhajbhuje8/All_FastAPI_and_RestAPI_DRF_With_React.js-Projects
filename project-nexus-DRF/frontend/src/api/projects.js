import api from './axios';

export const projectAPI = {
  getAll: async (workspaceId) => {
    const response = await api.get('/projects/', {
      params: { workspace: workspaceId },
    });
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/projects/${id}/`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await api.post('/projects/', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await api.patch(`/projects/${id}/`, data);
    return response.data;
  },
  
  delete: async (id) => {
    await api.delete(`/projects/${id}/`);
  },
  
  getLabels: async (id) => {
    const response = await api.get(`/projects/${id}/labels/`);
    return response.data;
  },
  
  addLabel: async (id, data) => {
    const response = await api.post(`/projects/${id}/add_label/`, data);
    return response.data;
  },
};