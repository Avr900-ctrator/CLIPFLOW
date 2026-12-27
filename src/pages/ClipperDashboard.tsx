import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Flame,
  IndianRupee,
  Link2,
  Lock,
  Play,
  Search,
  Trophy,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import MobileTabBar from '@/components/MobileTabBar';
import MetricBar from '@/components/MetricBar';
import PageTransition from '@/components/PageTransition';
import Odometer from '@/components/Odometer';
import EmptyState from '@/components/EmptyState';
import ClipCard from '@/components/ClipCard';
import ConfettiTrigger, { fireConfetti } from '@/components/ConfettiTrigger';
import { useToast } from '@/components/Toast';
import { useStore } from '@/lib/store';
import { bountyRemaining, clipperShare, formatINR, formatViews, totalRevenue } from '@/lib/economics';
import { isValidInstagram } from '@/lib/validate';
import { cn } from '@/lib/cn';
import type { Clip, Video } from '@/lib/types';

type Tab = 'marketplace' | 'myclips';

export default function ClipperDashboard() {
  const { currentUserId, profiles, videos, clips, claimClip, simulateViews, submitProof, setRole, pushToast } =
    useStore();
  const me = profiles.find((p) => p.id === currentUserId);
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>('marketplace');
  const [query, setQuery] = useState('');
  const [confetti, setConfetti] = useState(0);

  const videoById = useMemo(() => {
    const m = new Map<string, Video>();
    videos.forEach((v) => m.set(v.id, v));
    return m;
  }, [videos]);

  const myClips = useMemo(
    () =>
      clips
        .filter((c) => c.clipperId === currentUserId)
        .sort((a, b) => (b.verifiedAt ?? b.claimedAt ?? '').localeCompare(a.verifiedAt ?? a.claimedAt ?? '')),
    [clips, currentUserId]
  );

  const marketplace = useMemo(
    () => clips.filter((c) => c.status === 'available'),
    [clips]
  );

  const filteredMarket = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return marketplace;
    return marketplace.filter((c) => {
      const v = videoById.get(c.videoId);
      return c.title.toLowerCase().includes(q) || (v?.title.toLowerCase().includes(q) ?? false);
    });
  }, [marketplace, query, videoById]);

  const totalViews = myClips.reduce((s, c) => s + c.viewsCount, 0);
  const totalEarned = myClips.reduce((s, c) => s + c.clipperShare, 0);
  const pendingCount = myClips.filter((c) => c.status === 'claimed').length;

  const leaderboard = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 86_400_000;
    const byClipper = new Map<string, { views: number; earned: number; count: number }>();
    clips
      .filter((c) => c.status === 'verified' && c.verifiedAt && Date.parse(c.verifiedAt) >= sevenDaysAgo)
      .forEach((c) => {
        const id = c.clipperId ?? 'unknown';
        const cur = byClipper.get(id) ?? { views: 0, earned: 0, count: 0 };
        cur.views += c.viewsCount;
        cur.earned += c.clipperShare;
        cur.count += 1;
        byClipper.set(id, cur);
      });
    return Array.from(byClipper.entries())
      .map(([id, stats]) => ({ profile: profiles.find((p) => p.id === id), ...stats }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
  }, [clips, profiles]);

  const handleClaim = (clip: Clip) => {
    if (!me) return;
    const result = claimClip(clip.id, me.id);
    if (result === 'claimed') {
      pushToast({ title: 'Clip claimed! It is yours to distribute.', variant: 'success' });
      fireConfetti();
      setConfetti((c) => c + 1);
    } else if (result === 'conflict') {
      pushToast({ title: 'Too slow — another clipper just claimed it.', variant: 'error' });
    } else if (result === 'pool-exhausted') {
      pushToast({ title: 'Bounty pool exhausted for this video.', variant: 'error' });
    } else {
      pushToast({ title: 'Clip not found.', variant: 'error' });
    }
  };

  const handleSimulate = (clip: Clip) => {
    simulateViews(clip.id);
    pushToast({ title: '+25,000 views. Clip verified.', variant: 'success' });
    fireConfetti();
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => pushToast({ title: `${label} copied.`, variant: 'success' }),
      () => pushToast({ title: 'Copy failed.', variant: 'error' })
    );
  };

  if (!me) return null;

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Navbar />
      <PageTransition>
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6">
          {!me.onboardingDone && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-warning">
                <AlertTriangle size={16} />
                Finish your profile so payouts route correctly.
              </div>
              <Link to="/onboarding" className="min-h-[44px] rounded-lg bg-warning/20 px-3 py-2 text-xs font-semibold text-warning">
                Complete
              </Link>
            </div>
          )}

          <div>
            <h1 className="font-display text-2xl font-extrabold text-text sm:text-3xl">Clipper Hub</h1>
            <p className="mt-1 text-sm text-muted">Claim clips, post them, keep 60% of every rupee they earn.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricBar label="Clips Claimed" value={String(myClips.length)} icon={Play} accent="primary" />
            <MetricBar label="Total Views" value={<Odometer value={totalViews} format={formatViews} />} icon={Eye} accent="metric" />
            <MetricBar label="Lifetime Share" value={<Odometer value={totalEarned} format={formatINR} />} icon={IndianRupee} accent="success" />
            <MetricBar label="Awaiting Verification" value={String(pendingCount)} icon={BarChart3} accent="primary" />
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1">
            {(['marketplace', 'myclips'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'min-h-[44px] rounded-lg text-sm font-semibold transition-colors',
                  tab === t ? 'bg-primary text-text' : 'text-muted hover:text-text'
                )}
              >
                {t === 'marketplace' ? 'Open Marketplace' : 'My Clips'}
              </button>
            ))}
          </div>

          {tab === 'marketplace' ? (
            <section className="space-y-4">
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search clips or videos…"
                  className="min-h-[48px] w-full rounded-xl border border-border bg-card pl-11 pr-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none"
                />
              </div>

              {filteredMarket.length === 0 ? (
                <EmptyState
                  icon={Flame}
                  title="The vault is empty. The next clip is yours — claim it first."
                  body="New clips land here the moment creators generate them. Check back shortly."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredMarket.map((clip) => {
                    const video = videoById.get(clip.videoId);
                    const remaining = video ? bountyRemaining(video.bountyPool, clips.filter((c) => c.videoId === video.id)) : 0;
                    const exhausted = remaining <= 0;
                    return (
                      <div key={clip.id} className="flex flex-col">
                        <ClipCard clip={clip} className="flex-1" />
                        <div className="space-y-2 p-3 pt-0">
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate text-muted">{video?.title ?? 'Unknown video'}</span>
                            <span className={cn('shrink-0 font-semibold', exhausted ? 'text-danger' : 'text-success')}>
                              {exhausted ? 'Pool exhausted' : formatINR(remaining) + ' pool left'}
                            </span>
                          </div>
                          <button
                            onClick={() => handleClaim(clip)}
                            disabled={exhausted}
                            className={cn(
                              'flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-transform active:scale-[0.98]',
                              exhausted
                                ? 'cursor-not-allowed bg-white/5 text-muted'
                                : 'bg-success/15 text-success ring-1 ring-success/30 hover:bg-success/25'
                            )}
                          >
                            {exhausted ? <Lock size={14} /> : <Flame size={14} />}
                            {exhausted ? 'Pool Exhausted' : 'Claim Clip'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : (
            <section className="space-y-4">
              {myClips.length === 0 ? (
                <EmptyState
                  icon={Flame}
                  title="Nothing claimed yet. The good clips go in the first hour."
                  body="Head to the marketplace and grab a clip before another clipper does."
                  cta={{ label: 'Open Marketplace', to: '/clipper' }}
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {myClips.map((clip) => (
                    <MyClipCard
                      key={clip.id}
                      clip={clip}
                      video={videoById.get(clip.videoId)}
                      onSimulate={() => handleSimulate(clip)}
                      onCopy={copyText}
                      onSubmitProof={(url) => submitProof(clip.id, url)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Leaderboard */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center gap-2">
              <Trophy size={18} className="text-warning" />
              <h2 className="font-display text-lg font-bold text-text">Weekly Top Clippers</h2>
            </div>
            <div className="space-y-2">
              {leaderboard.map((row, i) => (
                <div
                  key={row.profile?.id ?? i}
                  className="flex items-center justify-between gap-3 rounded-xl bg-bg px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold',
                        i === 0 ? 'bg-warning/20 text-warning' : 'bg-white/5 text-muted'
                      )}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">
                        {row.profile?.fullName ?? 'Unknown clipper'}
                        {row.profile?.id === currentUserId && <span className="ml-2 text-xs text-metric">you</span>}
                      </p>
                      <p className="text-xs text-muted">
                        {formatViews(row.views)} views · {row.count} verified clips
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-sm font-bold text-success">
                    <Odometer value={row.earned} format={formatINR} />
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Role promo */}
          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold text-text">Got a long video of your own?</p>
              <p className="text-sm text-muted">Switch to Creator and turn it into three clips in five seconds.</p>
            </div>
            <button
              onClick={() => {
                setRole('creator');
                navigate('/creator');
              }}
              className="min-h-[44px] rounded-xl bg-primary/15 px-5 py-2.5 text-sm font-semibold text-primary-300 ring-1 ring-primary/30"
            >
              Switch to Creator
            </button>
          </section>
        </main>
      </PageTransition>
      <MobileTabBar />
      <ConfettiTrigger fire={confetti} />
    </div>
  );
}

function MyClipCard({
  clip,
  video,
  onSimulate,
  onCopy,
  onSubmitProof,
}: {
  clip: Clip;
  video?: Video;
  onSimulate: () => void;
  onCopy: (text: string, label: string) => void;
  onSubmitProof: (url: string) => void;
}) {
  const [proof, setProof] = useState(clip.submittedPostUrl ?? '');
  const [proofError, setProofError] = useState('');
  const sprint = video?.sprintBonusActive ?? false;

  return (
    <div className="flex flex-col">
      <ClipCard clip={clip} className="flex-1" />
      <div className="space-y-2.5 p-3 pt-0">
        <div className="flex items-center justify-between rounded-lg bg-bg px-3 py-2 text-xs">
          <span className="text-muted">{formatViews(clip.viewsCount)} views</span>
          <span className="font-semibold text-success">
            <Odometer value={clip.clipperShare} format={formatINR} /> earned
          </span>
        </div>

        {clip.status === 'verified' ? (
          <div className="flex min-h-[36px] items-center justify-center gap-2 rounded-xl bg-success/10 text-xs font-semibold text-success">
            <CheckCircle2 size={14} /> Verified · {clip.verifiedAt ? new Date(clip.verifiedAt).toLocaleDateString('en-IN') : ''}
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={proof}
                  onChange={(e) => {
                    setProof(e.target.value);
                    setProofError('');
                  }}
                  placeholder="Proof-of-Views URL (Instagram/Reel)"
                  className="min-h-[44px] w-full rounded-xl border border-border bg-bg pl-9 pr-3 text-xs text-text placeholder:text-muted/60 focus:border-primary focus:outline-none"
                />
              </div>
              <button
                onClick={() => {
                  if (!isValidInstagram(proof)) {
                    setProofError('Paste an instagram.com/reel or /p URL.');
                    return;
                  }
                  onSubmitProof(proof.trim());
                  onCopy(proof.trim(), 'Proof URL');
                }}
                className="min-h-[44px] shrink-0 rounded-xl bg-card px-3 text-xs font-semibold text-muted ring-1 ring-border hover:text-text"
                aria-label="Save proof URL"
              >
                <Check size={14} />
              </button>
            </div>
            {proofError && <p className="text-xs text-danger">{proofError}</p>}
          </>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onCopy(clip.socialCaptionHashtags, 'Caption')}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-card text-xs font-semibold text-muted ring-1 ring-border hover:text-text"
          >
            <Copy size={14} /> Caption
          </button>
          <button
            onClick={() => onCopy(`${clip.kineticCaption} ${clip.socialCaptionHashtags}`, 'Post text')}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-card text-xs font-semibold text-muted ring-1 ring-border hover:text-text"
          >
            <Download size={14} /> Share kit
          </button>
        </div>

        <button
          onClick={onSimulate}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-metric/15 text-xs font-semibold text-metric ring-1 ring-metric/30 hover:bg-metric/25"
        >
          <Eye size={14} /> Simulate +25K Views (Test)
        </button>

        <p className="text-center text-[10px] text-muted">
          Revenue: {formatINR(totalRevenue(clip.viewsCount))} · your 60%{sprint ? ' ×1.2 sprint' : ''}
        </p>
      </div>
    </div>
  );
}
