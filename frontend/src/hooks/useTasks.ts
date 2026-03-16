import apiClient from '@/lib/api';
import {
  Task,
  TasksResponse,
  TaskStats,
  CreateTaskPayload,
  UpdateTaskPayload,
  TaskFilters,
} from '@/types';

export const tasksApi = {
  getTasks: async (filters: TaskFilters = {}): Promise<TasksResponse> => {
    const params = new URLSearchParams();
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));
    if (filters.status) params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.order) params.set('order', filters.order);

    const res = await apiClient.get(`/tasks?${params.toString()}`);
    return res.data.data;
  },

  getTask: async (id: string): Promise<Task> => {
    const res = await apiClient.get(`/tasks/${id}`);
    return res.data.data;
  },

  createTask: async (data: CreateTaskPayload): Promise<Task> => {
    const res = await apiClient.post('/tasks', data);
    return res.data.data;
  },

  updateTask: async (id: string, data: UpdateTaskPayload): Promise<Task> => {
    const res = await apiClient.put(`/tasks/${id}`, data);
    return res.data.data;
  },

  deleteTask: async (id: string): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
  },

  getStats: async (): Promise<TaskStats> => {
    const res = await apiClient.get('/tasks/stats');
    return res.data.data;
  },
};
