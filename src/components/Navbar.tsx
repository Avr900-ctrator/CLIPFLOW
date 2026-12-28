import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, RefreshCcw, Wallet, User, Clapperboard } from 'lucide-react';
import ClipFlowLogo from './ClipFlowLogo';
import RoleSwitcher from './RoleSwitcher';
import LocalLeads from './LocalLeads';
import { useStore } from '@/lib/store';

export default function Navbar() {
  const { currentUserId, profiles, signOut, resetDemoData, pushToast } = useStore();
  const me = profiles.find((p) => p.id === currentUserId) ?? null;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <header className="glass sticky top-0 z-50 border-b border-border">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to={me ? (me.role === 'creator' ? '/creator' : '/clipper') : '/'} aria-label="ClipFlow home">
          <div className="flex items-center gap-2.5">
            <ClipFlowLogo size={30} />
            <span
              className="rounded-full border border-warning/40 bg-warning/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-warning max-sm:max-w-[110px] max-sm:truncate sm:px-2.5 sm:text-[10px]"
              title="All payouts and generation are simulated in this preview"
            >
              Preview Demo — simulated payouts
            </span>
          </div>
        </Link>

        {me ? (
          <div className="flex items-center gap-3">
            <RoleSwitcher />
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary font-display text-sm font-bold text-text ring-1 ring-white/20"
                aria-label="Account menu"
              >
                {me.fullName.charAt(0).toUpperCase()}
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold text-text">{me.fullName}</p>
                    <p className="truncate text-xs text-muted">@{me.handle}</p>
                  </div>
                  <div className="p-1.5">
                    <MenuItem icon={User} label="My Dashboard" onClick={() => navigate(me.role === 'creator' ? '/creator' : '/clipper')} />
                    <MenuItem icon={Wallet} label="Payouts" onClick={() => navigate('/payouts')} />
                    <MenuItem icon={LayoutDashboard} label="My Storefront" onClick={() => navigate(`/c/${me.handle}`)} />
                    <MenuItem icon={Clapperboard} label="Demo Storefront (/c/demo)" onClick={() => navigate('/c/demo')} />
                    <LocalLeads className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-text" label="View Local Leads" />
                    <MenuItem
                      icon={RefreshCcw}
                      label="Reset Demo Data"
                      onClick={() => {
                        resetDemoData();
                        pushToast({ title: 'Demo data restored to seed.', variant: 'info' });
                        navigate('/');
                      }}
                    />
                    <MenuItem
                      icon={LogOut}
                      label="Sign Out"
                      danger
                      onClick={() => {
                        signOut();
                        navigate('/');
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span
              className="rounded-full border border-warning/40 bg-warning/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-warning max-md:max-w-[110px] max-md:truncate md:px-2.5 md:text-[10px]"
              title="All payouts and generation are simulated in this preview"
            >
              Preview Demo — simulated payouts
            </span>
            <Link
              to="/sign-in"
              className="min-h-[44px] rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-text transition-transform hover:scale-[1.03] active:scale-[0.97]"
            >
              Start Clipping
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: typeof User;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
        danger ? 'text-danger hover:bg-danger/10' : 'text-text hover:bg-white/5'
      }`}
    >
      <Icon size={16} className={danger ? 'text-danger' : 'text-muted'} />
      {label}
    </button>
  );
}
