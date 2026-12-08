import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, CheckCircle2, Clock, LockKeyhole, Tag } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { courseService } from '../../services/course.service';
import { enrollmentService } from '../../services/enrollment.service';
import { getErrorMessage, getStatus } from '../../utils/errors';
import { formatPrice, levelLabel } from '../../utils/format';
import type { Enrollment } from '../../types';
import { CourseArt, Sparkle } from '../../components/illustrations';
import { LevelBadge, StatusBadge } from '../../components/ui/Badges';
import { Button, ButtonLink } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/Modal';
import { ErrorState, Skeleton } from '../../components/ui/States';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const courseId = Number(id);
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const course = useAsync(() => courseService.get(courseId), [courseId]);
  const isStudent = user?.role === 'STUDENT';

  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [justEnrolled, setJustEnrolled] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setEnrollment(null);
    setJustEnrolled(false);
    if (!isStudent) return;
    let alive = true;
    enrollmentService
      .mine()
      .then((list) => alive && setEnrollment(list.find((e) => e.courseId === courseId) ?? null))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [isStudent, courseId]);

  const enroll = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const e = await enrollmentService.create(courseId);
      setEnrollment(e);
      setJustEnrolled(true);
      toast.success('Enrollment request sent. It is now pending confirmation.');
    } catch (err) {
      if (getStatus(err) === 409) {
        toast.info('You already have an enrollment for this course.');
        enrollmentService.mine().then((list) => setEnrollment(list.find((e) => e.courseId === courseId) ?? null)).catch(() => undefined);
      } else {
        toast.error(getErrorMessage(err, { 403: 'Only student accounts can enroll in courses.' }));
      }
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  if (!Number.isInteger(courseId) || courseId <= 0) return <NotFound />;
  if (course.loading)
    return (
      <div className="container-page space-y-4 py-12" role="status" aria-label="Loading course">
        <Skeleton className="h-48 w-full rounded-3xl" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  if (course.error) {
    if (getStatus(course.error) === 404) return <NotFound />;
    return (
      <div className="container-page py-12">
        <ErrorState message={getErrorMessage(course.error)} onRetry={course.reload} />
      </div>
    );
  }
  const c = course.data!;

  return (
    <div className="container-page py-8">
      <Link to="/courses" className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy hover:underline">
        <ArrowLeft className="h-4 w-4" /> All courses
      </Link>

      <div className="mt-4 overflow-hidden" style={{ borderRadius: '36px 8px 36px 8px' }}>
        <CourseArt course={c} className="h-40 sm:h-56" />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <article>
          <p className="eyebrow flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" /> {c.category}</p>
          <h1 className="page-title mt-2">{c.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <LevelBadge level={c.level} />
            <span className="inline-flex items-center gap-1 rounded-full bg-navy/5 px-2.5 py-1 text-xs font-semibold"><Clock className="h-3.5 w-3.5" /> {c.durationHours} hours</span>
          </div>
          <h2 className="mt-8 font-display text-xl font-semibold">About this course</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-navy-700">{c.description}</p>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border-2 border-navy bg-cream-50 p-6 shadow-pop">
            <p className="font-display text-3xl font-semibold text-burgundy">{formatPrice(c.price)}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="flex items-center gap-2 text-navy-600"><Clock className="h-4 w-4" />Duration</dt><dd className="font-semibold">{c.durationHours} hours</dd></div>
              <div className="flex justify-between"><dt className="flex items-center gap-2 text-navy-600"><BarChart3 className="h-4 w-4" />Level</dt><dd className="font-semibold">{levelLabel[c.level]}</dd></div>
            </dl>

            <div className="mt-6">
              {!user ? (
                <div className="rounded-2xl bg-blush-100 p-4 text-sm">
                  <p className="flex items-center gap-2 font-semibold"><LockKeyhole className="h-4 w-4" /> Sign in to enroll</p>
                  <p className="mt-1 text-navy-700">Create a free student account or sign in to request your place.</p>
                  <div className="mt-3 flex gap-2">
                    <ButtonLink to="/login" state={{ from: location.pathname }} size="sm">Sign in</ButtonLink>
                    <ButtonLink to="/register" variant="outline" size="sm">Register</ButtonLink>
                  </div>
                </div>
              ) : !isStudent ? (
                <p className="rounded-2xl bg-navy/5 p-4 text-sm text-navy-700">Enrollment is available to student accounts only.</p>
              ) : enrollment ? (
                <div className="space-y-3 rounded-2xl bg-leaf-50 p-4 text-sm">
                  {justEnrolled && (
                    <p className="flex items-center gap-2 font-semibold text-leaf-700"><CheckCircle2 className="h-5 w-5" /> Request received!</p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Your enrollment</span>
                    <StatusBadge status={enrollment.status} />
                  </div>
                  <p className="text-navy-700">
                    {enrollment.status === 'PENDING' && 'Waiting for confirmation by an administrator.'}
                    {enrollment.status === 'CONFIRMED' && 'Your enrollment has been confirmed.'}
                    {enrollment.status === 'CANCELLED' && 'This enrollment was cancelled.'}
                  </p>
                  <ButtonLink to="/student/enrollments" variant="outline" size="sm" className="w-full">View my enrollments</ButtonLink>
                </div>
              ) : (
                <Button className="w-full" size="lg" onClick={() => setConfirmOpen(true)} loading={submitting}>Enroll in this course</Button>
              )}
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs text-navy-600"><Sparkle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-burgundy" /> New enrollments start as pending until confirmed.</p>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Enroll in this course?"
        message={<>You are about to request enrollment in <strong>{c.title}</strong>. Your enrollment will be pending until it is confirmed.</>}
        confirmLabel="Yes, enroll me"
        cancelLabel="Not now"
        loading={submitting}
        onConfirm={enroll}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

function NotFound() {
  return (
    <div className="container-page py-16 text-center">
      <h1 className="page-title">Course not found</h1>
      <p className="mt-2 text-navy-600">This course doesn't exist or isn't published.</p>
      <ButtonLink to="/courses" className="mt-6">Back to catalog</ButtonLink>
    </div>
  );
}
