import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Clip, Payout, PayoutMethod, Profile, Role, Video } from './types';
import { clipperShare, isPayoutEligible, totalRevenue } from './economics';
import { hashString, mulberry32, pick, randInt } from './hash';
import { makeId } from './id';
import { SEED_IDS, seedClips, seedPayouts, seedProfiles, seedVideos } from './seed';

export interface GeneratedClipDraft {
  title: string;
  kineticCaption: string;
  socialCaptionHashtags: string;
  hookScore: number;
  durationSec: number;
}

interface StoreState {
  profiles: Profile[];
  videos: Video[];
  clips: Clip[];
  payouts: Payout[];
  currentUserId: string | null;
  hydrated: boolean;
  toasts: { id: string; title: string; description?: string; variant: 'success' | 'error' | 'info' }[];

  signIn: (email: string, password: string) => Profile | null;
  signInDemo: (role: Role) => Profile;
  signOut: () => void;
  setRole: (role: Role) => void;
  updateProfile: (id: string, patch: Partial<Profile>) => void;
  completeOnboarding: (id: string, data: Pick<Profile, 'fullName' | 'handle' | 'role' | 'payoutMethod' | 'payoutAddress'>) => void;
  generateClips: (youtubeUrl: string, sprint: boolean) => Clip[] | null;
  claimClip: (clipId: string, clipperId: string) => 'claimed' | 'conflict' | 'pool-exhausted' | 'not-found';
  submitProof: (clipId: string, url: string) => void;
  simulateViews: (clipId: string) => Clip | null;
  requestPayout: (clipId: string, clipperId: string, method: PayoutMethod, addr: string) => 'ok' | 'ineligible' | 'duplicate';
  markPayoutPaid: (payoutId: string) => void;
  resetDemoData: () => void;
  pushToast: (t: { title: string; description?: string; variant?: 'success' | 'error' | 'info' }) => void;
  dismissToast: (id: string) => void;
}

const GEN_TITLES = [
  'The moment everything clicked',
  'Nobody tells you this part',
  'This changed everything for me',
  'The mistake that cost me months',
  'Here is the honest math',
  'Do this before you post again',
  'Why most creators stall at 1K',
  'The 10-minute rule that works',
  'This is your sign to start',
  'Stop scrolling and hear this',
];

const GEN_CAPTIONS = [
  'WAIT FOR IT…',
  'THIS IS THE SECRET',
  'READ THAT AGAIN',
  'IT GETS WORSE FIRST',
  'THEN IT CLICKED',
  'NOBODY SAW THIS COMING',
  'THE NUMBERS DON\'T LIE',
  'SAY IT ONE MORE TIME',
];

const GEN_TAGS = [
  '#shorts #creator #growth',
  '#editing #contentcreator #viral',
  '#storytime #hustle #reels',
  '#tipsandtricks #youtube #shortsfeed',
];

function buildDrafts(url: string): GeneratedClipDraft[] {
  const seed = hashString(url);
  const rng = mulberry32(seed);
  const used = new Set<number>();
  const pickUnique = <T,>(arr: string[]): string => {
    let idx = Math.floor(rng() * arr.length);
    let guard = 0;
    while (used.has(idx) && guard < 50) {
      idx = Math.floor(rng() * arr.length);
      guard++;
    }
    used.add(idx);
    return arr[idx % arr.length];
  };
  return [0, 1, 2].map(() => ({
    title: pickUnique(GEN_TITLES),
    kineticCaption: pickUnique(GEN_CAPTIONS),
    socialCaptionHashtags: pickUnique(GEN_TAGS),
    hookScore: randInt(rng, 88, 99),
    durationSec: randInt(rng, 18, 45),
  }));
}

