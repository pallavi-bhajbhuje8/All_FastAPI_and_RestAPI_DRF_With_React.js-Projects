// src/services/apiClient.js  ← CREATE THIS FILE
import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',  // uses vite proxy
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Auto-attach token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token') 
               || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Handle token expiry
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;