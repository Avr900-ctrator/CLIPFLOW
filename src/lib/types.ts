export type Role = 'creator' | 'clipper';
export type PayoutMethod = 'upi' | 'global';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  handle: string;
  role: Role;
  payoutMethod: PayoutMethod;
  payoutAddress: string;
  onboardingDone: boolean;
  createdAt: string;
}

export interface Video {
  id: string;
  creatorId: string;
  youtubeUrl: string;
  title: string;
  thumbnailUrl: string;
  bountyPool: number;
  sprintBonusActive: boolean;
  status: 'active' | 'paused' | 'archived';
  createdAt: string;
}

export interface Clip {
  id: string;
  videoId: string;
  creatorId: string;
  clipperId: string | null;
  title: string;
  kineticCaption: string;
  socialCaptionHashtags: string;
  hookScore: number;
  durationSec: number;
  posterUrl: string;
  submittedPostUrl: string | null;
  viewsCount: number;
  totalRevenue: number;
  clipperShare: number;
  status: 'available' | 'claimed' | 'verified';
  claimedAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

export interface Payout {
  id: string;
  clipperId: string;
  clipId: string;
  amount: number;
  currency: 'INR' | 'USD';
  payoutMethod: PayoutMethod;
  payoutAddress: string;
  status: 'pending' | 'processing' | 'paid';
  requestedAt: string;
  paidAt: string | null;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}
