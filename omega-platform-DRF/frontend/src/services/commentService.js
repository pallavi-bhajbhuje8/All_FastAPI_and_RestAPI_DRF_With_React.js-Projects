import api from './api'

export const commentService = {
  getComments: async (taskId) => {
    const response = await api.get('/comments/', {
      params: { task: taskId }
    })
    return response.data
  },

  createComment: async (data) => {
    const response = await api.post('/comments/', data)
    return response.data
  },

  updateComment: async (id, data) => {
    const response = await api.put(`/comments/${id}/`, data)
    return response.data
  },

  deleteComment: async (id) => {
    await api.delete(`/comments/${id}/`)
  },

  reactToComment: async (id, reactionType) => {
    const response = await api.post(`/comments/${id}/react/`, {
      reaction_type: reactionType
    })
    return response.data
  },
}