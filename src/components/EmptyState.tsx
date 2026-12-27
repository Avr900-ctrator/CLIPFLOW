import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  title: string;
  body: string;
  cta?: { label: string; to: string };
}

export default function EmptyState({ icon: Icon, title, body, cta }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <div className="rounded-2xl border border-border bg-bg p-4">
        <Icon size={28} className="text-primary" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-text">{title}</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{body}</p>
      </div>
      {cta && (
        <Link
          to={cta.to}
          className="min-h-[44px] rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-text transition-transform hover:scale-[1.03] active:scale-[0.97]"
        >
          {cta.label}
        </Link>
      )}
    </div>
  );
}
