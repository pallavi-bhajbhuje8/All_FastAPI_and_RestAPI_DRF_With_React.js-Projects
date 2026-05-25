import api from './api'

export const productService = {
  async getProducts(params = {}) {
    const response = await api.get('/api/products', { params })
    return response.data
  },

  async getProduct(id) {
    const response = await api.get(`/api/products/${id}`)
    return response.data
  },

  async getProductBySlug(slug) {
    const response = await api.get(`/api/products/slug/${slug}`)
    return response.data
  },

  async createProduct(productData) {
    const response = await api.post('/api/products', productData)
    return response.data
  },

  async updateProduct(id, productData) {
    const response = await api.put(`/api/products/${id}`, productData)
    return response.data
  },

  async deleteProduct(id) {
    const response = await api.delete(`/api/products/${id}`)
    return response.data
  },

  async getReviews(productId) {
    const response = await api.get(`/api/products/${productId}/reviews`)
    return response.data
  },

  async createReview(reviewData) {
    const response = await api.post('/api/products/reviews', reviewData)
    return response.data
  },

  async addToWishlist(productId) {
    const response = await api.post(`/api/products/wishlist/${productId}`)
    return response.data
  },

  async removeFromWishlist(productId) {
    const response = await api.delete(`/api/products/wishlist/${productId}`)
    return response.data
  },

  async getWishlist() {
    const response = await api.get('/api/products/wishlist/me')
    return response.data
  },
}