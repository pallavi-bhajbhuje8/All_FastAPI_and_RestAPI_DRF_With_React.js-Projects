import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.post('/auth/login', { email, password });
          const { access_token, user } = res.data;
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
          set({ user, token: access_token, isLoading: false });
          return { success: true };
        } catch (err) {
          const msg = err.response?.data?.detail || 'Login failed';
          set({ error: msg, isLoading: false });
          return { success: false, error: msg };
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.post('/auth/register', data);
          const { access_token, user } = res.data;
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
          set({ user, token: access_token, isLoading: false });
          return { success: true };
        } catch (err) {
          const msg = err.response?.data?.detail || 'Registration failed';
          set({ error: msg, isLoading: false });
          return { success: false, error: msg };
        }
      },

      logout: () => {
        delete api.defaults.headers.common['Authorization'];
        set({ user: null, token: null, error: null });
      },

      initAuth: () => {
        const { token } = get();
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'medevio-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

export default useAuthStore;