import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/ui/Logo';
import { Button } from '../../components/ui/Button';
import { PasswordInput, TextInput } from '../../components/ui/Inputs';
import { Blob, Reader, Sparkle, Squiggle } from '../../components/illustrations';
import { DEMO_MODE } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage } from '../../utils/errors';
import { homePathFor } from '../../utils/format';
import { validateEmail } from '../../utils/validation';

export function AuthShell({ title, subtitle, children, footer, caption }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode; caption: string }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="page-title">{title}</h1>
          <p className="mt-2 text-navy-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-sm text-navy-700">{footer}</p>
        </div>
      </div>
      <aside className="relative hidden items-center justify-center overflow-hidden bg-blush lg:flex" aria-hidden>
        <Blob variant={1} className="absolute -left-16 top-10 h-80 w-80 text-cream/60" />
        <Blob variant={2} className="absolute -bottom-20 right-0 h-96 w-96 text-burgundy/15" />
        <Sparkle className="absolute right-20 top-24 h-8 w-8 animate-float text-burgundy" />
        <div className="relative text-center">
          <Reader className="mx-auto h-72 w-72 animate-float-slow" />
          <p className="mt-4 font-display text-2xl font-semibold italic text-navy">{caption}</p>
          <Squiggle className="mx-auto mt-2 h-4 w-28 text-burgundy" />
        </div>
      </aside>
    </div>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const next = { email: validateEmail(email), password: password ? undefined : 'Password is required.' };
    setErrors(next);
    setFormError('');
    if (next.email || next.password) return;
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`);
      navigate(from && from !== '/login' ? from : homePathFor(user.role), { replace: true });
    } catch (err) {
      setFormError(getErrorMessage(err, { 401: 'Invalid email or password.', 403: 'Invalid email or password.' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue your learning journey." caption="Pick up where you left off." footer={<>New to EduBloom? <Link to="/register" className="font-semibold text-burgundy hover:underline">Create an account</Link></>}>
      {DEMO_MODE && (
        <div className="mb-4 rounded-xl border border-navy/20 bg-cream-50 p-3 text-xs">
          <strong>Demo accounts</strong> (password <code>password123</code>): student@demo.test · instructor@demo.test · admin@demo.test
        </div>
      )}
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && <p role="alert" className="rounded-xl border border-burgundy/30 bg-burgundy-50 px-4 py-3 text-sm font-medium text-burgundy-700">{formError}</p>}
        <TextInput label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@example.com" />
        <PasswordInput label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <Button type="submit" size="lg" className="w-full" loading={loading}>Sign in</Button>
      </form>
    </AuthShell>
  );
}
