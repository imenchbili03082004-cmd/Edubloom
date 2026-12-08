import { api } from './api';
import type { Course, CourseInput, CourseUpdateInput } from '../types';

export const courseService = {
  list: () => api.get<Course[]>('/api/courses').then((r) => r.data),
  get: (id: number) => api.get<Course>(`/api/courses/${id}`).then((r) => r.data),
  search: (keyword: string) =>
    api.get<Course[]>('/api/courses/search', { params: { keyword } }).then((r) => r.data),
  byCategory: (category: string) =>
    api.get<Course[]>(`/api/courses/category/${encodeURIComponent(category)}`).then((r) => r.data),
  mine: () => api.get<Course[]>('/api/courses/mine').then((r) => r.data),
  create: (data: CourseInput) => api.post<Course>('/api/courses', data).then((r) => r.data),
  
  update: (id: number, data: CourseUpdateInput) =>
    api.put<Course>(`/api/courses/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/api/courses/${id}`).then(() => undefined),
};
