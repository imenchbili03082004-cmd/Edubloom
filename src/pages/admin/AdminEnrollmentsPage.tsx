import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCheck, RefreshCw } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { courseService } from '../../services/course.service';
import { enrollmentService } from '../../services/enrollment.service';
import { getErrorMessage, getStatus } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';
import type { Course, Enrollment, EnrollmentStatus } from '../../types';
import { StatusBadge } from '../../components/ui/Badges';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/Inputs';
import { DataTable } from '../../components/ui/Navigation';
import { EmptyState, ErrorState, ListSkeleton, PageHeader } from '../../components/ui/States';

export default function AdminEnrollmentsPage() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const courseId = Number(params.get('courseId')) || 0;
  const [input, setInput] = useState(courseId ? String(courseId) : '');
  const [inputError, setInputError] = useState('');
  const [filter, setFilter] = useState<'ALL' | EnrollmentStatus>('ALL');
  const [confirming, setConfirming] = useState<number | null>(null);

  
  const known = useAsync(async () => {
    const mine = await courseService.mine().catch(() => [] as Course[]);
    const pub = await courseService.list().catch(() => [] as Course[]);
    const ids = new Set(mine.map((c) => c.id));
    return [...mine, ...pub.filter((c) => !ids.has(c.id))];
  }, []);

  const enrollments = useAsync(() => (courseId ? enrollmentService.forCourse(courseId) : Promise.resolve([] as Enrollment[])), [courseId]);
  useEffect(() => setInput(courseId ? String(courseId) : ''), [courseId]);

  const load = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(input.trim());
    if (!Number.isInteger(n) || n <= 0) return setInputError('Enter a positive whole-number course ID.');
    setInputError('');
    setParams({ courseId: String(n) });
  };

  const confirm = async (en: Enrollment) => {
    if (confirming) return;
    setConfirming(en.id);
    try {
      const updated = await enrollmentService.confirm(en.id);
      enrollments.setData((prev) => (prev ?? []).map((x) => (x.id === updated.id ? updated : x)));
      toast.success(`Enrollment #${en.id} confirmed.`);
    } catch (err) {
      toast.error(getErrorMessage(err, { 409: 'A cancelled enrollment cannot be confirmed.' }));
      enrollments.reload();
    } finally {
      setConfirming(null);
    }
  };

  const all = enrollments.data ?? [];
  const rows = filter === 'ALL' ? all : all.filter((e) => e.status === filter);
  const courseTitle = known.data?.find((c) => c.id === courseId)?.title;

  return (
    <>
      <PageHeader eyebrow="Administration" title="Enrollments" description="Pick a course to inspect its enrollments and confirm pending ones." />

      <form onSubmit={load} noValidate className="card mb-6 grid max-w-3xl gap-4 p-5 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <div>
          <label htmlFor="course-pick" className="mb-1.5 block text-sm font-semibold">Choose a known course</label>
          <select id="course-pick" value={known.data?.some((c) => c.id === courseId) ? courseId : ''} onChange={(e) => e.target.value && setParams({ courseId: e.target.value })} className="w-full rounded-xl border border-navy/20 bg-cream-50 px-4 py-2.5 focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/30">
            <option value="">{known.loading ? 'Loading courses…' : 'Select a course'}</option>
            {(known.data ?? []).map((c) => <option key={c.id} value={c.id}>#{c.id} · {c.title}</option>)}
          </select>
        </div>
        <span className="hidden pb-3 text-sm text-navy-600 sm:block">or</span>
        <div className="flex items-end gap-2">
          <div className="flex-1"><TextInput label="Course ID" inputMode="numeric" value={input} onChange={(e) => setInput(e.target.value)} error={inputError} /></div>
          <Button type="submit" className="mb-0.5">Load</Button>
        </div>
      </form>

      {!courseId ? (
        <EmptyState kind="search" title="No course selected" description="Choose a course above to see who has enrolled." />
      ) : enrollments.loading && !enrollments.data ? (
        <ListSkeleton />
      ) : enrollments.error ? (
        <ErrorState message={getStatus(enrollments.error) === 404 ? 'No enrollments found for that course.' : getErrorMessage(enrollments.error)} onRetry={enrollments.reload} />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-navy-700">Course <strong>#{courseId}</strong>{courseTitle ? <> · {courseTitle}</> : null}</p>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
              {(['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED'] as const).map((s) => (
                <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${filter === s ? 'border-navy bg-navy text-cream' : 'border-navy/20 hover:bg-navy/5'}`}>
                  {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()} {s === 'ALL' ? all.length : all.filter((e) => e.status === s).length}
                </button>
              ))}
              <Button size="sm" variant="ghost" onClick={enrollments.reload}><RefreshCw className="h-4 w-4" /> Refresh</Button>
            </div>
          </div>
          {rows.length === 0 ? (
            <EmptyState kind="books" title={all.length ? 'Nothing with that status' : 'No enrollments yet'} description={all.length ? 'Try another filter.' : 'No student has enrolled in this course.'} />
          ) : (
            <DataTable
              rows={rows}
              rowKey={(e) => e.id}
              columns={[
                { header: 'Enrollment', cell: (e) => `#${e.id}` },
                { header: 'Student ID', cell: (e) => e.studentId },
                { header: 'Course ID', cell: (e) => e.courseId },
                { header: 'Status', cell: (e) => <StatusBadge status={e.status} /> },
                { header: 'Enrolled', cell: (e) => formatDateTime(e.enrolledAt) },
                { header: 'Updated', cell: (e) => formatDateTime(e.updatedAt) },
                {
                  header: 'Action',
                  cell: (e) =>
                    e.status === 'PENDING' ? (
                      <Button size="sm" loading={confirming === e.id} onClick={() => confirm(e)}><CheckCheck className="h-4 w-4" /> Confirm</Button>
                    ) : (
                      <span className="text-xs text-navy-600">{e.status === 'CONFIRMED' ? 'Already confirmed' : 'Cancelled — cannot confirm'}</span>
                    ),
                },
              ]}
            />
          )}
        </>
      )}
    </>
  );
}
