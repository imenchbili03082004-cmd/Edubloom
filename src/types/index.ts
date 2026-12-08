export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type CourseStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type EnrollmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';
export type NotificationType = 'ENROLLMENT_CREATED' | 'ENROLLMENT_CANCELLED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: User;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  instructorId: number;
  price: number;
  durationHours: number;
  level: CourseLevel;
  status: CourseStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CourseInput {
  title: string;
  description: string;
  category: string;
  price: number;
  durationHours: number;
  level: CourseLevel;
}

export interface CourseUpdateInput extends CourseInput {
  status: CourseStatus;
}

export interface Enrollment {
  id: number;
  studentId: number;
  courseId: number;
  status: EnrollmentStatus;
  enrolledAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: number;
  userId: number;
  enrollmentId: number;
  courseId: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
