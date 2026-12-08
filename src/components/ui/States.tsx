import type { ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { EmptyIllustration } from '../illustrations';
import type { EmptyKind } from '../illustrations';
import { Button } from './Button';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-navy/10 ${className}`} aria-hidden />;
}

export function CourseCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-navy/10 bg-cream-50" role="status" aria-label="Loading course">
      <Skeleton className="h-36 rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-4 h-10 w-full rounded-full" />
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full rounded-2xl" />
      ))}
    </div>
  );
}

export function EmptyState({ kind = 'plant', title, description, action }: { kind?: EmptyKind; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-navy/25 bg-cream-50/60 px-6 py-10 text-center">
      <EmptyIllustration kind={kind} />
      <h3 className="mt-3 font-display text-xl font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-navy-600">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-3xl border border-burgundy/30 bg-burgundy-50 px-6 py-8 text-center">
      <h3 className="font-display text-lg font-semibold text-burgundy-700">Something didn't load</h3>
      <p className="mt-1 max-w-md text-sm text-navy-700">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> Try again
        </Button>
      )}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: ReactNode; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-navy-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SegmentedBar({ segments }: { segments: { label: string; value: number; className: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  if (!total) return null;
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-navy/10" role="img" aria-label={segments.map((s) => `${s.value} ${s.label}`).join(', ')}>
        {segments.map((s) =>
          s.value ? <div key={s.label} style={{ width: `${(s.value / total) * 100}%`, transformOrigin: 'left' }} className={`animate-grow ${s.className}`} /> : null,
        )}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-navy-600">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${s.className}`} />
            {s.label}: <strong className="text-navy">{s.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