function seedState() {
  return {
    profiles: seedProfiles(),
    videos: seedVideos(),
    clips: seedClips(),
    payouts: seedPayouts(),
    currentUserId: null as string | null,
  };
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...seedState(),
      hydrated: false,
      toasts: [],

      pushToast: (t) => {
        const id = makeId('toast');
        set((s) => ({
          toasts: [
            ...s.toasts.slice(-3),
            { id, title: t.title, description: t.description, variant: t.variant ?? 'info' },
          ],
        }));
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      signIn: (email, password) => {
        try {
          const norm = email.trim().toLowerCase();
          if (!norm || !password) return null;
          const existing = get().profiles.find((p) => p.email.toLowerCase() === norm);
          if (existing) {
            set({ currentUserId: existing.id });
            return existing;
          }
          const base = norm.split('@')[0].replace(/[^a-z0-9_]/g, '') || 'creator';
          let handle = base.slice(0, 20);
          let n = 1;
          while (get().profiles.some((p) => p.handle === handle)) {
            handle = `${base.slice(0, 18)}${n++}`;
          }
          const profile: Profile = {
            id: makeId('p'),
            email: norm,
            fullName: base.charAt(0).toUpperCase() + base.slice(1),
            handle,
            role: 'clipper',
            payoutMethod: 'upi',
            payoutAddress: norm,
            onboardingDone: false,
            createdAt: new Date().toISOString(),
          };
          set((s) => ({ profiles: [...s.profiles, profile], currentUserId: profile.id }));
          return profile;
        } catch {
          get().pushToast({ title: 'Sign in failed', variant: 'error' });
          return null;
        }
      },

      signInDemo: (role) => {
        const target = role === 'creator' ? SEED_IDS.creatorDemo : SEED_IDS.clipperRohan;
        const profile = get().profiles.find((p) => p.id === target) ?? get().profiles[0];
        set({ currentUserId: profile.id });
        return profile;
      },

      signOut: () => set({ currentUserId: null }),

      setRole: (role) => {
        const uid = get().currentUserId;
        if (!uid) return;
        set((s) => ({
          profiles: s.profiles.map((p) => (p.id === uid ? { ...p, role } : p)),
        }));
      },

      updateProfile: (id, patch) =>
        set((s) => ({
          profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      completeOnboarding: (id, data) =>
        set((s) => ({
          profiles: s.profiles.map((p) =>
            p.id === id ? { ...p, ...data, onboardingDone: true } : p,
          ),
        })),

      generateClips: (youtubeUrl, sprint) => {
        try {
          const state = get();
          const uid = state.currentUserId;
          if (!uid) return null;
          const existing = state.videos.find(
            (v) => v.creatorId === uid && v.youtubeUrl === youtubeUrl,
          );
          if (existing) {
            const dupes = state.clips.filter((c) => c.videoId === existing.id);
            if (dupes.length > 0) return null;
          }

          const drafts = buildDrafts(youtubeUrl);
          const videoId = existing ? existing.id : makeId('v');
          const now = new Date().toISOString();
          const video: Video = existing
            ? existing
            : {
                id: videoId,
                creatorId: uid,
                youtubeUrl,
                title: 'Untitled import',
                thumbnailUrl: `/videos/thumb-${randInt(mulberry32(Date.now()), 1, 8)}.svg`,
                bountyPool: 5000,
                sprintBonusActive: sprint,
                status: 'active',
                createdAt: now,
              };
          // Title from URL hash for determinism
          const rng = mulberry32(hashString(youtubeUrl + 'title'));
          video.title = `Imported video #${randInt(rng, 100, 999)} — ${pick(rng, ['Podcast', 'Vlog', 'Tutorial', 'Interview', 'Stream'])}`;

          const newClips: Clip[] = drafts.map((d, i) => ({
            id: makeId('c'),
            videoId,
            creatorId: uid,
            clipperId: null,
            title: d.title,
            kineticCaption: d.kineticCaption,
            socialCaptionHashtags: d.socialCaptionHashtags,
            hookScore: d.hookScore,
            durationSec: d.durationSec,
            posterUrl: `/clips/poster-${randInt(mulberry32(hashString(youtubeUrl + i)), 1, 6)}.svg`,
            submittedPostUrl: null,
            viewsCount: 0,
            totalRevenue: 0,
            clipperShare: 0,
            status: 'available',
            claimedAt: null,
            verifiedAt: null,
            createdAt: now,
          }));

          set((s) => ({
            videos: existing ? s.videos : [...s.videos, video],
            clips: [...s.clips, ...newClips],
          }));
          return newClips;
        } catch {
          get().pushToast({ title: 'Generation failed. Try again.', variant: 'error' });
          return null;
        }
      },

      claimClip: (clipId, clipperId) => {
        try {
          const state = get();
          const clip = state.clips.find((c) => c.id === clipId);
          if (!clip) return 'not-found';
          if (clip.status !== 'available' || clip.clipperId !== null) return 'conflict';
          const video = state.videos.find((v) => v.id === clip.videoId);
          if (!video) return 'not-found';
          const siblings = state.clips.filter((c) => c.videoId === clip.videoId);
          const remaining =
            video.bountyPool - siblings.reduce((sum, c) => sum + c.clipperShare, 0);
          if (remaining <= 0) return 'pool-exhausted';
          const now = new Date().toISOString();
          set((s) => ({
            clips: s.clips.map((c) =>
              c.id === clipId && c.status === 'available' && c.clipperId === null
                ? { ...c, status: 'claimed', clipperId, claimedAt: now }
                : c,
            ),
          }));
          return 'claimed';
        } catch {
          get().pushToast({ title: 'Claim failed. Try again.', variant: 'error' });
          return 'not-found';
        }
      },

      submitProof: (clipId, url) => {
        set((s) => ({
          clips: s.clips.map((c) =>
            c.id === clipId ? { ...c, submittedPostUrl: url } : c,
          ),
        }));
      },

      simulateViews: (clipId) => {
        try {
          const state = get();
          const clip = state.clips.find((c) => c.id === clipId);
          if (!clip) return null;
          const video = state.videos.find((v) => v.id === clip.videoId);
          const sprint = video?.sprintBonusActive ?? false;
          const views = clip.viewsCount + 25000;
          const now = new Date().toISOString();
          const updated: Clip = {
            ...clip,
            viewsCount: views,
            totalRevenue: totalRevenue(views),
            clipperShare: clipperShare(views, sprint),
            status: 'verified',
            verifiedAt: clip.verifiedAt ?? now,
          };
          set((s) => ({
            clips: s.clips.map((c) => (c.id === clipId ? updated : c)),
          }));
          return updated;
        } catch {
          get().pushToast({ title: 'Simulation failed. Try again.', variant: 'error' });
          return null;
        }
      },

      requestPayout: (clipId, clipperId, method, addr) => {
        try {
          const state = get();
          const clip = state.clips.find((c) => c.id === clipId);
          if (!clip || clip.clipperId !== clipperId) return 'ineligible';
          if (!isPayoutEligible(clip, state.payouts)) return 'ineligible';
          const now = new Date().toISOString();
          const payout: Payout = {
            id: makeId('po'),
            clipperId,
            clipId,
            amount: Math.round(clip.clipperShare),
            currency: 'INR',
            payoutMethod: method,
            payoutAddress: addr,
            status: 'pending',
            requestedAt: now,
            paidAt: null,
          };
          set((s) => ({ payouts: [...s.payouts, payout] }));
          return 'ok';
        } catch {
          get().pushToast({ title: 'Payout request failed.', variant: 'error' });
          return 'ineligible';
        }
      },

      markPayoutPaid: (payoutId) =>
        set((s) => ({
          payouts: s.payouts.map((p) =>
            p.id === payoutId && p.status !== 'paid'
              ? { ...p, status: 'paid', paidAt: new Date().toISOString() }
              : p,
          ),
        })),

      resetDemoData: () =>
        set(() => ({ ...seedState(), currentUserId: null, hydrated: true })),
    }),
    {
      name: 'clipflow-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        profiles: s.profiles,
        videos: s.videos,
        clips: s.clips,
        payouts: s.payouts,
        currentUserId: s.currentUserId,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          try {
            localStorage.removeItem('clipflow-v1');
          } catch {
            /* ignore */
          }
          useStore.setState({ ...seedState(), hydrated: true });
          useStore.getState().pushToast({ title: 'Demo data reset.', variant: 'info' });
          return;
        }
        useStore.setState({ hydrated: true });
        // Basic shape validation: if arrays are missing, reset to seed
        if (!state || !Array.isArray(state.profiles) || state.profiles.length === 0) {
          useStore.setState({ ...seedState(), hydrated: true });
        }
      },
    }
  )
);
