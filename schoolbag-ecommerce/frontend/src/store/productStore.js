import { create } from 'zustand'
import { productService } from '../services/products'

export const useProductStore = create((set) => ({
  products: [],
  currentProduct: null,
  wishlist: [],
  loading: false,
  filters: {
    category: null,
    search: '',
    minPrice: null,
    maxPrice: null,
    sortBy: 'created_at',
    order: 'desc',
  },

  fetchProducts: async (params = {}) => {
    set({ loading: true })
    try {
      const products = await productService.getProducts(params)
      set({ products, loading: false })
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  fetchProduct: async (id) => {
    set({ loading: true })
    try {
      const product = await productService.getProduct(id)
      set({ currentProduct: product, loading: false })
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  fetchProductBySlug: async (slug) => {
    set({ loading: true })
    try {
      const product = await productService.getProductBySlug(slug)
      set({ currentProduct: product, loading: false })
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  setFilters: (filters) => {
    set({ filters: { ...filters } })
  },

  fetchWishlist: async () => {
    try {
      const wishlist = await productService.getWishlist()
      set({ wishlist })
    } catch (error) {
      // Silently fail
    }
  },

  addToWishlist: async (productId) => {
    try {
      await productService.addToWishlist(productId)
      // Refetch wishlist
      const wishlist = await productService.getWishlist()
      set({ wishlist })
    } catch (error) {
      throw error
    }
  },

  removeFromWishlist: async (productId) => {
    try {
      await productService.removeFromWishlist(productId)
      // Refetch wishlist
      const wishlist = await productService.getWishlist()
      set({ wishlist })
    } catch (error) {
      throw error
    }
  },
}))