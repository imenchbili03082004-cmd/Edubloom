import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useAsync } from '../../hooks/useAsync';
import { useCourseLookup } from '../../hooks/useCourseLookup';
import { useToast } from '../../contexts/ToastContext';
import { enrollmentService } from '../../services/enrollment.service';
import { getErrorMessage } from '../../utils/errors';
import { enrollmentStatusHint, formatDate, toTime } from '../../utils/format';
import type { Enrollment, EnrollmentStatus } from '../../types';
import { StatusBadge } from '../../components/ui/Badges';
import { Button, ButtonLink } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, ListSkeleton, PageHeader } from '../../components/ui/States';

const filters: { key: 'ALL' | EnrollmentStatus; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export default function MyEnrollmentsPage() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => enrollmentService.mine(), []);
  const [filter, setFilter] = useState<'ALL' | EnrollmentStatus>('ALL');
  const [target, setTarget] = useState<Enrollment | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const all = [...(data ?? [])].sort((a, b) => toTime(b.enrolledAt) - toTime(a.enrolledAt));
  const list = filter === 'ALL' ? all : all.filter((e) => e.status === filter);
  const lookup = useCourseLookup(all.map((e) => e.courseId));

  const cancel = async () => {
    if (!target || cancelling) return;
    setCancelling(true);
    try {
      const updated = await enrollmentService.cancel(target.id);
      setData((prev) => (prev ?? []).map((e) => (e.id === updated.id ? updated : e)));
      toast.success('Your enrollment was cancelled.');
      setTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, { 409: 'This enrollment was already cancelled.' }));
      reload();
      setTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Student" title="My enrollments" description="Every course you've requested a place in, with its current status." actions={<Button variant="outline" size="sm" onClick={reload}><RefreshCw className="h-4 w-4" /> Refresh</Button>} />

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {filters.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${filter === f.key ? 'border-navy bg-navy text-cream' : 'border-navy/20 hover:bg-navy/5'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState kind="books" title={all.length ? 'Nothing with that status' : 'No enrollments yet'} description={all.length ? 'Try another filter.' : 'Find a course you like and enroll to see it here.'} action={!all.length && <ButtonLink to="/courses">Explore courses</ButtonLink>} />
      ) : (
        <ul className="space-y-4">
          {list.map((e) => {
            const c = lookup(e.courseId);
            return (
              <li key={e.id} className={`card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${e.status === 'CANCELLED' ? 'opacity-80' : ''}`} style={{ borderLeft: `6px solid ${e.status === 'CONFIRMED' ? '#329F5B' : e.status === 'CANCELLED' ? '#AC355E' : '#E5C2C0'}` }}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={e.status} />
                    <span className="text-xs text-navy-600">Course ID {e.courseId} · Enrollment #{e.id}</span>
                  </div>
                  <h2 className="mt-2 truncate font-display text-xl font-semibold">{c ? c.title : `Course #${e.courseId}`}</h2>
                  {c && <p className="text-sm text-navy-600">{c.category}</p>}
                  {c === null && <p className="text-sm text-navy-600">Course details are not publicly available.</p>}
                  <p className="mt-1 text-sm text-navy-700">{enrollmentStatusHint[e.status]}</p>
                  <p className="mt-1 text-xs text-navy-600">Enrolled {formatDate(e.enrolledAt)} · Updated {formatDate(e.updatedAt)}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Link to={`/courses/${e.courseId}`} className="inline-flex min-h-[36px] items-center rounded-full border-2 border-navy px-4 text-sm font-semibold hover:bg-navy hover:text-cream">View course</Link>
                  {e.status !== 'CANCELLED' && <Button variant="ghost" size="sm" className="text-burgundy-700" onClick={() => setTarget(e)}>Cancel</Button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!target}
        title="Cancel this enrollment?"
        message={<>Your enrollment in <strong>{target ? lookup(target.courseId)?.title ?? `course #${target.courseId}` : ''}</strong> will be marked as cancelled. You may not be able to enroll again in the same course.</>}
        confirmLabel="Cancel enrollment"
        destructive
        loading={cancelling}
        onConfirm={cancel}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
