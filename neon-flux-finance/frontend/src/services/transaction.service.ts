import api from './api';
import { Transaction } from '../types';

export const transactionService = {
  async getAll() {
    const response = await api.get<Transaction[]>('/transactions/');
    return response.data;
  },

  async create(data: Partial<Transaction>) {
    const response = await api.post<Transaction>('/transactions/', data);
    return response.data;
  },

  async update(id: number, data: Partial<Transaction>) {
    const response = await api.put<Transaction>(`/transactions/${id}`, data);
    return response.data;
  },

  async delete(id: number) {
    await api.delete(`/transactions/${id}`);
  },
};