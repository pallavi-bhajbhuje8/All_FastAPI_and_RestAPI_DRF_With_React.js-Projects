import api from './api'

export const projectService = {
  getProjects: async (organizationId) => {
    const response = await api.get('/projects/', {
      params: organizationId ? { organization: organizationId } : {}
    })
    return response.data
  },

  getProject: async (id) => {
    const response = await api.get(`/projects/${id}/`)
    return response.data
  },

  createProject: async (data) => {
    const response = await api.post('/projects/', data)
    return response.data
  },

  updateProject: async (id, data) => {
    const response = await api.put(`/projects/${id}/`, data)
    return response.data
  },

  deleteProject: async (id) => {
    await api.delete(`/projects/${id}/`)
  },

  toggleFavorite: async (id) => {
    const response = await api.post(`/projects/${id}/toggle_favorite/`)
    return response.data
  },

  addMember: async (id, userId, role) => {
    const response = await api.post(`/projects/${id}/add_member/`, {
      user_id: userId,
      role,
    })
    return response.data
  },
}