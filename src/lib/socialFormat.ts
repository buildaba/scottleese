export type SocialPlatformId =
  | 'instagram'
  | 'linkedin'
  | 'tiktok'
  | 'youtube'
  | 'x'
  | 'newsletter';

export interface SocialChannelRecord {
  id: SocialPlatformId;
  name: string;
  handle: string;
  url: string;
  metricLabel: string;
  followers: number;
  previousFollowers?: number;
  videoCount?: number;
  totalLikes?: number;
  syncMode: 'live' | 'meta_api' | 'store' | 'manual';
  lastSyncedAt?: string;
  lastSyncStatus?: 'ok' | 'manual' | 'pending_link' | 'error';
  lastSyncNote?: string;
}

export interface SocialHighlightVideo {
  id: string;
  platform: 'youtube' | 'instagram';
  title: string;
  url: string;
  views: number;
  viewsText: string;
  likes?: number;
  comments?: number;
  publishedAt?: string;
  thumbnailUrl?: string;
  isShort?: boolean;
}

export interface SocialSnapshot {
  date: string; // YYYY-MM-DD
  totalReach: number;
  byPlatform: Record<SocialPlatformId, number>;
}

export interface SocialTrackerState {
  channels: Record<SocialPlatformId, SocialChannelRecord>;
  youtubeHighlights: SocialHighlightVideo[];
  instagramHighlights?: SocialHighlightVideo[];
  snapshots: SocialSnapshot[];
  lastFullSyncAt?: string;
}

export interface SocialReachSummary {
  totalReach: number;
  totalFormatted: string; // e.g. "417.9K"
  totalPlus: string; // e.g. "417.9K+"
  instagram: string;
  linkedin: string;
  tiktok: string;
  youtube: string;
  x: string;
  newsletter: string;
  channels: SocialChannelRecord[];
  lastFullSyncAt?: string;
}

export const SOCIAL_PLATFORM_ORDER: SocialPlatformId[] = [
  'instagram',
  'linkedin',
  'tiktok',
  'youtube',
  'x',
  'newsletter',
];

export function createDefaultSocialState(): SocialTrackerState {
  const channels: Record<SocialPlatformId, SocialChannelRecord> = {
    instagram: {
      id: 'instagram',
      name: 'Instagram',
      handle: '@thescottleese',
      url: 'https://www.instagram.com/thescottleese',
      metricLabel: 'Followers',
      followers: 227000,
      syncMode: 'meta_api',
      lastSyncStatus: 'pending_link',
      lastSyncNote: 'Auto-syncs once @thescottleese IG is linked to Meta Business Manager',
    },
    linkedin: {
      id: 'linkedin',
      name: 'LinkedIn',
      handle: 'linkedin.com/in/scottleese',
      url: 'https://www.linkedin.com/in/scottleese/',
      metricLabel: 'Followers',
      followers: 136000,
      syncMode: 'manual',
      lastSyncStatus: 'manual',
      lastSyncNote: 'Editable anytime in /admin (updates whole site immediately)',
    },
    tiktok: {
      id: 'tiktok',
      name: 'TikTok',
      handle: '@therealscottleese',
      url: 'https://www.tiktok.com/@therealscottleese',
      metricLabel: 'Followers',
      followers: 34200,
      previousFollowers: 31000,
      videoCount: 757,
      totalLikes: 716900,
      syncMode: 'live',
      lastSyncStatus: 'ok',
      lastSyncNote: 'Auto-syncs live from @therealscottleese',
    },
    youtube: {
      id: 'youtube',
      name: 'YouTube',
      handle: '@thescottleese',
      url: 'https://www.youtube.com/@thescottleese',
      metricLabel: 'Subscribers',
      followers: 8640,
      previousFollowers: 2900,
      videoCount: 720,
      syncMode: 'live',
      lastSyncStatus: 'ok',
      lastSyncNote: 'Auto-syncs live from @thescottleese',
    },
    x: {
      id: 'x',
      name: 'X',
      handle: '@thescottleese',
      url: 'https://x.com/thescottleese',
      metricLabel: 'Followers',
      followers: 7600,
      syncMode: 'manual',
      lastSyncStatus: 'manual',
      lastSyncNote: 'Editable anytime in /admin (updates whole site immediately)',
    },
    newsletter: {
      id: 'newsletter',
      name: 'Newsletter',
      handle: 'The Leese Effect',
      url: '/newsletter',
      metricLabel: 'Subscribers · 20% open',
      followers: 4500,
      syncMode: 'store',
      lastSyncStatus: 'ok',
      lastSyncNote: 'Synced with The Leese Effect base + live site signups',
    },
  };

  return {
    channels,
    youtubeHighlights: [
      {
        id: '0FDeAFcp-WI',
        platform: 'youtube',
        title: 'How to negotiate with these nationalities',
        url: 'https://www.youtube.com/shorts/0FDeAFcp-WI',
        views: 1586774,
        viewsText: '1.59M views',
        publishedAt: '2026-11-24',
        thumbnailUrl: 'https://i.ytimg.com/vi/0FDeAFcp-WI/hqdefault.jpg',
        isShort: true,
      },
    ],
    instagramHighlights: [],
    snapshots: [],
  };
}

export function formatCompactCount(count: number): string {
  const n = Math.max(0, Math.round(count));
  if (n >= 1_000_000) {
    const val = n / 1_000_000;
    const rounded = val >= 10 ? val.toFixed(1) : val.toFixed(2);
    return `${rounded.replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1')}M`;
  }
  if (n >= 100_000) {
    const val = n / 1_000;
    const rounded = Math.round(val * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}K`;
  }
  if (n >= 1_000) {
    const val = n / 1_000;
    const rounded = Math.round(val * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}K`;
  }
  return n.toLocaleString('en-US');
}

export function formatDelta(current: number, previous?: number): string | null {
  if (typeof previous !== 'number' || previous <= 0) return null;
  const diff = current - previous;
  if (diff === 0) return null;
  const sign = diff > 0 ? '+' : '-';
  return `${sign}${formatCompactCount(Math.abs(diff))}`;
}

export function buildSocialReachSummary(state: SocialTrackerState): SocialReachSummary {
  const ordered = SOCIAL_PLATFORM_ORDER.map((id) => state.channels[id]);
  const totalReach = ordered.reduce((sum, ch) => sum + (ch?.followers || 0), 0);
  const totalFormatted = formatCompactCount(totalReach);

  return {
    totalReach,
    totalFormatted,
    totalPlus: `${totalFormatted}+`,
    instagram: formatCompactCount(state.channels.instagram.followers),
    linkedin: formatCompactCount(state.channels.linkedin.followers),
    tiktok: formatCompactCount(state.channels.tiktok.followers),
    youtube: formatCompactCount(state.channels.youtube.followers),
    x: formatCompactCount(state.channels.x.followers),
    newsletter: formatCompactCount(state.channels.newsletter.followers),
    channels: ordered,
    lastFullSyncAt: state.lastFullSyncAt,
  };
}

export const DEFAULT_SOCIAL_SUMMARY: SocialReachSummary = buildSocialReachSummary(
  createDefaultSocialState()
);
