import { forwardRef, useId, useState } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
}

const base =
  'w-full rounded-xl border bg-cream-50 px-4 py-2.5 text-navy placeholder:text-navy-400 transition focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/30 disabled:opacity-60';

function Wrap({ id, label, error, hint, children, right }: FieldProps & { id: string; children: ReactNode; right?: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {right}
      </div>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-navy-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1 text-xs font-medium text-burgundy-700">
          {error}
        </p>
      )}
    </div>
  );
}

const describe = (id: string, error?: string, hint?: string) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined);
const borderFor = (error?: string) => (error ? 'border-burgundy' : 'border-navy/20');

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & FieldProps>(function TextInput(
  { label, error, hint, className = '', ...rest },
  ref,
) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <input ref={ref} id={id} aria-invalid={!!error} aria-describedby={describe(id, error, hint)} className={`${base} ${borderFor(error)} ${className}`} {...rest} />
    </Wrap>
  );
});

export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & FieldProps>(function PasswordInput(
  { label, error, hint, className = '', ...rest },
  ref,
) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input ref={ref} id={id} type={show ? 'text' : 'password'} aria-invalid={!!error} aria-describedby={describe(id, error, hint)} className={`${base} ${borderFor(error)} pr-12 ${className}`} {...rest} />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-navy-600 hover:bg-navy/5"
        >
          {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
    </Wrap>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps & { counter?: string }>(function Textarea(
  { label, error, hint, counter, className = '', ...rest },
  ref,
) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} right={counter ? <span className="text-xs text-navy-600">{counter}</span> : undefined}>
      <textarea ref={ref} id={id} aria-invalid={!!error} aria-describedby={describe(id, error, hint)} className={`${base} ${borderFor(error)} min-h-[140px] ${className}`} {...rest} />
    </Wrap>
  );
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & FieldProps>(function Select(
  { label, error, hint, className = '', children, ...rest },
  ref,
) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <select ref={ref} id={id} aria-invalid={!!error} aria-describedby={describe(id, error, hint)} className={`${base} ${borderFor(error)} ${className}`} {...rest}>
        {children}
      </select>
    </Wrap>
  );
});
