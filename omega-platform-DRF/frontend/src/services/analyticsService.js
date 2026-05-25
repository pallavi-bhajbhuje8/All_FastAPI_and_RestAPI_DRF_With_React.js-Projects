import api from './api'

export const analyticsService = {
  getDashboard: async (projectId) => {
    const response = await api.get('/analytics/dashboard/', {
      params: { project: projectId }
    })
    return response.data
  },

  getActivityLogs: async (projectId) => {
    const response = await api.get('/analytics/activity-logs/', {
      params: projectId ? { project: projectId } : {}
    })
    return response.data
  },
}