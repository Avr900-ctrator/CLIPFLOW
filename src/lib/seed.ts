import type { Clip, Payout, Profile, Video } from './types';
import { clipperShare, totalRevenue } from './economics';

export const SEED_IDS = {
  creatorDemo: 'p_creator_demo',
  creatorMaya: 'p_creator_maya',
  clipperRohan: 'p_clipper_rohan',
  clipperAnanya: 'p_clipper_ananya',
  clipperDev: 'p_clipper_dev',
} as const;

const createdAt = '2025-01-01T00:00:00.000Z';

export function seedProfiles(): Profile[] {
  return [
    {
      id: SEED_IDS.creatorDemo,
      email: 'creator@clipflow.app',
      fullName: 'Demo Creator',
      handle: 'demo',
      role: 'creator',
      payoutMethod: 'upi',
      payoutAddress: 'demo@upi',
      onboardingDone: true,
      createdAt,
    },
    {
      id: SEED_IDS.creatorMaya,
      email: 'maya@clipflow.app',
      fullName: 'Maya Kapoor',
      handle: 'mayacuts',
      role: 'creator',
      payoutMethod: 'global',
      payoutAddress: 'maya@paypal.me',
      onboardingDone: true,
      createdAt,
    },
    {
      id: SEED_IDS.clipperRohan,
      email: 'clipper@clipflow.app',
      fullName: 'Rohan Verma',
      handle: 'rohanclips',
      role: 'clipper',
      payoutMethod: 'upi',
      payoutAddress: 'rohan@upi',
      onboardingDone: true,
      createdAt,
    },
    {
      id: SEED_IDS.clipperAnanya,
      email: 'ananya@clipflow.app',
      fullName: 'Ananya Singh',
      handle: 'ananyaedits',
      role: 'clipper',
      payoutMethod: 'upi',
      payoutAddress: 'ananya@upi',
      onboardingDone: true,
      createdAt,
    },
    {
      id: SEED_IDS.clipperDev,
      email: 'dev@clipflow.app',
      fullName: 'Dev Patel',
      handle: 'devcuts',
      role: 'clipper',
      payoutMethod: 'global',
      payoutAddress: 'dev@paypal.me',
      onboardingDone: true,
      createdAt,
    },
  ];
}

interface VideoSeed {
  id: string;
  creatorId: string;
  youtubeUrl: string;
  title: string;
  thumb: number;
  sprint?: boolean;
}

const videoSeeds: VideoSeed[] = [
  { id: 'v_demo_1', creatorId: SEED_IDS.creatorDemo, youtubeUrl: 'https://youtube.com/watch?v=demoVid01', title: 'How I Grew to 100K Subs in 90 Days', thumb: 1, sprint: true },
  { id: 'v_demo_2', creatorId: SEED_IDS.creatorDemo, youtubeUrl: 'https://youtube.com/watch?v=demoVid02', title: '5 Editing Tricks That Print Views', thumb: 2 },
  { id: 'v_demo_3', creatorId: SEED_IDS.creatorDemo, youtubeUrl: 'https://youtube.com/watch?v=demoVid03', title: 'The Upload Schedule Nobody Talks About', thumb: 3 },
  { id: 'v_demo_4', creatorId: SEED_IDS.creatorDemo, youtubeUrl: 'https://youtube.com/watch?v=demoVid04', title: 'Why Your First 3 Seconds Are Killing You', thumb: 4 },
  { id: 'v_maya_1', creatorId: SEED_IDS.creatorMaya, youtubeUrl: 'https://youtube.com/watch?v=demoVid05', title: 'The Cold Email That Changed Everything', thumb: 5 },
  { id: 'v_maya_2', creatorId: SEED_IDS.creatorMaya, youtubeUrl: 'https://youtube.com/watch?v=demoVid06', title: 'I Studied 40 Viral Shorts. Here Is the Pattern.', thumb: 6 },
  { id: 'v_maya_3', creatorId: SEED_IDS.creatorMaya, youtubeUrl: 'https://youtube.com/watch?v=demoVid07', title: 'Freelancing Mistakes That Cost Me 2 Years', thumb: 7 },
  { id: 'v_maya_4', creatorId: SEED_IDS.creatorMaya, youtubeUrl: 'https://youtube.com/watch?v=demoVid08', title: 'Scaling a Studio From One Laptop to Ten Editors', thumb: 8 },
];

export function seedVideos(): Video[] {
  return videoSeeds.map((v, i) => ({
    id: v.id,
    creatorId: v.creatorId,
    youtubeUrl: v.youtubeUrl,
    title: v.title,
    thumbnailUrl: `/videos/thumb-${v.thumb}.svg`,
    bountyPool: 5000,
    sprintBonusActive: Boolean(v.sprint),
    status: 'active',
    createdAt: new Date(Date.parse(createdAt) + i * 86_400_000).toISOString(),
  }));
}

const HOOK_TITLES = [
  'The moment everything clicked',
  'Nobody tells you this part',
  'This changed my workflow forever',
  'The mistake that cost me everything',
  'Here is the honest math',
  'Do this before you post again',
  'Why 99% of creators quit here',
  'The 10-minute rule that works',
];

