import api from './api'

export const cartService = {
  async getCart() {
    const response = await api.get('/api/cart')
    return response.data
  },

  async addToCart(item) {
    const response = await api.post('/api/cart', item)
    return response.data
  },

  async updateCartItem(itemId, data) {
    const response = await api.put(`/api/cart/${itemId}`, data)
    return response.data
  },

  async removeFromCart(itemId) {
    const response = await api.delete(`/api/cart/${itemId}`)
    return response.data
  },

  async clearCart() {
    const response = await api.delete('/api/cart')
    return response.data
  },
}