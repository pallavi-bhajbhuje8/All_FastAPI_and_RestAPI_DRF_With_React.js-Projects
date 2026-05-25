import api from './api'

export const organizationService = {
  getOrganizations: async () => {
    const response = await api.get('/organizations/')
    return response.data
  },

  getOrganization: async (id) => {
    const response = await api.get(`/organizations/${id}/`)
    return response.data
  },

  createOrganization: async (data) => {
    const response = await api.post('/organizations/', data)
    return response.data
  },

  updateOrganization: async (id, data) => {
    const response = await api.put(`/organizations/${id}/`, data)
    return response.data
  },

  deleteOrganization: async (id) => {
    await api.delete(`/organizations/${id}/`)
  },

  getMembers: async (id) => {
    const response = await api.get(`/organizations/${id}/members/`)
    return response.data
  },

  inviteMember: async (id, data) => {
    const response = await api.post(`/organizations/${id}/invite/`, data)
    return response.data
  },

  removeMember: async (id, userId) => {
    await api.post(`/organizations/${id}/remove_member/`, { user_id: userId })
  },
}