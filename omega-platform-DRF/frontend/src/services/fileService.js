import api from './api'

export const fileService = {
  uploadFile: async (file, taskId = null) => {
    const formData = new FormData()
    formData.append('file', file)
    if (taskId) formData.append('task_id', taskId)

    const response = await api.post('/files/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  getFiles: async (filters = {}) => {
    const response = await api.get('/files/', { params: filters })
    return response.data
  },

  deleteFile: async (id) => {
    await api.delete(`/files/${id}/`)
  },

  downloadFile: async (id) => {
    const response = await api.get(`/files/${id}/download/`, {
      responseType: 'blob'
    })
    return response.data
  },
}