import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Library, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Blob, Sparkle } from '../../components/illustrations';

const sections = [
  { to: '/admin/users', icon: Users, title: 'Users', text: 'Browse all accounts, view details and remove users.' },
  { to: '/admin/courses', icon: Library, title: 'Courses', text: 'Create, edit, publish, archive and delete courses.' },
  { to: '/admin/enrollments', icon: ClipboardList, title: 'Enrollments', text: 'Inspect enrollments for a course and confirm pending ones.' },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-blush-100 p-6 sm:p-8">
        <Blob variant={0} className="absolute -right-10 -top-12 h-56 w-56 text-blush" />
        <Sparkle className="absolute right-1/3 top-6 hidden h-5 w-5 text-burgundy sm:block" />
        <div className="relative">
          <p className="eyebrow">Administration</p>
          <h1 className="page-title mt-1">Hello, <em className="text-burgundy">{user?.fullName.split(' ')[0]}</em></h1>
          <p className="mt-2 max-w-lg text-navy-700">Everything you can manage with the EduBloom API, in one place.</p>
        </div>
      </section>
      <section aria-label="Administrative sections" className="grid gap-4 md:grid-cols-3">
        {sections.map(({ to, icon: Icon, title, text }, i) => (
          <Link key={to} to={to} className="card group p-6 transition hover:-translate-y-1 hover:shadow-lift" style={{ borderRadius: i === 1 ? '8px 28px 8px 28px' : '28px 8px 28px 8px' }}>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy-50 text-burgundy"><Icon className="h-6 w-6" aria-hidden /></span>
            <h2 className="mt-4 font-display text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-navy-600">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-burgundy">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </section>
    </div>
  );
}
