import api from './axios';

export const analyticsAPI = {
  getProjectOverview: async (projectId) => {
    const response = await api.get('/analytics/overview/project_overview/', {
      params: { project: projectId },
    });
    return response.data;
  },
  
  getUserProductivity: async (userId) => {
    const response = await api.get('/analytics/overview/user_productivity/', {
      params: { user: userId },
    });
    return response.data;
  },
  
  getTimeTracking: async (params) => {
    const response = await api.get('/analytics/time-tracking/', { params });
    return response.data;
  },
  
  startTimeTracking: async (taskId, description) => {
    const response = await api.post('/analytics/time-tracking/', {
      task: taskId,
      description,
      start_time: new Date().toISOString(),
    });
    return response.data;
  },
  
  stopTimeTracking: async (id) => {
    const response = await api.patch(`/analytics/time-tracking/${id}/`, {
      end_time: new Date().toISOString(),
    });
    return response.data;
  },
};