const KINETIC_CAPTIONS = [
  'WAIT FOR IT…',
  'THIS IS THE SECRET',
  'READ THAT AGAIN',
  'IT GETS WORSE',
  'THEN IT CLICKED',
  'NOBODY SAW THIS',
  'THE NUMBERS DON\'T LIE',
  'ONE MORE TIME',
];

const HASHTAGS = [
  '#shorts #creator #growth',
  '#editing #contentcreator #viral',
  '#storytime #hustle #reels',
  '#tipsandtricks #youtube #creatoreconomy',
];

interface ClipSeedSpec {
  videoIdx: number;
  clipIdx: number;
  status: 'available' | 'claimed' | 'verified';
}

const clipSpecs: ClipSeedSpec[] = [];
let avail = 0;
for (let v = 0; v < 8; v++) {
  for (let c = 0; c < 3; c++) {
    let status: ClipSeedSpec['status'] = 'available';
    const slot = v * 3 + c;
    if (slot >= 12 && slot < 20) status = 'claimed';
    else if (slot >= 20) status = 'verified';
    else avail++;
    clipSpecs.push({ videoIdx: v, clipIdx: c, status });
  }
}

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString();

export function seedClips(): Clip[] {
  const out: Clip[] = [];
  let claimedN = 0;
  let verifiedN = 0;
  for (const spec of clipSpecs) {
    const video = videoSeeds[spec.videoIdx];
    const vIdx = spec.videoIdx + 1;
    const cIdx = spec.clipIdx + 1;
    const id = `c_v${vIdx}_${cIdx}`;
    const hookScore = 88 + ((spec.videoIdx * 3 + spec.clipIdx) % 12);
    const durationSec = 18 + ((spec.videoIdx * 7 + spec.clipIdx * 5) % 28);
    const sprint = Boolean(video.sprint);

    let clipperId: string | null = null;
    let viewsCount = 0;
    let claimedAt: string | null = null;
    let verifiedAt: string | null = null;
    let submittedPostUrl: string | null = null;

    if (spec.status === 'claimed') {
      clipperId = SEED_IDS.clipperRohan;
      viewsCount = 2000 + claimedN * 875;
      claimedAt = daysAgo(1 + (claimedN % 5));
      submittedPostUrl = `https://instagram.com/reel/seedR${claimedN + 1}`;
      claimedN++;
    } else if (spec.status === 'verified') {
      clipperId = SEED_IDS.clipperRohan;
      viewsCount = [18000, 34000, 78000, 180000][verifiedN % 4];
      claimedAt = daysAgo(6 - verifiedN);
      verifiedAt = daysAgo(1 + verifiedN);
      submittedPostUrl = `https://instagram.com/reel/seedV${verifiedN + 1}`;
      verifiedN++;
    }

    const revenue = totalRevenue(viewsCount);
    const share = clipperShare(viewsCount, sprint);

    out.push({
      id,
      videoId: video.id,
      creatorId: video.creatorId,
      clipperId,
      title: HOOK_TITLES[(spec.videoIdx + spec.clipIdx) % HOOK_TITLES.length],
      kineticCaption: KINETIC_CAPTIONS[(spec.videoIdx * 2 + spec.clipIdx) % KINETIC_CAPTIONS.length],
      socialCaptionHashtags: HASHTAGS[(spec.videoIdx + spec.clipIdx) % HASHTAGS.length],
      hookScore,
      durationSec,
      posterUrl: `/clips/poster-${((vIdx - 1) % 6) + 1}.svg`,
      submittedPostUrl,
      viewsCount,
      totalRevenue: revenue,
      clipperShare: share,
      status: spec.status,
      claimedAt,
      verifiedAt,
      createdAt: daysAgo(8 + spec.videoIdx),
    });
  }
  return out;
}

export function seedPayouts(): Payout[] {
  // Verified seed clips: c_v7_3 (18K views), c_v8_1 (34K), c_v8_2 (78K), c_v8_3 (180K).
  // Payout rows cover only c_v8_2 and c_v8_3, leaving two clips fully eligible.
  const mk = (
    n: number,
    clipId: string,
    amount: number,
    status: Payout['status'],
    method: Payout['payoutMethod'] = 'upi',
    address = 'rohan@upi',
    daysBack: number = 4,
  ): Payout => ({
    id: `po_seed_${n}`,
    clipperId: SEED_IDS.clipperRohan,
    clipId,
    amount,
    currency: 'INR',
    payoutMethod: method,
    payoutAddress: address,
    status,
    requestedAt: daysAgo(daysBack),
    paidAt: status === 'paid' ? daysAgo(daysBack - 1) : null,
  });

  return [
    mk(1, 'c_v8_2', 2340, 'paid', 'upi', 'rohan@upi', 12),
    mk(2, 'c_v8_3', 5400, 'paid', 'upi', 'rohan@upi', 10),
    mk(3, 'c_v8_2', 2340, 'processing', 'upi', 'rohan@upi', 5),
    mk(4, 'c_v8_3', 5400, 'processing', 'global', 'rohan@paypal.me', 4),
    mk(5, 'c_v8_2', 2340, 'pending', 'upi', 'rohan@upi', 2),
    mk(6, 'c_v8_3', 5400, 'pending', 'upi', 'rohan@upi', 1),
  ];
}
