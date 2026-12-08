import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, BookOpen, ClipboardList, Compass, GraduationCap, LayoutDashboard, Library, LogOut, Menu, PlusCircle, User as UserIcon, Users, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Logo } from '../components/ui/Logo';
import { DropdownMenu } from '../components/ui/Navigation';
import { RoleBadge } from '../components/ui/Badges';
import { PlantMotif } from '../components/illustrations';
import { DemoBanner } from './PublicLayout';
import { homePathFor, initials } from '../utils/format';
import type { UserRole } from '../types';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export function navFor(role: UserRole): NavItem[] {
  switch (role) {
    case 'STUDENT':
      return [
        { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/student/enrollments', label: 'My enrollments', icon: GraduationCap },
        { to: '/student/notifications', label: 'Notifications', icon: Bell },
        { to: '/student/profile', label: 'Profile', icon: UserIcon },
        { to: '/courses', label: 'Browse catalog', icon: Compass },
      ];
    case 'INSTRUCTOR':
      return [
        { to: '/instructor', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/instructor/courses', label: 'My courses', icon: Library, end: true },
        { to: '/instructor/courses/new', label: 'Create course', icon: PlusCircle },
        { to: '/instructor/profile', label: 'Profile', icon: UserIcon },
        { to: '/courses', label: 'Public catalog', icon: Compass },
      ];
    case 'ADMIN':
      return [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/admin/users', label: 'Users', icon: Users },
        { to: '/admin/courses', label: 'Courses', icon: Library },
        { to: '/admin/enrollments', label: 'Enrollments', icon: ClipboardList },
        { to: '/admin/profile', label: 'Profile', icon: UserIcon },
        { to: '/courses', label: 'Public catalog', icon: Compass },
      ];
  }
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  if (!user) return null;
  const items = navFor(user.role);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_1fr]">
      {open && <div className="fixed inset-0 z-40 bg-navy/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy text-cream transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`} aria-label="Sidebar">
        <div className="flex h-16 items-center justify-between px-5">
          <Logo light to={homePathFor(user.role)} />
          <button className="rounded-full p-2 hover:bg-cream/10 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-burgundy text-cream' : 'text-cream/80 hover:bg-cream/10'}`}>
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="relative border-t border-cream/10 p-4">
          <PlantMotif className="absolute -top-14 right-4 h-16 w-16 text-blush opacity-90" />
          <p className="truncate text-sm font-semibold">{user.fullName}</p>
          <p className="truncate text-xs text-cream/60">{user.email}</p>
          <button onClick={logout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-cream/30 py-2 text-sm font-semibold hover:bg-cream/10">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <DemoBanner />
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-navy/10 bg-cream/90 px-4 backdrop-blur sm:px-6 lg:px-10">
          <button className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-navy/5 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
          <div className="hidden items-center gap-2 lg:flex">
            <BookOpen className="h-4 w-4 text-burgundy" aria-hidden />
            <RoleBadge role={user.role} />
          </div>
          <DropdownMenu
            trigger={
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy text-xs font-bold text-cream">{initials(user.fullName)}</span>
                <span className="hidden max-w-[140px] truncate text-sm font-semibold sm:inline">{user.fullName}</span>
              </span>
            }
            items={[
              { label: 'Profile', to: `${homePathFor(user.role)}/profile`, icon: UserIcon },
              { label: 'Public site', to: '/', icon: Compass },
              { label: 'Sign out', onClick: logout, icon: LogOut, danger: true },
            ]}
          />
        </header>
        <main className="route-fade mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
