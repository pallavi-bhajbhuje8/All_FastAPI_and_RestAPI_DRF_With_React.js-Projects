import api from './api'

export const postService = {
  getPosts: (feed = 'following', page = 1) =>
    api.get(`/posts/?feed=${feed}&page=${page}`).then((r) => r.data),

  // FIX: Use FormData for image uploads
  createPost: async ({ content, image }) => {
    const formData = new FormData()
    formData.append('content', content)
    if (image) formData.append('image', image)
    const res = await api.post('/posts/', formData)
    return res.data
  },

  updatePost: async (id, { content, image }) => {
    const formData = new FormData()
    if (content) formData.append('content', content)
    if (image)   formData.append('image', image)
    const res = await api.patch(`/posts/${id}/`, formData)
    return res.data
  },

  deletePost:       (id)        => api.delete(`/posts/${id}/`),
  likePost:         (id)        => api.post(`/posts/${id}/like/`).then((r) => r.data),
  bookmarkPost:     (id)        => api.post(`/posts/${id}/bookmark/`).then((r) => r.data),
  getComments:      (id)        => api.get(`/posts/${id}/comments/`).then((r) => r.data),
  addComment:       (id, text)  => api.post(`/posts/${id}/comments/`, { content: text }).then((r) => r.data),
  searchPosts:      (q)         => api.get(`/posts/search/?q=${q}`).then((r) => r.data),
  getTrendingTags:  ()          => api.get('/posts/trending_hashtags/').then((r) => r.data),
  getBookmarked:    ()          => api.get('/posts/bookmarked/').then((r) => r.data),
}