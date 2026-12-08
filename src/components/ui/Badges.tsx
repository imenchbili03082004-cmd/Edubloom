import type { ReactNode } from 'react';
import { Archive, CheckCircle2, Clock, Globe, Pencil, XCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CourseLevel, CourseStatus, EnrollmentStatus, UserRole } from '../../types';
import { courseStatusLabel, levelLabel, roleLabel } from '../../utils/format';

type AnyStatus = EnrollmentStatus | CourseStatus;

const map: Record<AnyStatus, { label: string; cls: string; Icon: LucideIcon }> = {
  PENDING: { label: 'Pending', cls: 'border-blush-300 bg-blush-100 text-navy', Icon: Clock },
  CONFIRMED: { label: 'Confirmed', cls: 'border-leaf/40 bg-leaf-50 text-leaf-700', Icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelled', cls: 'border-burgundy-200 bg-burgundy-50 text-burgundy-700', Icon: XCircle },
  DRAFT: { label: courseStatusLabel.DRAFT, cls: 'border-dashed border-navy/40 bg-cream-300 text-navy', Icon: Pencil },
  PUBLISHED: { label: courseStatusLabel.PUBLISHED, cls: 'border-leaf/40 bg-leaf-50 text-leaf-700', Icon: Globe },
  ARCHIVED: { label: courseStatusLabel.ARCHIVED, cls: 'border-navy/20 bg-navy/10 text-navy-600', Icon: Archive },
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  const { label, cls, Icon } = map[status] ?? map.PENDING;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${cls}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </span>
  );
}

export function Pill({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'burgundy' | 'green' | 'blush' }) {
  const tones = {
    neutral: 'bg-navy/5 text-navy',
    burgundy: 'bg-burgundy-50 text-burgundy-700',
    green: 'bg-leaf-50 text-leaf-700',
    blush: 'bg-blush-100 text-navy',
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function LevelBadge({ level }: { level: CourseLevel }) {
  const dots = level === 'BEGINNER' ? 1 : level === 'INTERMEDIATE' ? 2 : 3;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-2.5 py-1 text-xs font-semibold">
      <span className="flex gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= dots ? 'bg-burgundy' : 'bg-navy/20'}`} />
        ))}
      </span>
      {levelLabel[level]}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const tone = role === 'ADMIN' ? 'burgundy' : role === 'INSTRUCTOR' ? 'blush' : 'green';
  return <Pill tone={tone}>{roleLabel[role]}</Pill>;
}
