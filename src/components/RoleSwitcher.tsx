import { useNavigate } from 'react-router-dom';
import { Scissors, Wand2 } from 'lucide-react';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/cn';

/** Pill that flips the signed-in user's role and navigates to the matching dashboard. */
export default function RoleSwitcher() {
  const me = useStore((s) => s.profiles.find((p) => p.id === s.currentUserId));
  const setRole = useStore((s) => s.setRole);
  const pushToast = useStore((s) => s.pushToast);
  const navigate = useNavigate();
  if (!me) return null;

  const target = me.role === 'creator' ? 'Clipper' : 'Creator';
  const Icon = me.role === 'creator' ? Scissors : Wand2;

  const handleSwitch = () => {
    const nextRole = me.role === 'creator' ? 'clipper' : 'creator';
    setRole(nextRole);
    pushToast({ title: `Switched to ${nextRole === 'creator' ? 'Creator' : 'Clipper'} mode`, variant: 'success' });
    navigate(nextRole === 'creator' ? '/creator' : '/clipper');
  };

  return (
    <button
      onClick={handleSwitch}
      className={cn(
        'flex min-h-[44px] items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary-300 transition-colors hover:bg-primary/20'
      )}
    >
      <Icon size={14} />
      Switch to {target}
    </button>
  );
}
