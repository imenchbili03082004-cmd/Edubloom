import { api } from './api';
import type { NotificationItem } from '../types';

export const notificationService = {
  mine: () => api.get<NotificationItem[]>('/api/notifications/mine').then((r) => r.data),
  markRead: (id: number) =>
    api.patch<NotificationItem>(`/api/notifications/${id}/read`).then((r) => r.data),
};
