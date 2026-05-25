import { create } from 'zustand'
import { cartService } from '../services/cart'
import toast from 'react-hot-toast'

export const useCartStore = create((set, get) => ({
  items: [],
  subtotal: 0,
  totalItems: 0,
  loading: false,

  fetchCart: async () => {
    set({ loading: true })
    try {
      const data = await cartService.getCart()
      set({ 
        items: data.items, 
        subtotal: data.subtotal, 
        totalItems: data.total_items,
        loading: false 
      })
    } catch (error) {
      set({ loading: false })
      // Silently fail if not authenticated
    }
  },

  addToCart: async (item) => {
    try {
      await cartService.addToCart(item)
      await get().fetchCart()
      toast.success('Added to cart!')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add to cart')
      throw error
    }
  },

  updateCartItem: async (itemId, data) => {
    try {
      await cartService.updateCartItem(itemId, data)
      await get().fetchCart()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update cart')
      throw error
    }
  },

  removeFromCart: async (itemId) => {
    try {
      await cartService.removeFromCart(itemId)
      await get().fetchCart()
      toast.success('Removed from cart')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to remove item')
      throw error
    }
  },

  clearCart: async () => {
    try {
      await cartService.clearCart()
      set({ items: [], subtotal: 0, totalItems: 0 })
      toast.success('Cart cleared')
    } catch (error) {
      toast.error('Failed to clear cart')
      throw error
    }
  },
}))