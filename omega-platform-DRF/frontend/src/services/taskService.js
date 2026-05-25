import api from './api'

export const taskService = {
  getTasks: async (boardId, columnId = null) => {
    const params = { board: boardId }
    if (columnId) params.column = columnId
    
    const response = await api.get('/tasks/', { params })
    return response.data
  },

  getTask: async (id) => {
    const response = await api.get(`/tasks/${id}/`)
    return response.data
  },

  createTask: async (data) => {
    const response = await api.post('/tasks/', data)
    return response.data
  },

  updateTask: async (id, data) => {
    const response = await api.put(`/tasks/${id}/`, data)
    return response.data
  },

  deleteTask: async (id) => {
    await api.delete(`/tasks/${id}/`)
  },

  moveTask: async (id, columnId, position) => {
    const response = await api.post(`/tasks/${id}/move/`, {
      column_id: columnId,
      position,
    })
    return response.data
  },

  assignTask: async (id, userIds) => {
    const response = await api.post(`/tasks/${id}/assign/`, {
      user_ids: userIds,
    })
    return response.data
  },

  completeTask: async (id) => {
    const response = await api.post(`/tasks/${id}/complete/`)
    return response.data
  },

  addChecklist: async (id, data) => {
    const response = await api.post(`/tasks/${id}/add_checklist/`, data)
    return response.data
  },

  uploadAttachment: async (id, file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post(`/tasks/${id}/upload_attachment/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },
}