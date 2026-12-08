import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Clock, Globe, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { courseService } from '../../services/course.service';
import { getErrorMessage } from '../../utils/errors';
import { courseStatusLabel, formatDate, formatPrice, toTime } from '../../utils/format';
import type { Course, CourseStatus } from '../../types';
import { LevelBadge, StatusBadge } from '../../components/ui/Badges';
import { Button, ButtonLink } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, ListSkeleton, PageHeader } from '../../components/ui/States';

const borderFor: Record<CourseStatus, string> = {
  DRAFT: 'border-l-[6px] border-l-navy/30 border-dashed',
  PUBLISHED: 'border-l-[6px] border-l-leaf',
  ARCHIVED: 'border-l-[6px] border-l-navy-400 bg-navy/5',
};


export default function CourseManager({ base }: { base: '/instructor/courses' | '/admin/courses' }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(async () => {
    const mine = await courseService.mine();
    if (!isAdmin) return mine;
    const pub = await courseService.list().catch(() => [] as Course[]);
    const ids = new Set(mine.map((c) => c.id));
    return [...mine, ...pub.filter((c) => !ids.has(c.id))];
  }, [isAdmin]);

  const [filter, setFilter] = useState<'ALL' | CourseStatus>('ALL');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<Course | null>(null);

  const all = [...(data ?? [])].sort((a, b) => toTime(b.updatedAt) - toTime(a.updatedAt));
  const list = filter === 'ALL' ? all : all.filter((c) => c.status === filter);

  const setStatus = async (c: Course, status: CourseStatus) => {
    if (busyId) return;
    setBusyId(c.id);
    try {
      const updated = await courseService.update(c.id, { title: c.title, description: c.description, category: c.category, price: c.price, durationHours: c.durationHours, level: c.level, status });
      setData((prev) => (prev ?? []).map((x) => (x.id === c.id ? updated : x)));
      toast.success(`“${c.title}” is now ${courseStatusLabel[status].toLowerCase()}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, { 403: 'You can only change courses you own.' }));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!toDelete || busyId) return;
    setBusyId(toDelete.id);
    try {
      await courseService.remove(toDelete.id);
      setData((prev) => (prev ?? []).filter((x) => x.id !== toDelete.id));
      toast.success('Course deleted.');
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err, { 403: 'You can only delete courses you own.' }));
    } finally {
      setBusyId(null);
    }
  };

  const filters: ('ALL' | CourseStatus)[] = ['ALL', 'DRAFT', 'PUBLISHED', 'ARCHIVED'];

  return (
    <>
      <PageHeader
        eyebrow={isAdmin ? 'Administration' : 'Instructor'}
        title={isAdmin ? 'Courses' : 'My courses'}
        description={isAdmin ? 'Your own courses plus every published course. The API has no endpoint listing other instructors’ drafts or archived courses.' : 'Create, publish and manage the courses you teach.'}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={reload}><RefreshCw className="h-4 w-4" /> Refresh</Button>
            <ButtonLink to={`${base}/new`} size="sm"><Plus className="h-4 w-4" /> Create course</ButtonLink>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${filter === f ? 'border-navy bg-navy text-cream' : 'border-navy/20 hover:bg-navy/5'}`}>
            {f === 'ALL' ? 'All' : courseStatusLabel[f]}
            <span className="ml-1.5 text-xs opacity-70">{f === 'ALL' ? all.length : all.filter((c) => c.status === f).length}</span>
          </button>
        ))}
      </div>

      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState kind="books" title={all.length ? 'No courses with that status' : 'No courses yet'} description={all.length ? 'Try another filter.' : 'Create your first course — it starts as a draft until you publish it.'} action={!all.length && <ButtonLink to={`${base}/new`}>Create a course</ButtonLink>} />
      ) : (
        <ul className="space-y-4">
          {list.map((c) => {
            const owned = c.instructorId === user?.id;
            const busy = busyId === c.id;
            return (
              <li key={c.id} className={`card p-5 ${borderFor[c.status]}`}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={c.status} />
                      <LevelBadge level={c.level} />
                      {isAdmin && !owned && <span className="rounded-full bg-navy/5 px-2.5 py-1 text-xs font-semibold">Instructor #{c.instructorId}</span>}
                    </div>
                    <h2 className="mt-2 font-display text-xl font-semibold">{c.status === 'PUBLISHED' ? <Link to={`/courses/${c.id}`} className="hover:text-burgundy">{c.title}</Link> : c.title}</h2>
                    <p className="mt-1 text-sm text-navy-600">{c.category} · {formatPrice(c.price)} · <Clock className="-mt-0.5 inline h-3.5 w-3.5" /> {c.durationHours}h · ID {c.id}</p>
                    <p className="mt-1 text-xs text-navy-600">Created {formatDate(c.createdAt)} · Updated {formatDate(c.updatedAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    {c.status !== 'PUBLISHED' && <Button size="sm" variant="secondary" loading={busy} onClick={() => setStatus(c, 'PUBLISHED')}><Globe className="h-4 w-4" /> {c.status === 'ARCHIVED' ? 'Republish' : 'Publish'}</Button>}
                    {c.status !== 'ARCHIVED' && <Button size="sm" variant="outline" loading={busy} onClick={() => setStatus(c, 'ARCHIVED')}><Archive className="h-4 w-4" /> Archive</Button>}
                    <ButtonLink to={`${base}/${c.id}/edit`} size="sm" variant="ghost"><Pencil className="h-4 w-4" /> Edit</ButtonLink>
                    <Button size="sm" variant="ghost" className="text-burgundy-700" disabled={busy} onClick={() => setToDelete(c)}><Trash2 className="h-4 w-4" /> Delete</Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this course?"
        message={<>“<strong>{toDelete?.title}</strong>” will be permanently deleted. This can't be undone.</>}
        confirmLabel="Delete course"
        destructive
        loading={!!toDelete && busyId === toDelete.id}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
