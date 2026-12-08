import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Hash, Mail, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { userService } from '../../services/user.service';
import { getErrorMessage, getStatus } from '../../utils/errors';
import { formatDateTime, initials } from '../../utils/format';
import { RoleBadge } from '../../components/ui/Badges';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/Modal';
import { ErrorState, Skeleton } from '../../components/ui/States';

export default function UserDetailPage() {
  const { id } = useParams();
  const userId = Number(id);
  const { user: me } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => userService.get(userId), [userId]);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await userService.remove(userId);
      toast.success('User deleted.');
      navigate('/admin/users');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Link to="/admin/users" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-burgundy hover:underline"><ArrowLeft className="h-4 w-4" /> All users</Link>
      {loading ? (
        <Skeleton className="h-56 w-full max-w-2xl rounded-2xl" />
      ) : error ? (
        <ErrorState message={getStatus(error) === 404 ? 'That user does not exist.' : getErrorMessage(error)} onRetry={reload} />
      ) : (
        data && (
          <div className="card max-w-2xl p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-burgundy font-display text-2xl text-cream">{initials(data.fullName)}</span>
              <div className="min-w-0">
                <h1 className="truncate font-display text-2xl font-semibold">{data.fullName}</h1>
                <RoleBadge role={data.role} />
              </div>
            </div>
            <dl className="mt-8 space-y-4 text-sm">
              <div className="flex items-center gap-3"><Hash className="h-5 w-5 text-burgundy" /><div><dt className="text-xs text-navy-600">User ID</dt><dd className="font-semibold">{data.id}</dd></div></div>
              <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-burgundy" /><div><dt className="text-xs text-navy-600">Email</dt><dd className="break-all font-semibold">{data.email}</dd></div></div>
              <div className="flex items-center gap-3"><CalendarDays className="h-5 w-5 text-burgundy" /><div><dt className="text-xs text-navy-600">Account created</dt><dd className="font-semibold">{formatDateTime(data.createdAt)}</dd></div></div>
            </dl>
            <Button className="mt-8" variant="danger" disabled={data.id === me?.id} onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /> Delete user</Button>
            {data.id === me?.id && <p className="mt-2 text-xs text-navy-600">You can't delete your own account from here.</p>}
          </div>
        )
      )}
      <ConfirmDialog open={confirm} title="Delete this user?" message={<><strong>{data?.fullName}</strong> will be permanently removed. This can't be undone.</>} confirmLabel="Delete user" destructive loading={deleting} onConfirm={remove} onCancel={() => setConfirm(false)} />
    </>
  );
}
