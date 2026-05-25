import api from './api'

export const orderService = {
  async createOrder(orderData) {
    const response = await api.post('/api/orders', orderData)
    return response.data
  },

  async getOrders() {
    const response = await api.get('/api/orders')
    return response.data
  },

  async getOrder(id) {
    const response = await api.get(`/api/orders/${id}`)
    return response.data
  },

  async verifyPayment(orderId, paymentIntentId) {
    const response = await api.post(`/api/orders/${orderId}/verify-payment`, {
      payment_intent_id: paymentIntentId,
    })
    return response.data
  },

  async cancelOrder(orderId) {
    const response = await api.put(`/api/orders/${orderId}/cancel`)
    return response.data
  },
}