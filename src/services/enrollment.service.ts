import { api } from './api';
import type { Enrollment } from '../types';

export const enrollmentService = {
  create: (courseId: number) => api.post<Enrollment>('/api/enrollments', { courseId }).then((r) => r.data),
  mine: () => api.get<Enrollment[]>('/api/enrollments/mine').then((r) => r.data),
  get: (id: number) => api.get<Enrollment>(`/api/enrollments/${id}`).then((r) => r.data),
  
  cancel: (id: number) => api.delete<Enrollment>(`/api/enrollments/${id}`).then((r) => r.data),
  forCourse: (courseId: number) =>
    api.get<Enrollment[]>(`/api/enrollments/course/${courseId}`).then((r) => r.data),
  confirm: (id: number) => api.patch<Enrollment>(`/api/enrollments/${id}/confirm`).then((r) => r.data),
};
