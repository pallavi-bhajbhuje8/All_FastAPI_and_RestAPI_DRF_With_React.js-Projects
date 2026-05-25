import api from './axios'

export const tasksAPI = {
  // CRUD
  getAll: (params) => api.get('/tasks/', { params }),
  getById: (id) => api.get(`/tasks/${id}/`),
  create: (data) => api.post('/tasks/', data),
  update: (id, data) => api.patch(`/tasks/${id}/`, data),
  delete: (id) => api.delete(`/tasks/${id}/`),

  // Special endpoints
  getByStatus: (params) => api.get('/tasks/by-status/', { params }),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/update-status/`, { status }),
  bulkUpdatePositions: (tasks) => api.post('/tasks/bulk-update-positions/', { tasks }),
  addComment: (id, content) => api.post(`/tasks/${id}/add-comment/`, { content }),
}