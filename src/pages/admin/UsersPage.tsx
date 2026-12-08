import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { userService } from '../../services/user.service';
import { getErrorMessage } from '../../utils/errors';
import { formatDate } from '../../utils/format';
import type { User } from '../../types';
import { RoleBadge } from '../../components/ui/Badges';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/Navigation';
import { EmptyState, ErrorState, ListSkeleton, PageHeader } from '../../components/ui/States';

export default function UsersPage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => userService.list(), []);
  const [filter, setFilter] = useState('');
  const [target, setTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const f = filter.trim().toLowerCase();
  const rows = (data ?? []).filter((u) => !f || u.fullName.toLowerCase().includes(f) || u.email.toLowerCase().includes(f) || u.role.toLowerCase().includes(f));

  const remove = async () => {
    if (!target || deleting) return;
    setDeleting(true);
    try {
      await userService.remove(target.id);
      setData((prev) => (prev ?? []).filter((u) => u.id !== target.id));
      toast.success(`${target.fullName} was deleted.`);
      setTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Administration" title="Users" description="All accounts registered on EduBloom." actions={<Button variant="outline" size="sm" onClick={reload}><RefreshCw className="h-4 w-4" /> Refresh</Button>} />
      <div className="mb-4 max-w-sm">
        <label htmlFor="user-filter" className="sr-only">Filter loaded users</label>
        <input id="user-filter" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter loaded users by name, email or role" className="w-full rounded-xl border border-navy/20 bg-cream-50 px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/30" />
      </div>
      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : rows.length === 0 ? (
        <EmptyState kind={f ? 'search' : 'plant'} title={f ? 'No users match your filter' : 'No users found'} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(u) => u.id}
          columns={[
            { header: 'ID', cell: (u) => u.id, className: 'w-16' },
            { header: 'Name', cell: (u) => <Link to={`/admin/users/${u.id}`} className="font-semibold hover:text-burgundy">{u.fullName}</Link> },
            { header: 'Email', cell: (u) => <span className="break-all">{u.email}</span> },
            { header: 'Role', cell: (u) => <RoleBadge role={u.role} /> },
            { header: 'Created', cell: (u) => formatDate(u.createdAt) },
            {
              header: 'Actions',
              cell: (u) => (
                <span className="flex gap-1">
                  <Link to={`/admin/users/${u.id}`} className="rounded-full px-3 py-1.5 text-sm font-semibold hover:bg-navy/5">Details</Link>
                  <Button size="sm" variant="ghost" className="text-burgundy-700" disabled={u.id === me?.id} title={u.id === me?.id ? 'You cannot delete your own account here' : undefined} onClick={() => setTarget(u)}><Trash2 className="h-4 w-4" /> Delete</Button>
                </span>
              ),
            },
          ]}
        />
      )}
      <ConfirmDialog open={!!target} title="Delete this user?" message={<><strong>{target?.fullName}</strong> ({target?.email}) will be permanently removed. This can't be undone.</>} confirmLabel="Delete user" destructive loading={deleting} onConfirm={remove} onCancel={() => setTarget(null)} />
    </>
  );
}
