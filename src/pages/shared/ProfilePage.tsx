import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Mail, Pencil, ShieldCheck, CalendarDays } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { userService } from '../../services/user.service';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, initials } from '../../utils/format';
import { validateEmail, validateFullName } from '../../utils/validation';
import { RoleBadge } from '../../components/ui/Badges';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/Inputs';
import { PageHeader } from '../../components/ui/States';
import { Blob } from '../../components/illustrations';


export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<{ fullName?: string; email?: string }>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  
  useEffect(() => {
    userService.me().then(updateUser).catch(() => undefined);
    
  }, []);

  if (!user) return null;

  const start = () => {
    setFullName(user.fullName);
    setEmail(user.email);
    setErrors({});
    setFormError('');
    setEditing(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const next = { fullName: validateFullName(fullName), email: validateEmail(email) };
    setErrors(next);
    setFormError('');
    if (next.fullName || next.email) return;
    setSaving(true);
    try {
      const updated = await userService.updateMe({ fullName: fullName.trim(), email: email.trim() });
      updateUser(updated);
      toast.success('Profile updated.');
      setEditing(false);
    } catch (err) {
      setFormError(getErrorMessage(err, { 409: 'That email is already used by another account.' }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="My profile" description="Your personal details." />
      <div className="card relative max-w-2xl overflow-hidden p-6 sm:p-8">
        <Blob variant={0} className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 text-blush/60" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-burgundy font-display text-2xl text-cream">{initials(user.fullName)}</span>
          <div className="min-w-0">
            <p className="truncate font-display text-2xl font-semibold">{user.fullName}</p>
            <RoleBadge role={user.role} />
          </div>
        </div>

        {editing ? (
          <form onSubmit={save} noValidate className="relative mt-8 space-y-4">
            {formError && <p role="alert" className="rounded-xl border border-burgundy/30 bg-burgundy-50 px-4 py-3 text-sm font-medium text-burgundy-700">{formError}</p>}
            <TextInput label="Full name" maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} />
            <TextInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            <div className="flex gap-2">
              <Button type="submit" loading={saving}>Save changes</Button>
              <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
            </div>
          </form>
        ) : (
          <>
            <dl className="relative mt-8 space-y-4 text-sm">
              <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-burgundy" /><div><dt className="text-xs text-navy-600">Email</dt><dd className="font-semibold">{user.email}</dd></div></div>
              <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-burgundy" /><div><dt className="text-xs text-navy-600">Account role</dt><dd className="font-semibold">{user.role.charAt(0) + user.role.slice(1).toLowerCase()}</dd></div></div>
              <div className="flex items-center gap-3"><CalendarDays className="h-5 w-5 text-burgundy" /><div><dt className="text-xs text-navy-600">Member since</dt><dd className="font-semibold">{formatDate(user.createdAt)}</dd></div></div>
            </dl>
            <Button className="relative mt-8" variant="secondary" onClick={start}><Pencil className="h-4 w-4" /> Edit profile</Button>
          </>
        )}
      </div>
    </>
  );
}
