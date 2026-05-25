import { create } from 'zustand';
import api from '../api';

const useAppointmentStore = create((set, get) => ({
  appointments: [],
  slots: [],
  isLoading: false,
  error: null,

  fetchAppointments: async (filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await api.get(`/appointments?${params}`);
      set({ appointments: res.data, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.detail || 'Failed to fetch', isLoading: false });
    }
  },

  fetchSlots: async (date, providerId) => {
    try {
      const res = await api.get(`/appointments/slots/${date}?provider_id=${providerId}`);
      set({ slots: res.data });
      return res.data;
    } catch (err) {
      console.error('Slot fetch error:', err);
      return [];
    }
  },

  createAppointment: async (data) => {
    set({ isLoading: true });
    try {
      const res = await api.post('/appointments', data);
      set(state => ({
        appointments: [res.data, ...state.appointments],
        isLoading: false
      }));
      return { success: true, data: res.data };
    } catch (err) {
      set({ isLoading: false });
      return { success: false, error: err.response?.data?.detail || 'Failed to create' };
    }
  },

  updateAppointment: async (id, data) => {
    try {
      const res = await api.put(`/appointments/${id}`, data);
      set(state => ({
        appointments: state.appointments.map(a => a.id === id ? res.data : a)
      }));
      return { success: true, data: res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.detail || 'Update failed' };
    }
  },

  deleteAppointment: async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      set(state => ({
        appointments: state.appointments.filter(a => a.id !== id)
      }));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.detail || 'Delete failed' };
    }
  },

  handleWsUpdate: (data) => {
    const { appointments } = get();
    if (data.deleted) {
      set({ appointments: appointments.filter(a => a.id !== data.id) });
    } else {
      const exists = appointments.find(a => a.id === data.id);
      if (exists) {
        set({
          appointments: appointments.map(a =>
            a.id === data.id ? { ...a, ...data } : a
          )
        });
      }
    }
  },
}));

export default useAppointmentStore;