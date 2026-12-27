import type { Clip, Payout } from './types';

export const RPM_INR = 0.05;
export const CLIPPER_SPLIT = 0.6;
export const SPRINT_MULTIPLIER = 1.2;
export const MIN_PAYOUT_INR = 500;
export const MIN_ELIGIBLE_VIEWS = 10000;
export const USD_RATE = 83;

export const totalRevenue = (views: number) => views * RPM_INR;
export const clipperShare = (views: number, sprint: boolean) =>
  totalRevenue(views) * CLIPPER_SPLIT * (sprint ? SPRINT_MULTIPLIER : 1);
export const creatorShare = (views: number, sprint: boolean) =>
  totalRevenue(views) - clipperShare(views, sprint);

export const formatINR = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
export const formatUSD = (n: number) =>
  '$' + (n / USD_RATE).toLocaleString('en-US', { maximumFractionDigits: 0 });

export const formatViews = (n: number) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
};

export const isPayoutEligible = (clip: Clip, payouts: Payout[]): boolean =>
  clip.status === 'verified' &&
  clip.viewsCount >= MIN_ELIGIBLE_VIEWS &&
  clip.clipperShare >= MIN_PAYOUT_INR &&
  !payouts.some((p) => p.clipId === clip.id);

export const bountyRemaining = (pool: number, clips: Clip[]): number =>
  pool - clips.reduce((sum, c) => sum + c.clipperShare, 0);
