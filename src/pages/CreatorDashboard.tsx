import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Copy,
  Eye,
  Film,
  IndianRupee,
  Link2,
  Loader2,
  Package,
  Play,
  Users,
  Wallet,
  Youtube,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import MobileTabBar from '@/components/MobileTabBar';
import MetricBar from '@/components/MetricBar';
import ClipCard from '@/components/ClipCard';
import GenerationOverlay from '@/components/GenerationOverlay';
import ConfettiTrigger, { fireConfetti } from '@/components/ConfettiTrigger';
import PageTransition from '@/components/PageTransition';
import Odometer from '@/components/Odometer';
import EmptyState from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { useStore } from '@/lib/store';
import { isValidYouTube } from '@/lib/validate';
import { bountyRemaining, creatorShare, formatINR, formatViews } from '@/lib/economics';
import { cn } from '@/lib/cn';

export default function CreatorDashboard() {
  const { currentUserId, profiles, videos, clips, generateClips, setRole, pushToast } = useStore();
  const me = profiles.find((p) => p.id === currentUserId);
  const toast = useToast();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [sprint, setSprint] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [justGenerated, setJustGenerated] = useState<string[]>([]);
  const [confetti, setConfetti] = useState(0);

  const myVideos = useMemo(
    () => videos.filter((v) => v.creatorId === currentUserId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [videos, currentUserId]
  );
  const myClips = useMemo(() => clips.filter((c) => c.creatorId === currentUserId), [clips, currentUserId]);

  const totalViews = myClips.reduce((s, c) => s + c.viewsCount, 0);
  const platformRevenue = myClips.reduce((s, c) => s + c.totalRevenue, 0);
  const myShare = myClips.reduce((s, c) => s + creatorShare(c.viewsCount, videos.find((v) => v.id === c.videoId)?.sprintBonusActive ?? false), 0);

  const handleGenerate = () => {
    if (!isValidYouTube(url)) {
      pushToast({ title: 'Paste a valid YouTube URL first.', variant: 'error' });
      return;
    }
    setGenerating(true);
  };

  const finishGeneration = () => {
    const normalized = url.trim();
    const created = generateClips(normalized, sprint);
    setGenerating(false);
    if (!created) {
      pushToast({ title: 'That URL already has clips — no duplicates.', variant: 'info' });
      return;
    }
    setJustGenerated(created.map((c) => c.id));
    setUrl('');
    setConfetti((c) => c + 1);
    fireConfetti();
    pushToast({ title: '3 viral clips ready.', variant: 'success' });
  };

  const copyCaption = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => pushToast({ title: 'Copied to clipboard.', variant: 'success' }),
      () => pushToast({ title: 'Copy failed.', variant: 'error' })
    );
  };

  const copyClipPack = (clip: { title: string; hookScore: number; kineticCaption: string; socialCaptionHashtags: string }) => {
    const pack = [
      `Title: ${clip.title}`,
      `Hook: ${clip.kineticCaption} (${clip.hookScore}/100)`,
      `Caption: ${clip.title}`,
      `Hashtags: ${clip.socialCaptionHashtags}`,
    ].join('\n');
    navigator.clipboard?.writeText(pack).then(
      () => pushToast({ title: 'Clip pack copied — title, hook, caption and hashtags.', variant: 'success' }),
      () => pushToast({ title: 'Copy failed.', variant: 'error' })
    );
  };

  if (!me) return null;

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Navbar />
      <PageTransition>
        <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6">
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
            <h1 className="font-display text-2xl font-extrabold text-text sm:text-3xl">
              Creator Studio
            </h1>
            <p className="mt-1 text-sm text-muted">Drop a link. Get three clips. Watch the pool fill.</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricBar label="Videos" value={String(myVideos.length)} icon={Film} accent="primary" />
            <MetricBar label="Clips Live" value={String(myClips.length)} icon={Play} accent="metric" />
            <MetricBar label="Total Views" value={<Odometer value={totalViews} format={formatViews} />} icon={Eye} accent="metric" />
            <MetricBar label="Your Share" value={<Odometer value={myShare} format={formatINR} />} icon={IndianRupee} accent="success" />
          </div>

          {/* Generator */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-bold text-text">Generate Viral Clips</h2>
            <p className="mt-1 text-sm text-muted">Paste a YouTube link — AI picks the 3 strongest moments.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Youtube size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                  placeholder="https://youtube.com/watch?v=…"
                  className="min-h-[48px] w-full rounded-xl border border-border bg-bg pl-11 pr-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none"
                />
              </div>
              <button
                onClick={handleGenerate}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-text transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Generate Viral Clips
              </button>
            </div>
            <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={sprint}
                onClick={() => setSprint((s) => !s)}
                className={cn(
                  'relative h-7 w-12 rounded-full transition-colors',
                  sprint ? 'bg-success' : 'bg-white/15'
                )}
              >
                <span
                  className={cn(
                    'absolute top-1 h-5 w-5 rounded-full bg-text transition-transform',
                    sprint ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
              <span className="text-sm text-muted">
                Sprint bonus <span className="font-semibold text-success">+20% clipper share</span> this week
              </span>
            </label>
          </section>

          {/* Videos + clips */}
          {myVideos.length === 0 ? (
            <EmptyState
              icon={Film}
              title="No videos yet"
              body="Paste your first YouTube link above and the AI gets to work in five seconds."
            />
          ) : (
            <div className="space-y-8">
              {myVideos.map((video) => {
                const vClips = clips.filter((c) => c.videoId === video.id);
                const remaining = bountyRemaining(video.bountyPool, vClips);
                return (
                  <section key={video.id} className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold text-text">{video.title}</h3>
                        <p className="text-xs text-muted">
                          Bounty pool {formatINR(video.bountyPool)} ·{' '}
                          <span className={remaining <= 0 ? 'text-danger' : 'text-success'}>
                            {remaining <= 0 ? 'Pool exhausted' : `${formatINR(remaining)} remaining`}
                          </span>
                        </p>
                      </div>
                      {video.sprintBonusActive && (
                        <span className="rounded-full border border-success/40 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                          Sprint ×1.2
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {vClips.map((clip) => (
                        <div key={clip.id} className="relative">
                          {justGenerated.includes(clip.id) && (
                            <span className="absolute -top-2 left-3 z-10 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-text">
                              New
                            </span>
                          )}
                          <ClipCard clip={clip} />
                          <div className="flex gap-2 p-3 pt-0">
                            <button
                              onClick={() => copyClipPack(clip)}
                              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-primary/15 text-xs font-semibold text-primary-300 ring-1 ring-primary/30 hover:bg-primary/25"
                            >
                              <Package size={14} /> Copy Clip Pack
                            </button>
                          </div>
                          <div className="flex gap-2 px-3 pb-3">
                            <button
                              onClick={() => copyCaption(clip.socialCaptionHashtags)}
                              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-card text-xs font-semibold text-muted ring-1 ring-border hover:text-text"
                            >
                              <Copy size={14} /> Caption
                            </button>
                            <button
                              onClick={() => copyCaption(clip.kineticCaption)}
                              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-card text-xs font-semibold text-muted ring-1 ring-border hover:text-text"
                            >
                              <Link2 size={14} /> Hook text
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* Role promo */}
          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Users size={20} className="text-metric" />
              <div>
                <p className="font-semibold text-text">Curious about the other side?</p>
                <p className="text-sm text-muted">Claim clips from the marketplace and earn 60% of their revenue.</p>
              </div>
            </div>
            <button
              onClick={() => {
                setRole('clipper');
                navigate('/clipper');
              }}
              className="min-h-[44px] rounded-xl bg-metric/15 px-5 py-2.5 text-sm font-semibold text-metric ring-1 ring-metric/30"
            >
              Switch to Clipper
            </button>
          </section>
        </main>
      </PageTransition>
      <MobileTabBar />
      {generating && <GenerationOverlay onComplete={finishGeneration} />}
      <ConfettiTrigger fire={confetti} />
    </div>
  );
}
