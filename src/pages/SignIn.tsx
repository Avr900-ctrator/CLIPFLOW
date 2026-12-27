import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wand2, Scissors, Loader2 } from 'lucide-react';
import ClipFlowLogo from '@/components/ClipFlowLogo';
import Aurora from '@/components/Aurora';
import { useStore } from '@/lib/store';
import { isValidEmail } from '@/lib/validate';
import { cn } from '@/lib/cn';

export default function SignIn() {
  const { currentUserId, profiles, signIn, signInDemo, pushToast } = useStore();
  const me = profiles.find((p) => p.id === currentUserId);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '';
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const destination = next.startsWith('/') && !next.startsWith('/sign-in') ? next : '';
  const roleDash = me ? (me.role === 'creator' ? '/creator' : '/clipper') : '';

  useEffect(() => {
    if (currentUserId && me) {
      navigate(destination || roleDash, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  if (currentUserId && me) {
    return <Navigate to={destination || roleDash} replace />;
  }

  const submit = () => {
    setError('');
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 1) {
      setError('Enter a password.');
      return;
    }
    setBusy(true);
    const profile = signIn(email, password);
    setBusy(false);
    if (!profile) {
      setError('Could not sign in. Try again.');
      return;
    }
    if (mode === 'sign-up') {
      pushToast({ title: `Welcome to ClipFlow, ${profile.fullName}!`, variant: 'success' });
      navigate(`/onboarding?next=${encodeURIComponent(destination || '')}`);
    } else {
      pushToast({ title: 'Signed in.', variant: 'success' });
      navigate(destination || (profile.role === 'creator' ? '/creator' : '/clipper'));
    }
  };

  const demo = (role: 'creator' | 'clipper') => {
    signInDemo(role);
    pushToast({ title: `Demo ${role} signed in.`, variant: 'success' });
    navigate(role === 'creator' ? '/creator' : '/clipper');
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-bg">
      <Aurora />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col lg:flex-row">
        {/* Left panel */}
        <div className="hidden flex-1 flex-col justify-between p-10 lg:flex">
          <Link to="/">
            <ClipFlowLogo size={36} />
          </Link>
          <div className="space-y-6 pb-24">
            <h1 className="max-w-md font-display text-5xl font-extrabold leading-[1.1] text-text">
              Turn long videos into viral shorts.
              <span className="bg-gradient-to-r from-primary to-metric bg-clip-text text-transparent">
                {' '}Split revenue 60/40.
              </span>
            </h1>
            <p className="max-w-md text-lg text-muted">
              Drop a YouTube link. AI cuts the three most scroll-stopping moments. Clippers
              distribute, everyone earns.
            </p>
            <div className="flex gap-8">
              <div>
                <p className="font-display text-3xl font-bold text-metric">60%</p>
                <p className="text-sm text-muted">clipper share</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-success">5s</p>
                <p className="text-sm text-muted">generation</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-primary-400">9:16</p>
                <p className="text-sm text-muted">every clip</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex flex-1 items-center justify-center px-4 py-10 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md space-y-6"
          >
            <div className="lg:hidden">
              <Link to="/">
                <ClipFlowLogo size={32} />
              </Link>
            </div>

            {/* Demo buttons */}
            <div className="space-y-2.5">
              <button
                onClick={() => demo('creator')}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary/15 py-3 text-sm font-semibold text-primary-300 ring-1 ring-primary/40 transition-colors hover:bg-primary/25"
              >
                <Wand2 size={16} /> Demo as Creator (1-Click)
              </button>
              <button
                onClick={() => demo('clipper')}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-metric/15 py-3 text-sm font-semibold text-metric ring-1 ring-metric/40 transition-colors hover:bg-metric/25"
              >
                <Scissors size={16} /> Demo as Clipper (1-Click)
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs uppercase tracking-wide text-muted">or with email</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1">
              {(['sign-in', 'sign-up'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cn(
                    'min-h-[44px] rounded-lg text-sm font-semibold transition-colors',
                    mode === m ? 'bg-primary text-text' : 'text-muted hover:text-text'
                  )}
                >
                  {m === 'sign-in' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-border bg-card px-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                className="min-h-[48px] w-full rounded-xl border border-border bg-card px-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none"
              />
              {error && <p className="text-sm text-danger">{error}</p>}
              <button
                onClick={submit}
                disabled={busy}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-text transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? <Loader2 size={18} className="animate-spin" /> : null}
                {mode === 'sign-in' ? 'Sign In' : 'Create Account'}
              </button>
              <p className="text-center text-xs text-muted">
                Any email and password work — this is a simulated demo.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
