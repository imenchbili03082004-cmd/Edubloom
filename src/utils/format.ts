import type { CourseLevel, CourseStatus, EnrollmentStatus, UserRole } from '../types';

const currency = import.meta.env.VITE_CURRENCY || 'USD';

export function formatPrice(price: number): string {
  if (price === 0) return 'Free';
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price);
  } catch {
    return price.toFixed(2);
  }
}

export function formatDate(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const toTime = (value?: string) => {
  const t = value ? new Date(value).getTime() : 0;
  return isNaN(t) ? 0 : t;
};

export const levelLabel: Record<CourseLevel, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export const courseStatusLabel: Record<CourseStatus, string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  ARCHIVED: 'Archived',
};

export const enrollmentStatusHint: Record<EnrollmentStatus, string> = {
  PENDING: 'Waiting for confirmation',
  CONFIRMED: 'Enrollment confirmed',
  CANCELLED: 'Enrollment cancelled',
};

export const roleLabel: Record<UserRole, string> = {
  STUDENT: 'Student',
  INSTRUCTOR: 'Instructor',
  ADMIN: 'Administrator',
};

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || '?'
  );
}

export function homePathFor(role: UserRole): string {
  return role === 'ADMIN' ? '/admin' : role === 'INSTRUCTOR' ? '/instructor' : '/student';
}
