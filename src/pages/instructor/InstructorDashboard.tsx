import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { courseService } from '../../services/course.service';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, toTime } from '../../utils/format';
import { Blob, PencilMotif, Sparkle } from '../../components/illustrations';
import { StatusBadge } from '../../components/ui/Badges';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => courseService.mine(), []);
  const courses = data ?? [];
  const recent = [...courses].sort((a, b) => toTime(b.updatedAt) - toTime(a.updatedAt)).slice(0, 4);
  const tiles = [
    { label: 'Drafts', status: 'DRAFT' as const, cls: 'bg-cream-300 border-dashed border-navy/40' },
    { label: 'Published', status: 'PUBLISHED' as const, cls: 'bg-leaf-50 border-leaf/40' },
    { label: 'Archived', status: 'ARCHIVED' as const, cls: 'bg-navy/5 border-navy/20' },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-blush-100 p-6 sm:p-8">
        <Blob variant={1} className="absolute -right-10 -top-12 h-56 w-56 text-blush" />
        <Sparkle className="absolute right-1/3 top-6 hidden h-5 w-5 text-burgundy sm:block" />
        <PencilMotif className="absolute bottom-3 right-6 hidden h-24 w-24 text-navy sm:block" />
        <div className="relative">
          <p className="eyebrow">Instructor dashboard</p>
          <h1 className="page-title mt-1">Welcome, <em className="text-burgundy">{user?.fullName.split(' ')[0]}</em></h1>
          <p className="mt-2 max-w-md text-navy-700">Create new courses, polish your drafts and publish when you're ready.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <ButtonLink to="/instructor/courses/new" size="sm"><Plus className="h-4 w-4" /> Create a course</ButtonLink>
            <ButtonLink to="/instructor/courses" variant="outline" size="sm">Manage courses</ButtonLink>
          </div>
        </div>
      </section>

      {loading ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : courses.length === 0 ? (
        <EmptyState kind="plant" title="Plant your first course" description="You haven't created any courses yet. New courses start as drafts." action={<ButtonLink to="/instructor/courses/new">Create a course</ButtonLink>} />
      ) : (
        <>
          <section aria-label="Course status summary" className="grid gap-4 sm:grid-cols-3">
            {tiles.map((t) => (
              <div key={t.label} className={`rounded-2xl border p-5 ${t.cls}`}>
                <p className="text-sm font-semibold text-navy-600">{t.label}</p>
                <p className="font-display text-4xl font-semibold">{courses.filter((c) => c.status === t.status).length}</p>
              </div>
            ))}
          </section>
          <section className="card p-6" aria-labelledby="recent-title">
            <div className="flex items-center justify-between">
              <h2 id="recent-title" className="font-display text-xl font-semibold">Recently updated</h2>
              <Link to="/instructor/courses" className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy hover:underline">All courses <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <ul className="mt-3 divide-y divide-navy/10">
              {recent.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <Link to={`/instructor/courses/${c.id}/edit`} className="block truncate font-semibold hover:text-burgundy">{c.title}</Link>
                    <p className="text-xs text-navy-600">{c.category} · Updated {formatDate(c.updatedAt)}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
