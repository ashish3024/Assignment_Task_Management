import apiClient from '@/lib/api';
import { User } from '@/types';

export const authApi = {
  register: async (data: { name: string; email: string; password: string }): Promise<{ user: User }> => {
    const res = await apiClient.post('/auth/register', data);
    return res.data;
  },

  login: async (data: { email: string; password: string }): Promise<{ user: User }> => {
    const res = await apiClient.post('/auth/login', data);
    return res.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  getMe: async (): Promise<{ user: User }> => {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },
};
