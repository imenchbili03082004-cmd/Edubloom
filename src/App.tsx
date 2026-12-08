import { Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import RequireRole from './components/navigation/RequireRole';
import HomePage from './pages/public/HomePage';
import CatalogPage from './pages/public/CatalogPage';
import CourseDetailsPage from './pages/public/CourseDetailsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import StudentDashboard from './pages/student/StudentDashboard';
import MyEnrollmentsPage from './pages/student/MyEnrollmentsPage';
import NotificationsPage from './pages/student/NotificationsPage';
import ProfilePage from './pages/shared/ProfilePage';
import InstructorDashboard from './pages/instructor/InstructorDashboard';
import CourseManager from './pages/instructor/CourseManager';
import CourseFormPage from './pages/instructor/CourseFormPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersPage from './pages/admin/UsersPage';
import UserDetailPage from './pages/admin/UserDetailPage';
import AdminEnrollmentsPage from './pages/admin/AdminEnrollmentsPage';
import { ButtonLink } from './components/ui/Button';

function NotFoundPage() {
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="page-title mt-2">This page wandered off</h1>
      <p className="mt-2 text-navy-600">We couldn't find what you were looking for.</p>
      <ButtonLink to="/" className="mt-6">Back home</ButtonLink>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="courses" element={<CatalogPage />} />
        <Route path="courses/:id" element={<CourseDetailsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<RequireRole roles={['STUDENT']} />}>
        <Route path="student" element={<DashboardLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="enrollments" element={<MyEnrollmentsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<RequireRole roles={['INSTRUCTOR']} />}>
        <Route path="instructor" element={<DashboardLayout />}>
          <Route index element={<InstructorDashboard />} />
          <Route path="courses" element={<CourseManager base="/instructor/courses" />} />
          <Route path="courses/new" element={<CourseFormPage base="/instructor/courses" />} />
          <Route path="courses/:id/edit" element={<CourseFormPage base="/instructor/courses" />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<RequireRole roles={['ADMIN']} />}>
        <Route path="admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/:id" element={<UserDetailPage />} />
          <Route path="courses" element={<CourseManager base="/admin/courses" />} />
          <Route path="courses/new" element={<CourseFormPage base="/admin/courses" />} />
          <Route path="courses/:id/edit" element={<CourseFormPage base="/admin/courses" />} />
          <Route path="enrollments" element={<AdminEnrollmentsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>
    </Routes>
  );
}
