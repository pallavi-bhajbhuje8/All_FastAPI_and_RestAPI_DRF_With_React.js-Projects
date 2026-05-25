import api from './api'

export const boardService = {
  getBoards: async (projectId) => {
    const response = await api.get('/boards/', {
      params: projectId ? { project: projectId } : {}
    })
    return response.data
  },

  getBoard: async (id) => {
    const response = await api.get(`/boards/${id}/`)
    return response.data
  },

  createBoard: async (data) => {
    const response = await api.post('/boards/', data)
    return response.data
  },

  updateBoard: async (id, data) => {
    const response = await api.put(`/boards/${id}/`, data)
    return response.data
  },

  deleteBoard: async (id) => {
    await api.delete(`/boards/${id}/`)
  },

  addColumn: async (id, data) => {
    const response = await api.post(`/boards/${id}/add_column/`, data)
    return response.data
  },

  reorderColumns: async (id, columns) => {
    const response = await api.post(`/boards/${id}/reorder_columns/`, { columns })
    return response.data
  },
}