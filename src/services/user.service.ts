import { api } from './api';
import type { User } from '../types';

export const userService = {
  me: () => api.get<User>('/api/users/me').then((r) => r.data),
  updateMe: (data: { fullName: string; email: string }) =>
    api.put<User>('/api/users/me', data).then((r) => r.data),
  list: () => api.get<User[]>('/api/users').then((r) => r.data),
  get: (id: number) => api.get<User>(`/api/users/${id}`).then((r) => r.data),
  remove: (id: number) => api.delete(`/api/users/${id}`).then(() => undefined),
};
