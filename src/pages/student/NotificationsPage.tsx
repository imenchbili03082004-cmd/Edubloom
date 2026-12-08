import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Check, RefreshCw, XCircle } from 'lucide-react';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../contexts/ToastContext';
import { notificationService } from '../../services/notification.service';
import { getErrorMessage } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState, ListSkeleton, PageHeader } from '../../components/ui/States';

export default function NotificationsPage() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => notificationService.mine(), []);
  const [busy, setBusy] = useState<number | null>(null);
  const list = data ?? [];
  const unread = list.filter((n) => !n.isRead).length;

  const markRead = async (id: number) => {
    if (busy) return;
    setBusy(id);
    try {
      const updated = await notificationService.markRead(id);
      setData((prev) => (prev ?? []).map((n) => (n.id === id ? { ...n, ...updated } : n)));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Student" title="Notifications" description={unread ? `${unread} unread` : 'Updates about your enrollments.'} actions={<Button variant="outline" size="sm" onClick={reload} loading={loading && !!data}><RefreshCw className="h-4 w-4" /> Refresh</Button>} />
      <p className="mb-6 text-xs text-navy-600">Notifications load when you open this page. Use Refresh to check for new ones.</p>

      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState kind="bell" title="No notifications yet" description="You'll see a note here when an enrollment is created or cancelled." />
      ) : (
        <ul className="space-y-3">
          {list.map((n) => {
            const Icon = n.type === 'ENROLLMENT_CANCELLED' ? XCircle : BellRing;
            return (
              <li key={n.id} className={`card flex gap-4 p-4 ${n.isRead ? 'opacity-75' : 'border-burgundy/30 bg-blush-50'}`}>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${n.type === 'ENROLLMENT_CANCELLED' ? 'bg-burgundy-100 text-burgundy-700' : 'bg-leaf-50 text-leaf-700'}`}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className={`text-base ${n.isRead ? 'font-medium' : 'font-bold'}`}>{n.title}</h2>
                    {!n.isRead && <span className="rounded-full bg-burgundy px-2 py-0.5 text-[10px] font-bold uppercase text-cream">New</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-navy-700">{n.message}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-navy-600">
                    {formatDateTime(n.createdAt)}
                    <Link to={`/courses/${n.courseId}`} className="font-semibold text-burgundy hover:underline">View course</Link>
                  </p>
                </div>
                {!n.isRead && (
                  <Button variant="ghost" size="sm" className="self-start" loading={busy === n.id} onClick={() => markRead(n.id)}>
                    <Check className="h-4 w-4" /> Mark read
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
