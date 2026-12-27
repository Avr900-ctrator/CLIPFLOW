import { cn } from '@/lib/cn';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';

interface Props {
  label: string;
  value: string | ReactElement;
  icon: LucideIcon;
  accent?: 'primary' | 'metric' | 'success';
  suffix?: string;
  className?: string;
}

const ACCENTS = {
  primary: 'text-primary bg-primary/10 border-primary/20',
  metric: 'text-metric bg-metric/10 border-metric/20',
  success: 'text-success bg-success/10 border-success/20',
} as const;

export default function MetricBar({ label, value, icon: Icon, accent = 'primary', suffix, className }: Props) {
  return (
    <div className={cn('flex items-center gap-4 rounded-2xl border border-border bg-card p-4', className)}>
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border', ACCENTS[accent])}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <p className="truncate font-display text-xl font-bold text-text">
          {value}
          {suffix && <span className="ml-1 text-sm font-medium text-muted">{suffix}</span>}
        </p>
      </div>
    </div>
  );
}
