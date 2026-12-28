import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Clapperboard, Sparkles, TrendingUp, Zap } from 'lucide-react';
import ClipFlowLogo from '@/components/ClipFlowLogo';
import Aurora from '@/components/Aurora';
import CursorSpotlight from '@/components/CursorSpotlight';
import PhoneFrame from '@/components/PhoneFrame';
import Odometer from '@/components/Odometer';
import ScrollProgress from '@/components/ScrollProgress';
import PageTransition from '@/components/PageTransition';
import WaitlistButton from '@/components/WaitlistButton';
import LocalLeads from '@/components/LocalLeads';
import { useStore } from '@/lib/store';
import { formatINR } from '@/lib/economics';

const SOCIAL_PROOF = [
  'Rohan earned ₹4,200 last week from 3 clips',
  'Maya\'s podcast hit 1.2M views on Shorts',
  'New clipper payouts settle every 48 hours',
  '"I got 340K views from one claim" — devcuts',
];

const HEADLINE = ['Turn', 'long', 'videos', 'into', 'viral', 'shorts.', 'Split', 'revenue', '60/40.'];

export default function Landing() {
  const { currentUserId, profiles, clips } = useStore();
  const me = profiles.find((p) => p.id === currentUserId);
  const [pillIdx, setPillIdx] = useState(0);
  const [earnings, setEarnings] = useState(2840);

  useEffect(() => {
    const iv = setInterval(() => setPillIdx((i) => (i + 1) % SOCIAL_PROOF.length), 3500);
    const iv2 = setInterval(() => setEarnings((e) => e + Math.floor(Math.random() * 7) + 1), 2400);
    return () => {
      clearInterval(iv);
      clearInterval(iv2);
    };
  }, []);

  if (me) return <Navigate to={me.role === 'creator' ? '/creator' : '/clipper'} replace />;

  const clipCount = clips.length;
  const totalViews = clips.reduce((s, c) => s + c.viewsCount, 0);
  const totalPaid = clips.reduce((s, c) => s + c.clipperShare, 0);

  return (
    <div className="min-h-screen bg-bg">
      <ScrollProgress />
      <CursorSpotlight />

      {/* Sticky navbar */}
      <header className="glass sticky top-0 z-50 border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <ClipFlowLogo size={30} />
          <div className="flex items-center gap-3">
            <Link to="/c/demo" className="hidden min-h-[44px] items-center px-4 text-sm font-semibold text-muted hover:text-text sm:flex">
              See a storefront
            </Link>
            <Link
              to="/sign-in"
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-text transition-transform hover:scale-[1.03] active:scale-[0.97]"
            >
              Start Clipping <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      <PageTransition>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <Aurora />
          <div className="relative z-10 mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-14 lg:grid-cols-2 lg:items-center lg:pt-24">
            <div>
              {/* Rotating social proof pill */}
              <div className="mb-6 flex h-9 items-center overflow-hidden rounded-full border border-border bg-card/80 px-4">
                <Sparkles size={14} className="mr-2 shrink-0 text-metric" />
                <span key={pillIdx} className="animate-pill-fade whitespace-nowrap text-xs font-medium text-muted">
                  {SOCIAL_PROOF[pillIdx]}
                </span>
              </div>

              <h1 className="font-display text-4xl font-extrabold leading-[1.08] text-text sm:text-5xl lg:text-6xl">
                {HEADLINE.map((word, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * i, duration: 0.4 }}
                    className={
                      i >= 6
                        ? 'bg-gradient-to-r from-primary-400 to-metric bg-clip-text text-transparent'
                        : undefined
                    }
                  >
                    {word}{' '}
                  </motion.span>
                ))}
              </h1>

              <p className="mt-5 max-w-lg text-lg text-muted">
                Drop a YouTube link. AI cuts the three most scroll-stopping moments in five
                seconds. A community of clippers distributes them — and keeps 60% of the
                revenue, automatically.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/sign-in"
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-primary px-8 font-semibold text-text glow-primary transition-transform hover:scale-[1.03] active:scale-[0.97]"
                >
                  <Zap size={18} /> Drop Your First Link
                </Link>
                <Link
                  to="/sign-in"
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-card px-8 font-semibold text-text ring-1 ring-border transition-transform hover:scale-[1.03] active:scale-[0.97]"
                >
                  <Clapperboard size={18} /> Earn as a Clipper
                </Link>
              </div>

              <div className="mt-8 flex items-center gap-2 text-xs text-muted">
                <BadgeCheck size={14} className="text-success" />
                No editing skills needed. No invoices. Payouts settle automatically.
              </div>
            </div>

            {/* Floating phone */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <PhoneFrame bob>
                <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-secondary/30 to-metric/30" />
                <div className="absolute inset-0 flex flex-col justify-between p-5">
                  <div className="flex justify-between">
                    <span className="rounded-full bg-black/50 px-3 py-1 font-display text-xs font-bold text-metric backdrop-blur-sm">
                      96/100 hook
                    </span>
                    <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-success backdrop-blur-sm">
                      +{formatINR(earnings)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <span className="block rounded-lg bg-black/70 px-3 py-2 text-center font-display text-lg font-extrabold uppercase text-text animate-caption-in" key={earnings % 3}>
                      WAIT FOR IT…
                    </span>
                    <span className="block rounded-lg bg-black/70 px-3 py-2 text-center font-display text-sm font-extrabold uppercase text-metric">
                      THIS IS THE SECRET
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-2/3 rounded-full bg-primary" />
                  </div>
                </div>
              </PhoneFrame>

              {/* Earnings ticker card */}
              <div className="glass absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl border border-border px-4 py-2.5 shadow-xl max-sm:top-4 max-sm:bottom-auto">
                <TrendingUp size={16} className="text-success" />
                <span className="text-xs text-muted">Clipper earnings today</span>
                <span className="font-display text-sm font-bold text-success">
                  <Odometer value={earnings} format={formatINR} />
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-y border-border bg-card/50">
          <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-border px-4 py-10">
            {[
              { label: 'Clips cut', value: clipCount + 4128 },
              { label: 'Views driven', value: totalViews + 9_840_000 },
              { label: 'Paid to clippers', value: Math.round(totalPaid) + 2_418_000 },
            ].map((s) => (
              <div key={s.label} className="px-2 text-center sm:px-6">
                <p className="font-display text-2xl font-extrabold text-text sm:text-4xl">
                  <Odometer value={s.value} format={(n) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)} />
                </p>
                <p className="mt-1 text-xs text-muted sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-center font-display text-3xl font-extrabold text-text sm:text-4xl">
            Three steps. Five seconds.
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: Clapperboard, title: 'Drop a link', body: 'Paste any YouTube video. ClipFlow fetches it and reads the room.' },
              { icon: Sparkles, title: 'AI cuts 3 clips', body: 'Hook scoring picks the moments people rewind. Every clip ships in 9:16 with kinetic captions.' },
              { icon: TrendingUp, title: 'Clippers distribute', body: 'The community posts clips across Shorts and Reels. Revenue splits 60/40, automatically.' },
            ].map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
                  <s.icon size={22} className="text-primary-400" />
                </div>
                <p className="mt-4 font-display text-xs font-bold uppercase tracking-widest text-metric">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 text-xl font-bold text-text">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Dual-role bento */}
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 to-transparent p-8">
              <p className="font-display text-sm font-bold uppercase tracking-widest text-primary-400">For creators</p>
              <h3 className="mt-2 text-2xl font-bold text-text">Your back catalog is a goldmine.</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Every long video you've ever uploaded gets a second life on short-form. Fund
                the cut with a bounty pool, keep 40% of everything your clips earn, and watch
                the storefront fill up.
              </p>
              <Link to="/sign-in" className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary-300 hover:text-primary-400">
                Import a video <ArrowRight size={16} />
              </Link>
            </div>
            <div className="rounded-2xl border border-metric/25 bg-gradient-to-br from-metric/15 to-transparent p-8">
              <p className="font-display text-sm font-bold uppercase tracking-widest text-metric">For clippers</p>
              <h3 className="mt-2 text-2xl font-bold text-text">Claim clips. Post them. Get paid.</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                No filming, no editing. Claim from the marketplace, post to your feed, and keep
                60% of every rupee your post earns — verified automatically, paid out on tap.
              </p>
              <Link to="/sign-in" className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-metric hover:text-cyan-300">
                Open the marketplace <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* How to use this free tool */}
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="mb-4 flex items-center justify-center gap-2">
            <span className="rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-xs font-semibold text-warning">
              Preview Demo — simulated payouts
            </span>
          </div>
          <h2 className="text-center font-display text-3xl font-extrabold text-text sm:text-4xl">
            How to use this free tool
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted">
            Everything below works right now in your browser — no signup friction, no real money involved.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Zap,
                title: 'Sign in with one click',
                body: 'Use the 1-Click Demo buttons on the sign-in screen — Creator or Clipper. No email, no password, no waiting.',
              },
              {
                icon: Clapperboard,
                title: 'Generate or claim clips',
                body: 'Creators paste a YouTube link and get 3 captioned 9:16 clips. Clippers claim clips from the marketplace to distribute.',
              },
              {
                icon: TrendingUp,
                title: 'Simulate views, test payouts',
                body: 'Use the +25K Views test button to verify a clip, then run the full withdraw flow. Nothing real moves — that is the point.',
              },
            ].map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: i * 0.1 }}
                className="relative rounded-2xl border border-border bg-card p-6"
              >
                <span className="absolute right-5 top-5 font-display text-4xl font-extrabold text-white/5">
                  {i + 1}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-metric/15 ring-1 ring-metric/30">
                  <s.icon size={22} className="text-metric" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-text">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer CTA */}
        <section className="relative overflow-hidden border-t border-border">
          <Aurora />
          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-20 text-center">
            <h2 className="font-display text-3xl font-extrabold text-text sm:text-5xl">
              Your next viral clip is already filmed.
            </h2>
            <p className="max-w-xl text-muted">
              It's sitting in a long video on your channel — or in the marketplace waiting for
              your claim. Cut it loose.
            </p>
            <Link
              to="/sign-in"
              className="flex min-h-[52px] items-center gap-2 rounded-xl bg-primary px-10 font-semibold text-text glow-primary transition-transform hover:scale-[1.03] active:scale-[0.97]"
            >
              <Zap size={18} /> Start Clipping Free
            </Link>
            <WaitlistButton className="flex min-h-[52px] items-center gap-2 rounded-xl bg-card px-8 font-semibold text-text ring-1 ring-border transition-transform hover:scale-[1.03] active:scale-[0.97]" />
          </div>
        </section>
      </PageTransition>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
          <ClipFlowLogo size={24} />
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <span className="rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-warning">
              Preview Demo — simulated payouts
            </span>
            <WaitlistButton label="Join Waitlist" className="flex min-h-[44px] items-center gap-2 rounded-xl bg-card px-4 py-2 text-xs font-semibold text-text ring-1 ring-border hover:text-text" />
            <LocalLeads className="min-h-[44px] rounded-lg px-3 py-2 text-[11px] font-medium text-muted/70 underline-offset-4 hover:text-muted hover:underline" label="View Local Leads" />
          </div>
          <p className="text-xs text-muted">© 2025 ClipFlow · Simulated demo — no real payments.</p>
        </div>
      </footer>
    </div>
  );
}
