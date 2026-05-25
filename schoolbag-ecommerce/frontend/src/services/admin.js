import api from './api'

export const adminService = {
  async getDashboardStats() {
    const response = await api.get('/api/admin/dashboard')
    return response.data
  },

  async getAllOrders(params = {}) {
    const response = await api.get('/api/admin/orders', { params })
    return response.data
  },

  async updateOrderStatus(orderId, statusData) {
    const response = await api.put(`/api/admin/orders/${orderId}`, statusData)
    return response.data
  },

  async getAllUsers(params = {}) {
    const response = await api.get('/api/admin/users', { params })
    return response.data
  },

  async updateUserRole(userId, role) {
    const response = await api.put(`/api/admin/users/${userId}/role`, { role })
    return response.data
  },

  async toggleUserActive(userId) {
    const response = await api.put(`/api/admin/users/${userId}/toggle-active`)
    return response.data
  },
}