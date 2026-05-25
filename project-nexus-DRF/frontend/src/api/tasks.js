import api from './axios';

export const taskAPI = {
  getAll: async (params) => {
    const response = await api.get('/tasks/', { params });
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/tasks/${id}/`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await api.post('/tasks/', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await api.patch(`/tasks/${id}/`, data);
    return response.data;
  },
  
  delete: async (id) => {
    await api.delete(`/tasks/${id}/`);
  },
  
  addComment: async (id, content, parentId = null) => {
    const response = await api.post(`/tasks/${id}/add_comment/`, {
      content,
      parent: parentId,
    });
    return response.data;
  },
  
  addAttachment: async (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/tasks/${id}/add_attachment/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  
  reorder: async (taskId, position, boardId) => {
    await api.post('/tasks/reorder/', {
      task_id: taskId,
      position,
      board_id: boardId,
    });
  },
  
  getBoards: async (projectId) => {
    const response = await api.get('/tasks/boards/', {
      params: { project: projectId },
    });
    return response.data;
  },
  
  createBoard: async (data) => {
    const response = await api.post('/tasks/boards/', data);
    return response.data;
  },
};