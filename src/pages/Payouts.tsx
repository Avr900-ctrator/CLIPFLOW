import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Scissors,
  Share2,
  Wallet,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import MobileTabBar from '@/components/MobileTabBar';
import MetricBar from '@/components/MetricBar';
import PageTransition from '@/components/PageTransition';
import Odometer from '@/components/Odometer';
import EmptyState from '@/components/EmptyState';
import ShareEarningsCard from '@/components/ShareEarningsCard';
import { useToast } from '@/components/Toast';
import { useStore } from '@/lib/store';
import { MIN_PAYOUT_INR, formatINR, formatUSD, isPayoutEligible } from '@/lib/economics';
import { isValidPayPal, isValidUPI } from '@/lib/validate';
import { cn } from '@/lib/cn';
import type { PayoutMethod } from '@/lib/types';

export default function Payouts() {
  const { currentUserId, profiles, clips, payouts, requestPayout, markPayoutPaid, setRole, pushToast } =
    useStore();
  const me = profiles.find((p) => p.id === currentUserId);
  const navigate = useNavigate();
  const toast = useToast();

  const myClips = useMemo(
    () => clips.filter((c) => c.clipperId === currentUserId),
    [clips, currentUserId]
  );
  const myPayouts = useMemo(
    () =>
      payouts
        .filter((p) => p.clipperId === currentUserId)
        .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
    [payouts, currentUserId]
  );

  const eligible = useMemo(
    () => myClips.filter((c) => isPayoutEligible(c, payouts)),
    [myClips, payouts]
  );

  const lifetimeEarned = myClips.reduce((s, c) => s + c.clipperShare, 0);
  const paidTotal = myPayouts.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const pendingTotal = myPayouts.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);
  const isCreator = me?.role === 'creator';

  const [selectedClip, setSelectedClip] = useState<string>('');
  const [method, setMethod] = useState<PayoutMethod>(me?.payoutMethod ?? 'upi');
  const [address, setAddress] = useState(me?.payoutAddress ?? '');
  const [busy, setBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const selected = eligible.find((c) => c.id === selectedClip) ?? eligible[0] ?? null;

  const withdraw = () => {
    if (!me || !selected || busy) return;
    setBusy(true);
    let err = '';
    if (method === 'upi' && !isValidUPI(address)) err = 'Enter a valid UPI ID (name@bank).';
    if (method === 'global' && !isValidPayPal(address)) err = 'Enter a PayPal.me link or email.';
    if (err) {
      setBusy(false);
      pushToast({ title: err, variant: 'error' });
      return;
    }
    const result = requestPayout(selected.id, me.id, method, address.trim());
    setBusy(false);
    if (result === 'ok') {
      pushToast({ title: `Withdrawal of ${formatINR(selected.clipperShare)} requested.`, variant: 'success' });
    } else {
      pushToast({ title: 'This clip is not payout-eligible yet.', variant: 'error' });
    }
  };

  const switchToClipper = () => {
    if (!me) return;
    setRole('clipper');
    pushToast({ title: 'Switched to Clipper mode', variant: 'success' });
    navigate('/clipper');
  };

  if (!me) return null;

  const verifiedShareable = myClips.filter((c) => c.status === 'verified' && c.clipperShare > 0);

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Navbar />
      <PageTransition>
        <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-text sm:text-3xl">Payouts</h1>
              <p className="mt-1 text-sm text-muted">
                Withdraw your 60% share once a clip crosses {MIN_PAYOUT_INR.toLocaleString('en-IN')} rupees and 10K views.
              </p>
            </div>
            <Link
              to={me.role === 'creator' ? '/creator' : '/clipper'}
              className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-card px-4 py-2 text-sm font-semibold text-muted ring-1 ring-border hover:text-text"
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
          </div>

          {/* Role clarity banner */}
          {isCreator && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-metric/30 bg-metric/10 px-4 py-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-sm text-metric">
                <AlertTriangle size={16} className="shrink-0" />
                You are viewing Creator mode. Switch to Clipper to see clipper earnings and payouts.
              </div>
              <button
                onClick={switchToClipper}
                className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-metric/20 px-4 py-2 text-xs font-semibold text-metric ring-1 ring-metric/40 hover:bg-metric/30"
              >
                <Scissors size={14} /> Switch to Clipper
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <MetricBar label="Lifetime Earned" value={<Odometer value={lifetimeEarned} format={formatINR} />} icon={IndianRupee} accent="success" />
            <MetricBar label="Paid Out" value={<Odometer value={paidTotal} format={formatINR} />} icon={CheckCircle2} accent="metric" />
            <MetricBar label="In Flight" value={<Odometer value={pendingTotal} format={formatINR} />} icon={Clock} accent="primary" />
          </div>

          {/* Request payout */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-bold text-text">Request Payout</h2>
            {eligible.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={Wallet}
                  title="No payouts yet. Get a clip past 10K views and this fills up fast."
                  body={
                    isCreator
                      ? 'Creator accounts earn from their own videos. Switch to Clipper mode to claim clips and build a withdrawable balance.'
                      : 'Verified clips with at least 10,000 views and ₹500 earned become withdrawable.'
                  }
                />
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  {eligible.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedClip(c.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors',
                        selected?.id === c.id ? 'border-primary bg-primary/10' : 'border-border bg-bg hover:bg-white/5'
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-text">{c.title}</p>
                        <p className="text-xs text-muted">{c.viewsCount.toLocaleString('en-IN')} views · verified</p>
                      </div>
                      <span className="shrink-0 font-display text-sm font-bold text-success">
                        <Odometer value={c.clipperShare} format={formatINR} />
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(['upi', 'global'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMethod(m)}
                      className={cn(
                        'min-h-[44px] rounded-xl border text-sm font-semibold transition-colors',
                        method === m ? 'border-metric bg-metric/15 text-metric' : 'border-border bg-bg text-muted hover:text-text'
                      )}
                    >
                      {m === 'upi' ? 'UPI (India)' : 'Global (PayPal)'}
                    </button>
                  ))}
                </div>

                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={method === 'upi' ? 'name@bank' : 'you@paypal.me'}
                  className="min-h-[48px] w-full rounded-xl border border-border bg-bg px-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none"
                />

                {selected && (
                  <p className="text-sm text-muted">
                    Withdrawing <span className="font-semibold text-success">{formatINR(selected.clipperShare)}</span>{' '}
                    <span className="text-muted">({formatUSD(selected.clipperShare)})</span>
                  </p>
                )}

                <button
                  onClick={withdraw}
                  disabled={busy || !selected}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-success py-3 font-semibold text-bg transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
                >
                  {busy ? <Loader2 size={18} className="animate-spin" /> : <ArrowUpRight size={18} />}
                  Withdraw 60% Share
                </button>
              </div>
            )}
          </section>

          {/* Share earnings — always available */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Share2 size={18} className="text-metric" />
              <h2 className="font-display text-lg font-bold text-text">Share My Earnings</h2>
            </div>
            <p className="mt-1 text-sm text-muted">
              {lifetimeEarned > 0
                ? `Post your ${formatINR(lifetimeEarned)} milestone — the card renders from your real totals.`
                : 'Generate a shareable earnings card. Claim and verify clips to fill it with real numbers.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {verifiedShareable.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setShareOpen(true)}
                  className="min-h-[44px] rounded-xl bg-bg px-4 py-2 text-left text-xs ring-1 ring-border hover:ring-primary/40"
                >
                  <p className="max-w-[180px] truncate font-semibold text-text">{c.title}</p>
                  <p className="text-success">{formatINR(c.clipperShare)}</p>
                </button>
              ))}
              <button
                onClick={() => setShareOpen(true)}
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-text transition-transform hover:scale-[1.03] active:scale-[0.97]"
              >
                <Share2 size={16} /> {lifetimeEarned > 0 ? 'Share Earnings Card' : 'Share "Clipping on ClipFlow"'}
              </button>
            </div>
          </section>

          {/* History */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-bold text-text">Payout History</h2>
            {myPayouts.length === 0 ? (
              <p className="mt-4 text-sm text-muted">
                No payouts yet. Get a clip past 10K views and this fills up fast.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase tracking-wide text-muted">
                      <th className="pb-2 pr-4 font-medium">Clip</th>
                      <th className="pb-2 pr-4 font-medium">Amount</th>
                      <th className="pb-2 pr-4 font-medium">Method</th>
                      <th className="pb-2 pr-4 font-medium">Status</th>
                      <th className="pb-2 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myPayouts.map((p) => {
                      const clip = clips.find((c) => c.id === p.clipId);
                      return (
                        <tr key={p.id} className="border-b border-border/50 last:border-0">
                          <td className="max-w-[160px] truncate py-3 pr-4 text-text">{clip?.title ?? 'Clip'}</td>
                          <td className="py-3 pr-4 font-semibold text-success">{formatINR(p.amount)}</td>
                          <td className="py-3 pr-4 text-muted">{p.payoutMethod === 'upi' ? 'UPI' : 'Global'}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={cn(
                                'rounded-full px-2.5 py-1 text-xs font-semibold',
                                p.status === 'paid'
                                  ? 'bg-success/15 text-success'
                                  : p.status === 'processing'
                                    ? 'bg-metric/15 text-metric'
                                    : 'bg-warning/15 text-warning'
                              )}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3">
                            {p.status !== 'paid' ? (
                              <button
                                onClick={() => {
                                  markPayoutPaid(p.id);
                                  pushToast({ title: 'Marked as paid (demo).', variant: 'success' });
                                }}
                                className="min-h-[36px] rounded-lg bg-white/5 px-3 py-1.5 text-xs font-semibold text-muted ring-1 ring-border hover:text-text"
                              >
                                Mark as Paid (Demo)
                              </button>
                            ) : (
                              <span className="text-xs text-muted">
                                {p.paidAt ? new Date(p.paidAt).toLocaleDateString('en-IN') : ''}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </PageTransition>
      <MobileTabBar />
      {shareOpen && (
        <ShareEarningsCard
          clip={verifiedShareable[0] ?? null}
          totalEarned={lifetimeEarned}
          handle={me.handle}
          open
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}
