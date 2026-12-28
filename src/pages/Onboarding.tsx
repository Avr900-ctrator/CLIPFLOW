import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ClipFlowLogo from '@/components/ClipFlowLogo';
import { useStore } from '@/lib/store';
import { isValidEmail, isValidHandle, isValidPayPal, isValidUPI } from '@/lib/validate';
import { cn } from '@/lib/cn';
import type { PayoutMethod, Role } from '@/lib/types';

export default function Onboarding() {
  const { currentUserId, profiles, completeOnboarding, pushToast } = useStore();
  const me = profiles.find((p) => p.id === currentUserId);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '';

  const [fullName, setFullName] = useState(me?.fullName ?? '');
  const [handle, setHandle] = useState(me?.handle ?? '');
  const [role, setRole] = useState<Role>(me?.role ?? 'clipper');
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>(me?.payoutMethod ?? 'upi');
  const [payoutAddress, setPayoutAddress] = useState(me?.payoutAddress ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!me) return <Navigate to="/sign-in" replace />;

  const handleBlurHandle = () => {
    const h = handle.trim().toLowerCase();
    if (h && profiles.some((p) => p.handle === h && p.id !== me.id)) {
      setErrors((e) => ({ ...e, handle: 'That handle is taken. Try another.' }));
    } else {
      setErrors((e) => ({ ...e, handle: '' }));
    }
  };

  const submit = () => {
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = 'Enter your full name.';
    if (!isValidHandle(handle)) errs.handle = '3–24 chars: letters, numbers, underscores.';
    else if (profiles.some((p) => p.handle === handle.trim().toLowerCase() && p.id !== me.id))
      errs.handle = 'That handle is taken. Try another.';
    if (payoutMethod === 'upi' && !isValidUPI(payoutAddress)) errs.payoutAddress = 'Enter a valid UPI ID (name@bank).';
    if (payoutMethod === 'global' && !isValidPayPal(payoutAddress))
      errs.payoutAddress = 'Enter a PayPal.me link or email.';
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    completeOnboarding(me.id, {
      fullName: fullName.trim(),
      handle: handle.trim().toLowerCase(),
      role,
      payoutMethod,
      payoutAddress: payoutAddress.trim(),
    });
    pushToast({ title: `Welcome aboard, ${fullName.trim().split(' ')[0]}!`, variant: 'success' });
    navigate(next.startsWith('/') ? next : role === 'creator' ? '/creator' : '/clipper');
  };

  const inputCls =
    'min-h-[48px] w-full rounded-xl border border-border bg-card px-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none';

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="border-b border-border px-4 py-4">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <Link to="/">
            <ClipFlowLogo size={28} />
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-card px-4 py-2 text-sm font-semibold text-muted ring-1 ring-border hover:text-text"
          >
            <ArrowLeft size={16} /> Back
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
        <h1 className="font-display text-3xl font-extrabold text-text">Set up your profile</h1>
        <p className="mt-2 text-sm text-muted">
          Two minutes now, and every clip you touch pays out automatically.
        </p>

        <div className="mt-8 space-y-5">
          <Field label="Full name" error={errors.fullName}>
            <input className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Rohan Verma" />
          </Field>

          <Field label="Handle" error={errors.handle}>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">@</span>
              <input className={cn(inputCls, 'pl-8')} value={handle} onChange={(e) => setHandle(e.target.value.toLowerCase())} onBlur={handleBlurHandle} placeholder="rohanclips" />
            </div>
          </Field>

          <Field label="I am a…">
            <div className="grid grid-cols-2 gap-2">
              {(['creator', 'clipper'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={cn(
                    'min-h-[48px] rounded-xl border px-4 text-sm font-semibold capitalize transition-colors',
                    role === r ? 'border-primary bg-primary/15 text-primary-300' : 'border-border bg-card text-muted hover:text-text'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Payout method">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayoutMethod('upi')}
                className={cn(
                  'min-h-[48px] rounded-xl border px-4 text-sm font-semibold transition-colors',
                  payoutMethod === 'upi' ? 'border-metric bg-metric/15 text-metric' : 'border-border bg-card text-muted hover:text-text'
                )}
              >
                UPI (India)
              </button>
              <button
                type="button"
                onClick={() => setPayoutMethod('global')}
                className={cn(
                  'min-h-[48px] rounded-xl border px-4 text-sm font-semibold transition-colors',
                  payoutMethod === 'global' ? 'border-metric bg-metric/15 text-metric' : 'border-border bg-card text-muted hover:text-text'
                )}
              >
                Global (PayPal)
              </button>
            </div>
          </Field>

          <Field
            label={payoutMethod === 'upi' ? 'UPI ID' : 'PayPal.me link or email'}
            error={errors.payoutAddress}
          >
            <input
              className={inputCls}
              value={payoutAddress}
              onChange={(e) => setPayoutAddress(e.target.value)}
              placeholder={payoutMethod === 'upi' ? 'rohan@upi' : 'you@paypal.me'}
            />
          </Field>

          <button
            onClick={submit}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-text transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Finish Setup
          </button>
          <button
            onClick={() => navigate(next.startsWith('/') ? next : role === 'creator' ? '/creator' : '/clipper')}
            className="mx-auto block text-sm text-muted underline-offset-4 hover:text-text hover:underline"
          >
            Skip for now
          </button>
        </div>
      </main>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-text">{label}</label>
      {children}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
