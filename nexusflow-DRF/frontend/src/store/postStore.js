import { create } from 'zustand'
import api from '../services/api'

export const usePostStore = create((set, get) => ({
  posts:    [],
  isLoading: false,
  hasMore:   true,
  page:      1,
  feedType:  'following',
  error:     null,

  setFeedType: (type) => {
    set({ feedType: type, posts: [], page: 1, hasMore: true })
    get().fetchPosts(true)
  },

  fetchPosts: async (reset = false) => {
    if (get().isLoading) return
    set({ isLoading: true, error: null })

    try {
      const { page, posts, feedType } = get()
      const currentPage = reset ? 1 : page

      const res = await api.get(`/posts/?feed=${feedType}&page=${currentPage}`)
      const data = res.data

      const newPosts = data.results || data
      set({
        posts:     reset ? newPosts : [...posts, ...newPosts],
        hasMore:   !!data.next,
        page:      currentPage + 1,
        isLoading: false,
      })
    } catch (err) {
      set({ isLoading: false, error: err.message })
    }
  },

  createPost: async (formData) => {
    try {
      const res = await api.post('/posts/', formData)
      set((s) => ({ posts: [res.data, ...s.posts] }))
      return { success: true, post: res.data }
    } catch (err) {
      const error = err.response?.data || 'Failed to create post'
      return { success: false, error }
    }
  },

  deletePost: async (postId) => {
    try {
      await api.delete(`/posts/${postId}/`)
      set((s) => ({ posts: s.posts.filter((p) => p.id !== postId) }))
      return { success: true }
    } catch {
      return { success: false }
    }
  },

  toggleLike: async (postId) => {
    // Optimistic update
    const { posts } = get()
    const post = posts.find((p) => p.id === postId)
    if (!post) return

    const optimistic = {
      is_liked:    !post.is_liked,
      likes_count: post.is_liked ? post.likes_count - 1 : post.likes_count + 1,
    }
    set((s) => ({
      posts: s.posts.map((p) => (p.id === postId ? { ...p, ...optimistic } : p))
    }))

    try {
      const res = await api.post(`/posts/${postId}/like/`)
      set((s) => ({
        posts: s.posts.map((p) =>
          p.id === postId
            ? { ...p, is_liked: res.data.is_liked, likes_count: res.data.likes_count }
            : p
        )
      }))
    } catch {
      // Revert on error
      set((s) => ({
        posts: s.posts.map((p) => (p.id === postId ? post : p))
      }))
    }
  },

  toggleBookmark: async (postId) => {
    try {
      const res = await api.post(`/posts/${postId}/bookmark/`)
      set((s) => ({
        posts: s.posts.map((p) =>
          p.id === postId ? { ...p, is_bookmarked: res.data.is_bookmarked } : p
        )
      }))
      return res.data
    } catch {
      return null
    }
  },

  updatePost: (postId, updates) => {
    set((s) => ({
      posts: s.posts.map((p) => (p.id === postId ? { ...p, ...updates } : p))
    }))
  },
}))