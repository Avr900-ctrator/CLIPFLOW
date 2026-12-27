import { NavLink } from 'react-router-dom';
import { Scissors, Wallet, Clapperboard, Home } from 'lucide-react';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/cn';

const items = (role: 'creator' | 'clipper') => [
  { to: role === 'creator' ? '/creator' : '/clipper', icon: Home, label: 'Dashboard' },
  { to: '/payouts', icon: Wallet, label: 'Payouts' },
  { to: '/c/demo', icon: Clapperboard, label: 'Storefront' },
];

export default function MobileTabBar() {
  const me = useStore((s) => s.profiles.find((p) => p.id === s.currentUserId));
  if (!me) return null;

  const tabs = [
    ...items(me.role),
    { to: '/sign-out-placeholder', icon: Scissors, label: '' },
  ].filter((t) => t.label);

  return (
    <nav className="glass fixed inset-x-0 bottom-0 z-50 border-t border-border md:hidden">
      <div className="grid grid-cols-3">
        {tabs.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted'
              )
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
