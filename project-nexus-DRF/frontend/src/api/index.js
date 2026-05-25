import api from './axios';

export const workspacesAPI = {
  // Get all workspaces
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/workspaces/', { params });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch workspaces' };
    }
  },

  // Get single workspace
  getById: async (id) => {
    try {
      const response = await api.get(`/workspaces/${id}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch workspace' };
    }
  },

  // Create workspace
  create: async (data) => {
    try {
      const response = await api.post('/workspaces/', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to create workspace' };
    }
  },

  // Update workspace
  update: async (id, data) => {
    try {
      const response = await api.patch(`/workspaces/${id}/`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to update workspace' };
    }
  },

  // Delete workspace
  delete: async (id) => {
    try {
      await api.delete(`/workspaces/${id}/`);
      return true;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to delete workspace' };
    }
  },

  // Get workspace members
  getMembers: async (id) => {
    try {
      const response = await api.get(`/workspaces/${id}/members/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch members' };
    }
  },

  // Add member to workspace
  addMember: async (id, memberId) => {
    try {
      const response = await api.post(`/workspaces/${id}/add-member/`, { user_id: memberId });
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to add member' };
    }
  },

  // Remove member from workspace
  removeMember: async (id, memberId) => {
    try {
      await api.post(`/workspaces/${id}/remove-member/`, { user_id: memberId });
      return true;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to remove member' };
    }
  },
};

export const projectsAPI = {
  // Get all projects
  getAll: async (workspaceId, params = {}) => {
    try {
      const response = await api.get('/projects/', {
        params: { ...params, workspace: workspaceId }
      });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch projects' };
    }
  },

  // Get single project
  getById: async (id) => {
    try {
      const response = await api.get(`/projects/${id}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch project' };
    }
  },

  // Create project
  create: async (data) => {
    try {
      const response = await api.post('/projects/', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to create project' };
    }
  },

  // Update project
  update: async (id, data) => {
    try {
      const response = await api.patch(`/projects/${id}/`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to update project' };
    }
  },

  // Delete project
  delete: async (id) => {
    try {
      await api.delete(`/projects/${id}/`);
      return true;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to delete project' };
    }
  },
};

export const tasksAPI = {
  // Get all tasks
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/tasks/', { params });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch tasks' };
    }
  },

  // Get single task
  getById: async (id) => {
    try {
      const response = await api.get(`/tasks/${id}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch task' };
    }
  },

  // Create task
  create: async (data) => {
    try {
      const response = await api.post('/tasks/', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to create task' };
    }
  },

  // Update task
  update: async (id, data) => {
    try {
      const response = await api.patch(`/tasks/${id}/`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to update task' };
    }
  },

  // Delete task
  delete: async (id) => {
    try {
      await api.delete(`/tasks/${id}/`);
      return true;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to delete task' };
    }
  },

  // Get tasks by board
  getByBoard: async (boardId, params = {}) => {
    try {
      const response = await api.get('/tasks/', {
        params: { ...params, board: boardId }
      });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch board tasks' };
    }
  },

  // Get task boards
  getBoards: async (projectId) => {
    try {
      const response = await api.get('/taskboards/', {
        params: { project: projectId }
      });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch boards' };
    }
  },

  // Update task board position
  updateBoardPosition: async (taskId, boardId) => {
    try {
      const response = await api.patch(`/tasks/${taskId}/`, { board: boardId });
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to update task position' };
    }
  },

  // Add comment to task
  addComment: async (taskId, content) => {
    try {
      const response = await api.post(`/tasks/${taskId}/comments/`, { content });
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to add comment' };
    }
  },

  // Add attachment to task
  addAttachment: async (taskId, file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post(`/tasks/${taskId}/attachments/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to upload attachment' };
    }
  },
};

export const analyticsAPI = {
  // Get dashboard analytics
  getDashboard: async () => {
    try {
      const response = await api.get('/analytics/dashboard/');
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch analytics' };
    }
  },

  // Get project analytics
  getProjectAnalytics: async (projectId) => {
    try {
      const response = await api.get(`/projects/${projectId}/analytics/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch project analytics' };
    }
  },

  // Get time tracking data
  getTimeTracking: async (params = {}) => {
    try {
      const response = await api.get('/analytics/time-tracking/', { params });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch time tracking' };
    }
  },
};

export const notificationsAPI = {
  // Get notifications
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/notifications/', { params });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch notifications' };
    }
  },

  // Mark notification as read
  markAsRead: async (id) => {
    try {
      const response = await api.patch(`/notifications/${id}/`, { is_read: true });
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to mark as read' };
    }
  },

  // Mark all as read
  markAllAsRead: async () => {
    try {
      const response = await api.post('/notifications/mark-all-read/');
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to mark all as read' };
    }
  },

  // Delete notification
  delete: async (id) => {
    try {
      await api.delete(`/notifications/${id}/`);
      return true;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to delete notification' };
    }
  },
};

export const chatAPI = {
  // Get channels
  getChannels: async (workspaceId) => {
    try {
      const response = await api.get('/chat/channels/', {
        params: { workspace: workspaceId }
      });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch channels' };
    }
  },

  // Get messages
  getMessages: async (channelId, params = {}) => {
    try {
      const response = await api.get(`/chat/channels/${channelId}/messages/`, { params });
      return Array.isArray(response.data) ? response.data : response.data.results || [];
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to fetch messages' };
    }
  },

  // Send message
  sendMessage: async (channelId, content) => {
    try {
      const response = await api.post(`/chat/channels/${channelId}/messages/`, { content });
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to send message' };
    }
  },

  // Create channel
  createChannel: async (data) => {
    try {
      const response = await api.post('/chat/channels/', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || { detail: 'Failed to create channel' };
    }
  },
};
