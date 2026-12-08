import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Circle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PasswordInput, TextInput } from '../../components/ui/Inputs';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage } from '../../utils/errors';
import { passwordRules, validateEmail, validateFullName, validatePassword } from '../../utils/validation';
import { AuthShell } from './LoginPage';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const next = { fullName: validateFullName(fullName), email: validateEmail(email), password: validatePassword(password) };
    setErrors(next);
    setFormError('');
    if (next.fullName || next.email || next.password) return;
    setLoading(true);
    try {
      const user = await register(fullName, email, password);
      toast.success(`Welcome to EduBloom, ${user.fullName.split(' ')[0]}! Your student account is ready.`);
      navigate('/student', { replace: true });
    } catch (err) {
      setFormError(getErrorMessage(err, { 409: 'An account with this email already exists. Try signing in instead.' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Join as a student and start exploring courses." caption="Every expert started as a beginner." footer={<>Already have an account? <Link to="/login" className="font-semibold text-burgundy hover:underline">Sign in</Link></>}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && <p role="alert" className="rounded-xl border border-burgundy/30 bg-burgundy-50 px-4 py-3 text-sm font-medium text-burgundy-700">{formError}</p>}
        <TextInput label="Full name" autoComplete="name" maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} />
        <TextInput label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@example.com" />
        <div>
          <PasswordInput label="Password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          <ul className="mt-2 space-y-1 text-xs" aria-label="Password requirements">
            {passwordRules.map((r) => {
              const ok = r.test(password);
              return (
                <li key={r.id} className={`flex items-center gap-1.5 ${ok ? 'text-leaf-700' : 'text-navy-600'}`}>
                  {ok ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-3 w-3" />} {r.label}
                </li>
              );
            })}
          </ul>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading}>Create account</Button>
        <p className="text-xs text-navy-600">New accounts are student accounts. Instructor and administrator accounts are set up separately.</p>
      </form>
    </AuthShell>
  );
}
