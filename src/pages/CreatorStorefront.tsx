import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, ChevronDown, Clapperboard, Flame, Lock, Play } from 'lucide-react';
import ClipFlowLogo from '@/components/ClipFlowLogo';
import PageTransition from '@/components/PageTransition';
import ClipCard from '@/components/ClipCard';
import EmptyState from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { useStore } from '@/lib/store';
import { bountyRemaining, formatINR, formatViews } from '@/lib/economics';
import { cn } from '@/lib/cn';
import type { Clip, Video } from '@/lib/types';

export default function CreatorStorefront() {
  const { handle } = useParams<{ handle: string }>();
  const { profiles, videos, clips, currentUserId, claimClip } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<string | null>(null);

  const creator = profiles.find((p) => p.handle === (handle ?? '').toLowerCase() && p.role === 'creator');
  const creatorVideos = useMemo(
    () =>
      videos
        .filter((v) => v.creatorId === creator?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [videos, creator]
  );

  const me = profiles.find((p) => p.id === currentUserId);

  const handleClaim = (clip: Clip, video: Video) => {
    if (!me) {
      navigate(`/sign-in?next=${encodeURIComponent(`/c/${handle}`)}`);
      return;
    }
    const result = claimClip(clip.id, me.id);
    if (result === 'claimed') {
      toast({ title: 'Clip claimed! Open My Clips to distribute.', variant: 'success' });
      navigate('/clipper?tab=myclips');
    } else if (result === 'conflict') {
      toast({ title: 'Too slow — another clipper just claimed it.', variant: 'error' });
    } else if (result === 'pool-exhausted') {
      toast({ title: 'Bounty pool exhausted for this video.', variant: 'error' });
    }
  };

  if (!creator) {
    return (
      <div className="flex min-h-screen flex-col bg-bg">
        <header className="border-b border-border px-4 py-4">
          <Link to="/">
            <ClipFlowLogo size={28} />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-10">
          <div className="w-full">
            <EmptyState
              icon={Clapperboard}
              title="This storefront doesn't exist — yet."
              body={`No creator with the handle @${handle ?? ''} is live on ClipFlow. Check the spelling or explore the demo creator.`}
              cta={{ label: 'Visit @demo', to: '/c/demo' }}
            />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg pb-20">
      {/* Header */}
      <header className="glass sticky top-0 z-40 border-b border-border">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link to="/">
            <ClipFlowLogo size={28} />
          </Link>
          {me && (
            <Link
              to={me.role === 'creator' ? '/creator' : '/clipper'}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-card px-4 py-2 text-sm font-semibold text-muted ring-1 ring-border hover:text-text"
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
          )}
        </div>
      </header>

      <PageTransition>
        <main className="mx-auto w-full max-w-5xl space-y-10 px-4 py-8">
          {/* Creator hero */}
          <section className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary font-display text-3xl font-extrabold text-text ring-1 ring-white/20">
              {creator.fullName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold text-text sm:text-3xl">{creator.fullName}</h1>
                <BadgeCheck size={20} className="shrink-0 text-metric" />
              </div>
              <p className="text-sm text-muted">@{creator.handle}</p>
              <div className="mt-2 flex flex-wrap gap-4 text-sm">
                <span className="text-muted">
                  <span className="font-semibold text-text">{creatorVideos.length}</span> videos
                </span>
                <span className="text-muted">
                  <span className="font-semibold text-text">
                    {formatViews(clips.filter((c) => c.creatorId === creator.id).reduce((s, c) => s + c.viewsCount, 0))}
                  </span>{' '}
                  clip views
                </span>
              </div>
            </div>
          </section>

          {/* Video grid */}
          {creatorVideos.length === 0 ? (
            <EmptyState icon={Clapperboard} title="No videos yet" body="This creator hasn't imported a video so far." />
          ) : (
            <div className="space-y-6">
              {creatorVideos.map((video) => {
                const vClips = clips.filter((c) => c.videoId === video.id);
                const remaining = bountyRemaining(video.bountyPool, vClips);
                const open = expanded === video.id;
                return (
                  <section key={video.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                    <button
                      onClick={() => setExpanded(open ? null : video.id)}
                      className="flex w-full flex-col gap-4 p-4 text-left sm:flex-row sm:items-center"
                    >
                      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl sm:w-48">
                        <img
                          src={video.thumbnailUrl}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.visibility = 'hidden';
                          }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <Play size={24} className="fill-text text-text" />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-bold text-text">{video.title}</h2>
                          {video.sprintBonusActive && (
                            <span className="rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
                              Sprint ×1.2
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-muted">
                          Bounty pool {formatINR(video.bountyPool)} ·{' '}
                          <span className={remaining <= 0 ? 'text-danger' : 'text-success'}>
                            {remaining <= 0 ? 'Pool exhausted' : `${formatINR(remaining)} remaining`}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {vClips.length} clips · {vClips.filter((c) => c.status === 'available').length} up for grabs
                        </p>
                      </div>
                      <ChevronDown
                        size={20}
                        className={cn('shrink-0 text-muted transition-transform', open && 'rotate-180')}
                      />
                    </button>

                    {open && (
                      <div className="grid grid-cols-1 gap-4 border-t border-border p-4 sm:grid-cols-2 lg:grid-cols-3">
                        {vClips.map((clip) => {
                          const isMine = clip.clipperId === currentUserId && currentUserId !== null;
                          const exhausted = remaining <= 0;
                          return (
                            <div key={clip.id} className="flex flex-col">
                              <ClipCard clip={clip} className="flex-1" />
                              <div className="p-3 pt-0">
                                <button
                                  onClick={() => handleClaim(clip, video)}
                                  disabled={isMine || clip.status !== 'available' || exhausted}
                                  className={cn(
                                    'flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-transform active:scale-[0.98]',
                                    isMine
                                      ? 'cursor-not-allowed bg-white/5 text-muted'
                                      : exhausted || clip.status !== 'available'
                                        ? 'cursor-not-allowed bg-white/5 text-muted'
                                        : 'bg-success/15 text-success ring-1 ring-success/30 hover:bg-success/25'
                                  )}
                                >
                                  {isMine ? (
                                    <>
                                      <BadgeCheck size={14} /> Your clip
                                    </>
                                  ) : exhausted || clip.status !== 'available' ? (
                                    <>
                                      <Lock size={14} /> Unavailable
                                    </>
                                  ) : (
                                    <>
                                      <Flame size={14} /> Claim Clip
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </main>
      </PageTransition>
    </div>
  );
}
