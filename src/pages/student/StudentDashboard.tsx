import { Link } from 'react-router-dom';
import { ArrowRight, Bell, Compass, UserCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { useCourseLookup } from '../../hooks/useCourseLookup';
import { enrollmentService } from '../../services/enrollment.service';
import { notificationService } from '../../services/notification.service';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, formatDateTime, toTime } from '../../utils/format';
import { Blob, Reader, Sparkle } from '../../components/illustrations';
import { StatusBadge } from '../../components/ui/Badges';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState, ErrorState, ListSkeleton, SegmentedBar } from '../../components/ui/States';

export default function StudentDashboard() {
  const { user } = useAuth();
  const enrollments = useAsync(() => enrollmentService.mine(), []);
  const notifications = useAsync(() => notificationService.mine(), []);
  const list = [...(enrollments.data ?? [])].sort((a, b) => toTime(b.enrolledAt) - toTime(a.enrolledAt));
  const lookup = useCourseLookup(list.slice(0, 3).map((e) => e.courseId));
  const count = (s: string) => list.filter((e) => e.status === s).length;
  const unread = (notifications.data ?? []).filter((n) => !n.isRead).length;
  const firstName = user?.fullName.split(' ')[0];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-blush-100 p-6 sm:p-8">
        <Blob variant={2} className="absolute -right-10 -top-12 h-56 w-56 text-blush" />
        <Sparkle className="absolute right-1/3 top-6 hidden h-5 w-5 text-burgundy sm:block" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Student dashboard</p>
            <h1 className="page-title mt-1">Hello, <em className="text-burgundy">{firstName}</em>!</h1>
            <p className="mt-2 max-w-md text-navy-700">Welcome back. Here is where your enrollments stand and what's new.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <ButtonLink to="/courses" size="sm"><Compass className="h-4 w-4" /> Browse catalog</ButtonLink>
              <ButtonLink to="/student/profile" variant="outline" size="sm"><UserCircle className="h-4 w-4" /> My profile</ButtonLink>
            </div>
          </div>
          <Reader className="relative hidden h-40 w-40 shrink-0 sm:block" />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6" aria-labelledby="enr-title">
          <div className="flex items-center justify-between">
            <h2 id="enr-title" className="font-display text-xl font-semibold">Your enrollments</h2>
            <Link to="/student/enrollments" className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy hover:underline">See all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-4">
            {enrollments.loading ? (
              <ListSkeleton rows={2} />
            ) : enrollments.error ? (
              <ErrorState message={getErrorMessage(enrollments.error)} onRetry={enrollments.reload} />
            ) : list.length === 0 ? (
              <EmptyState kind="books" title="No enrollments yet" description="When you enroll in a course it will show up here." action={<ButtonLink to="/courses">Explore courses</ButtonLink>} />
            ) : (
              <>
                <SegmentedBar segments={[
                  { label: 'Pending', value: count('PENDING'), className: 'bg-blush-300' },
                  { label: 'Confirmed', value: count('CONFIRMED'), className: 'bg-leaf' },
                  { label: 'Cancelled', value: count('CANCELLED'), className: 'bg-burgundy' },
                ]} />
                <h3 className="mb-2 mt-6 text-sm font-semibold uppercase tracking-wider text-navy-600">Recently enrolled</h3>
                <ul className="divide-y divide-navy/10">
                  {list.slice(0, 3).map((e) => {
                    const c = lookup(e.courseId);
                    return (
                      <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                        <div className="min-w-0">
                          <Link to={`/courses/${e.courseId}`} className="block truncate font-semibold hover:text-burgundy">{c ? c.title : `Course #${e.courseId}`}</Link>
                          <p className="text-xs text-navy-600">Enrolled {formatDate(e.enrolledAt)}</p>
                        </div>
                        <StatusBadge status={e.status} />
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </section>

        <section className="card p-6" aria-labelledby="notif-title">
          <div className="flex items-center justify-between">
            <h2 id="notif-title" className="flex items-center gap-2 font-display text-xl font-semibold">
              <Bell className="h-5 w-5 text-burgundy" /> Notifications
              {unread > 0 && <span className="rounded-full bg-burgundy px-2 py-0.5 text-xs text-cream">{unread} new</span>}
            </h2>
            <Link to="/student/notifications" className="text-sm font-semibold text-burgundy hover:underline">Open</Link>
          </div>
          <div className="mt-4">
            {notifications.loading ? (
              <ListSkeleton rows={2} />
            ) : notifications.error ? (
              <ErrorState message={getErrorMessage(notifications.error)} onRetry={notifications.reload} />
            ) : (notifications.data ?? []).length === 0 ? (
              <p className="text-sm text-navy-600">You're all caught up — nothing new yet.</p>
            ) : (
              <ul className="space-y-3">
                {(notifications.data ?? []).slice(0, 3).map((n) => (
                  <li key={n.id} className="flex gap-3 text-sm">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.isRead ? 'bg-navy/20' : 'bg-burgundy'}`} aria-label={n.isRead ? 'Read' : 'Unread'} />
                    <div className="min-w-0">
                      <p className={n.isRead ? '' : 'font-semibold'}>{n.title}</p>
                      <p className="truncate text-navy-600">{n.message}</p>
                      <p className="text-xs text-navy-500">{formatDateTime(n.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
