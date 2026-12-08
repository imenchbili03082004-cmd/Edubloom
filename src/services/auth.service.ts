import { api } from './api';
import type { AuthResult } from '../types';

export const authService = {
  register: (data: { fullName: string; email: string; password: string }) =>
    api.post<AuthResult>('/api/users/register', data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthResult>('/api/users/login', data).then((r) => r.data),
};
