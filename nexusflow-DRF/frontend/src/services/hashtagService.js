// src/services/hashtagService.js
import apiClient from './apiClient';

const hashtagService = {
  getTrendingHashtags: async () => {
    const response = await apiClient.get('/hashtags/trending/');
    return response.data;
  },
};

export default hashtagService; // ✅ default export