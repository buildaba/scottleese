import { readStore, writeStore } from '@/lib/store';
import {
  buildSocialReachSummary,
  createDefaultSocialState,
  formatCompactCount,
  SOCIAL_PLATFORM_ORDER,
  type SocialHighlightVideo,
  type SocialPlatformId,
  type SocialReachSummary,
  type SocialTrackerState,
} from '@/lib/socialFormat';

const YOUTUBE_HANDLE = 'thescottleese';
const YOUTUBE_CHANNEL_ID = 'UCUfjw8HBZ9vuld9fejhdyFw';
const TIKTOK_HANDLE = 'therealscottleese';

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function parseCompactNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '').toLowerCase();
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*(thousand|million|billion|[kmb])?/i);
  if (!match) return null;
  const num = parseFloat(match[1]);
  if (Number.isNaN(num)) return null;
  const suffix = (match[2] || '').toLowerCase();
  if (suffix === 'b' || suffix === 'billion') return Math.round(num * 1_000_000_000);
  if (suffix === 'm' || suffix === 'million') return Math.round(num * 1_000_000);
  if (suffix === 'k' || suffix === 'thousand') return Math.round(num * 1_000);
  return Math.round(num);
}

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function mergeSocialState(existing?: SocialTrackerState): SocialTrackerState {
  const defaults = createDefaultSocialState();
  if (!existing) return defaults;

  const channels = { ...defaults.channels };
  for (const id of SOCIAL_PLATFORM_ORDER) {
    if (existing.channels?.[id]) {
      channels[id] = {
        ...defaults.channels[id],
        ...existing.channels[id],
      };
    }
  }

  return {
    channels,
    youtubeHighlights:
      existing.youtubeHighlights && existing.youtubeHighlights.length > 0
        ? existing.youtubeHighlights
        : defaults.youtubeHighlights,
    instagramHighlights: Array.isArray(existing.instagramHighlights)
      ? existing.instagramHighlights
      : [],
    snapshots: Array.isArray(existing.snapshots) ? existing.snapshots : [],
    lastFullSyncAt: existing.lastFullSyncAt,
  };
}

export function getStoredSocialState(): SocialTrackerState {
  const store = readStore();
  const state = mergeSocialState(store.socialTracker);

  // Keep Newsletter synced with live store subscribers if they grew past base
  const liveSiteSubs = store.subscribers?.length || 0;
  if (state.channels.newsletter.syncMode === 'store' && liveSiteSubs > 0) {
    const baseline = Math.max(4500, state.channels.newsletter.followers);
    // Only reflect live additions if never manually bumped above 4500 + liveSiteSubs
    if (state.channels.newsletter.followers === 4500) {
      state.channels.newsletter = {
        ...state.channels.newsletter,
        followers: baseline + liveSiteSubs,
      };
    }
  }

  return state;
}

export function getLiveSocialReach(): SocialReachSummary {
  return buildSocialReachSummary(getStoredSocialState());
}

async function fetchWithTimeout(url: string, timeoutMs = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      cache: 'no-store',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

interface YouTubeSyncResult {
  ok: boolean;
  followers?: number;
  videoCount?: number;
  highlights?: SocialHighlightVideo[];
  note: string;
}

async function syncYouTubeLive(): Promise<YouTubeSyncResult> {
  try {
    const [channelRes, shortsRes, rssRes] = await Promise.allSettled([
      fetchWithTimeout(`https://www.youtube.com/@${YOUTUBE_HANDLE}`),
      fetchWithTimeout(`https://www.youtube.com/@${YOUTUBE_HANDLE}/shorts`),
      fetchWithTimeout(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`),
    ]);

    let followers: number | undefined;
    let videoCount: number | undefined;

    if (channelRes.status === 'fulfilled' && channelRes.value.ok) {
      const html = await channelRes.value.text();
      const initMatch = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
      if (initMatch) {
        try {
          const data = JSON.parse(initMatch[1]);
          const rows =
            data?.header?.pageHeaderRenderer?.content?.pageHeaderViewModel?.metadata
              ?.contentMetadataViewModel?.metadataRows || [];
          for (const row of rows) {
            for (const part of row?.metadataParts || []) {
              const label = String(part?.accessibilityLabel || part?.text?.content || '');
              const subMatch = label.match(
                /(\d+(?:\.\d+)?(?:\s*(?:thousand|million|[km]))?)\s*subscribers/i
              );
              if (subMatch) {
                const parsed = parseCompactNumber(subMatch[1]);
                if (parsed && parsed > 0) followers = parsed;
              }
              const vidMatch = label.match(/(\d[\d,]*)\s*videos/i);
              if (vidMatch) {
                const parsedVids = parseInt(vidMatch[1].replace(/,/g, ''), 10);
                if (!Number.isNaN(parsedVids) && parsedVids > 0) videoCount = parsedVids;
              }
            }
          }
        } catch {
          // fallback regex below
        }
      }

      if (!followers) {
        const fallback = html.match(
          /"accessibilityLabel":"(\d+(?:\.\d+)?\s*(?:thousand|million|[KM])?)\s+subscribers/i
        );
        if (fallback) {
          const parsed = parseCompactNumber(fallback[1]);
          if (parsed && parsed > 0) followers = parsed;
        }
      }
    }

    const byId = new Map<string, SocialHighlightVideo>();

    // Parse Shorts tab (catches viral hits like the 1.5M+ negotiation Short even past RSS window)
    if (shortsRes.status === 'fulfilled' && shortsRes.value.ok) {
      const html = await shortsRes.value.text();
      const initMatch = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
      if (initMatch) {
        const str = initMatch[1];
        const shortRegex =
          /"entityId":"shorts-shelf-item-([A-Za-z0-9_-]{11})"[\s\S]*?"accessibilityText":"([^"]+)"/g;
        let m: RegExpExecArray | null;
        while ((m = shortRegex.exec(str)) !== null) {
          const id = m[1];
          const acc = decodeHtmlEntities(m[2]);
          const viewMatch = acc.match(
            /,\s*(\d+(?:\.\d+)?(?:\s*(?:thousand|million|[KM]))?)\s+views/i
          );
          const views = viewMatch ? parseCompactNumber(viewMatch[1]) || 0 : 0;
          const title = acc
            .replace(/,\s*\d+(?:\.\d+)?(?:\s*(?:thousand|million|[KM]))?\s+views.*$/i, '')
            .trim();
          if (id && title) {
            byId.set(id, {
              id,
              platform: 'youtube',
              title,
              url: `https://www.youtube.com/shorts/${id}`,
              views,
              viewsText: `${formatCompactCount(views)} views`,
              thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
              isShort: true,
            });
          }
        }
      }
    }

    // Parse RSS feed (exact live view counts + publish dates for latest 15 uploads)
    if (rssRes.status === 'fulfilled' && rssRes.value.ok) {
      const xml = await rssRes.value.text();
      const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
      let m: RegExpExecArray | null;
      while ((m = entryRegex.exec(xml)) !== null) {
        const entry = m[1];
        const id = entry.match(/<yt:videoId>([^<]+)</)?.[1];
        const title = decodeHtmlEntities(entry.match(/<title>([^<]+)</)?.[1] || '');
        const publishedAt = entry.match(/<published>([^<]+)</)?.[1]?.slice(0, 10);
        const views = Number(entry.match(/views="(\d+)"/)?.[1] || 0);
        if (!id || !title) continue;

        const existing = byId.get(id);
        const bestViews = Math.max(views, existing?.views || 0);
        byId.set(id, {
          id,
          platform: 'youtube',
          title,
          url: existing?.isShort
            ? `https://www.youtube.com/shorts/${id}`
            : `https://www.youtube.com/watch?v=${id}`,
          views: bestViews,
          viewsText: `${formatCompactCount(bestViews)} views`,
          publishedAt: publishedAt || existing?.publishedAt,
          thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          isShort: existing?.isShort ?? true,
        });
      }
    }

    const highlights = Array.from(byId.values())
      .sort((a, b) => b.views - a.views)
      .slice(0, 12);

    if (followers) {
      return {
        ok: true,
        followers,
        videoCount,
        highlights: highlights.length > 0 ? highlights : undefined,
        note: `Live from @${YOUTUBE_HANDLE}${videoCount ? ` · ${videoCount} videos` : ''}`,
      };
    }

    return {
      ok: false,
      highlights: highlights.length > 0 ? highlights : undefined,
      note: 'YouTube page loaded without subscriber count; kept last verified value',
    };
  } catch (err) {
    return {
      ok: false,
      note: `YouTube sync error: ${err instanceof Error ? err.message : 'network timeout'}`,
    };
  }
}

interface TikTokSyncResult {
  ok: boolean;
  followers?: number;
  totalLikes?: number;
  videoCount?: number;
  note: string;
}

async function syncTikTokLive(): Promise<TikTokSyncResult> {
  try {
    const res = await fetchWithTimeout(`https://www.tiktok.com/@${TIKTOK_HANDLE}`);
    if (!res.ok) {
      return { ok: false, note: `TikTok returned HTTP ${res.status}; kept last verified value` };
    }
    const html = await res.text();
    const match = html.match(
      /"stats":\{"followerCount":(\d+),"followingCount":(\d+),"heart":(\d+),"heartCount":(\d+),"videoCount":(\d+)/
    );
    if (!match) {
      return {
        ok: false,
        note: 'TikTok rate-limited public HTML; kept last verified value',
      };
    }
    const followers = parseInt(match[1], 10);
    const totalLikes = parseInt(match[3], 10);
    const videoCount = parseInt(match[5], 10);
    if (Number.isNaN(followers) || followers <= 0) {
      return { ok: false, note: 'TikTok returned empty follower count' };
    }
    return {
      ok: true,
      followers,
      totalLikes: Number.isNaN(totalLikes) ? undefined : totalLikes,
      videoCount: Number.isNaN(videoCount) ? undefined : videoCount,
      note: `Live from @${TIKTOK_HANDLE} · ${formatCompactCount(totalLikes)} likes`,
    };
  } catch (err) {
    return {
      ok: false,
      note: `TikTok sync error: ${err instanceof Error ? err.message : 'network timeout'}`,
    };
  }
}

interface InstagramSyncResult {
  ok: boolean;
  pendingLink?: boolean;
  followers?: number;
  videoCount?: number;
  highlights?: SocialHighlightVideo[];
  note: string;
}

interface IgMediaItem {
  id: string;
  caption?: string;
  media_type?: string;
  media_product_type?: string;
  permalink?: string;
  thumbnail_url?: string;
  media_url?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
}

async function fetchIgMediaViews(mediaId: string, token: string): Promise<number> {
  // Meta Graph API v21+ uses `views` (unified Reels/video metric), with fallback to `plays` / `reach`
  for (const metric of ['views', 'plays', 'reach']) {
    try {
      const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(mediaId)}/insights?metric=${metric}&access_token=${encodeURIComponent(token)}`;
      const res = await fetchWithTimeout(url, 6000);
      if (!res.ok) continue;
      const json = (await res.json().catch(() => ({}))) as {
        data?: Array<{ values?: Array<{ value?: number }> }>;
      };
      const val = json.data?.[0]?.values?.[0]?.value;
      if (typeof val === 'number' && val > 0) return val;
    } catch {
      // try next metric
    }
  }
  return 0;
}

function cleanCaptionTitle(caption?: string, fallback = 'Instagram Reel'): string {
  if (!caption) return fallback;
  const firstLine = caption
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0 && !l.startsWith('#'));
  const raw = (firstLine || caption).replace(/\s+/g, ' ').trim();
  if (!raw) return fallback;
  return raw.length > 110 ? `${raw.slice(0, 107).trim()}...` : raw;
}

async function syncInstagramViaMeta(): Promise<InstagramSyncResult> {
  const token = process.env.META_ACCESS_TOKEN;
  if (!token) {
    return {
      ok: false,
      pendingLink: true,
      note: 'Connect @thescottleese IG to Meta Business Manager to enable live sync',
    };
  }

  try {
    const url = `https://graph.facebook.com/v21.0/me/accounts?fields=name,instagram_business_account{id,username,followers_count,media_count}&access_token=${encodeURIComponent(token)}`;
    const res = await fetchWithTimeout(url, 8000);
    const json = (await res.json().catch(() => ({}))) as {
      data?: Array<{
        name?: string;
        instagram_business_account?: {
          id?: string;
          username?: string;
          followers_count?: number;
          media_count?: number;
        };
      }>;
    };

    const pages = Array.isArray(json.data) ? json.data : [];
    const igPage =
      pages.find(
        (p) => p.instagram_business_account?.username?.toLowerCase() === 'thescottleese'
      ) || pages.find((p) => Boolean(p.instagram_business_account?.followers_count));

    const ig = igPage?.instagram_business_account;
    if (ig && ig.id && typeof ig.followers_count === 'number' && ig.followers_count > 0) {
      let highlights: SocialHighlightVideo[] | undefined;
      try {
        const mediaUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(ig.id)}/media?fields=id,caption,media_type,media_product_type,permalink,thumbnail_url,media_url,timestamp,like_count,comments_count&limit=25&access_token=${encodeURIComponent(token)}`;
        const mediaRes = await fetchWithTimeout(mediaUrl, 8000);
        if (mediaRes.ok) {
          const mediaJson = (await mediaRes.json().catch(() => ({}))) as {
            data?: IgMediaItem[];
          };
          const items = Array.isArray(mediaJson.data) ? mediaJson.data : [];
          const videoItems = items
            .filter(
              (m) =>
                m.media_type === 'VIDEO' ||
                m.media_product_type === 'REELS' ||
                m.media_type === 'CAROUSEL_ALBUM'
            )
            .slice(0, 12);

          const enriched = await Promise.all(
            videoItems.map(async (item): Promise<SocialHighlightVideo> => {
              const isReel =
                item.media_type === 'VIDEO' || item.media_product_type === 'REELS';
              const views = isReel ? await fetchIgMediaViews(item.id, token) : 0;
              const likes = typeof item.like_count === 'number' ? item.like_count : 0;
              const comments = typeof item.comments_count === 'number' ? item.comments_count : 0;
              return {
                id: item.id,
                platform: 'instagram',
                title: cleanCaptionTitle(
                  item.caption,
                  isReel ? 'Instagram Reel' : 'Instagram Post'
                ),
                url: item.permalink || 'https://www.instagram.com/thescottleese',
                views,
                viewsText:
                  views > 0
                    ? `${formatCompactCount(views)} views`
                    : `${formatCompactCount(likes)} likes`,
                likes,
                comments,
                publishedAt: item.timestamp?.slice(0, 10),
                thumbnailUrl: item.thumbnail_url || item.media_url,
                isShort: isReel,
              };
            })
          );

          highlights = enriched
            .sort((a, b) => (b.views || b.likes || 0) - (a.views || a.likes || 0))
            .slice(0, 12);
        }
      } catch {
        // Non-fatal; follower count still syncs cleanly
      }

      return {
        ok: true,
        followers: ig.followers_count,
        videoCount: ig.media_count,
        highlights,
        note: `Live via Meta Graph API (@${ig.username || 'thescottleese'})${
          highlights && highlights.length > 0 ? ` · ${highlights.length} Reels tracked` : ''
        }`,
      };
    }

    return {
      ok: false,
      pendingLink: true,
      note: 'Awaiting @thescottleese Instagram link in Meta Business Manager',
    };
  } catch (err) {
    return {
      ok: false,
      note: `Meta Graph check error: ${err instanceof Error ? err.message : 'timeout'}`,
    };
  }
}

function recordDailySnapshot(state: SocialTrackerState): void {
  const today = new Date().toISOString().slice(0, 10);
  const byPlatform = {} as Record<SocialPlatformId, number>;
  let totalReach = 0;
  for (const id of SOCIAL_PLATFORM_ORDER) {
    const val = state.channels[id]?.followers || 0;
    byPlatform[id] = val;
    totalReach += val;
  }

  const next = state.snapshots.filter((s) => s.date !== today);
  next.unshift({ date: today, totalReach, byPlatform });
  state.snapshots = next.slice(0, 90);
}

export async function syncAllSocialChannels(): Promise<{
  state: SocialTrackerState;
  summary: SocialReachSummary;
  results: Record<'youtube' | 'tiktok' | 'instagram', { ok: boolean; note: string }>;
}> {
  const store = readStore();
  const state = mergeSocialState(store.socialTracker);
  const nowIso = new Date().toISOString();

  const [yt, tt, ig] = await Promise.all([
    syncYouTubeLive(),
    syncTikTokLive(),
    syncInstagramViaMeta(),
  ]);

  if (yt.ok && yt.followers) {
    const prev = state.channels.youtube.followers;
    state.channels.youtube = {
      ...state.channels.youtube,
      previousFollowers:
        prev !== yt.followers ? prev : state.channels.youtube.previousFollowers,
      followers: yt.followers,
      videoCount: yt.videoCount ?? state.channels.youtube.videoCount,
      lastSyncedAt: nowIso,
      lastSyncStatus: 'ok',
      lastSyncNote: yt.note,
    };
  } else {
    state.channels.youtube = {
      ...state.channels.youtube,
      lastSyncStatus: 'error',
      lastSyncNote: yt.note,
    };
  }

  if (yt.highlights && yt.highlights.length > 0) {
    state.youtubeHighlights = yt.highlights;
  }

  if (tt.ok && tt.followers) {
    const prev = state.channels.tiktok.followers;
    state.channels.tiktok = {
      ...state.channels.tiktok,
      previousFollowers:
        prev !== tt.followers ? prev : state.channels.tiktok.previousFollowers,
      followers: tt.followers,
      totalLikes: tt.totalLikes ?? state.channels.tiktok.totalLikes,
      videoCount: tt.videoCount ?? state.channels.tiktok.videoCount,
      lastSyncedAt: nowIso,
      lastSyncStatus: 'ok',
      lastSyncNote: tt.note,
    };
  } else {
    state.channels.tiktok = {
      ...state.channels.tiktok,
      lastSyncStatus: 'error',
      lastSyncNote: tt.note,
    };
  }

  if (ig.ok && ig.followers) {
    const prev = state.channels.instagram.followers;
    state.channels.instagram = {
      ...state.channels.instagram,
      previousFollowers:
        prev !== ig.followers ? prev : state.channels.instagram.previousFollowers,
      followers: ig.followers,
      videoCount: ig.videoCount ?? state.channels.instagram.videoCount,
      lastSyncedAt: nowIso,
      lastSyncStatus: 'ok',
      lastSyncNote: ig.note,
    };
  } else {
    state.channels.instagram = {
      ...state.channels.instagram,
      lastSyncStatus: ig.pendingLink ? 'pending_link' : 'error',
      lastSyncNote: ig.note,
    };
  }

  if (ig.highlights && ig.highlights.length > 0) {
    state.instagramHighlights = ig.highlights;
  }

  state.lastFullSyncAt = nowIso;
  recordDailySnapshot(state);

  store.socialTracker = state;
  writeStore(store);

  return {
    state,
    summary: buildSocialReachSummary(state),
    results: {
      youtube: { ok: yt.ok, note: yt.note },
      tiktok: { ok: tt.ok, note: tt.note },
      instagram: { ok: ig.ok, note: ig.note },
    },
  };
}

export function updateSocialChannelManual(
  platform: SocialPlatformId,
  followers: number
): { state: SocialTrackerState; summary: SocialReachSummary } {
  const store = readStore();
  const state = mergeSocialState(store.socialTracker);
  const cleanCount = Math.max(0, Math.round(followers));
  const current = state.channels[platform];
  const nowIso = new Date().toISOString();

  state.channels[platform] = {
    ...current,
    previousFollowers:
      current.followers !== cleanCount ? current.followers : current.previousFollowers,
    followers: cleanCount,
    lastSyncedAt: nowIso,
    lastSyncStatus: 'manual',
    lastSyncNote: 'Updated manually in /admin',
  };

  recordDailySnapshot(state);
  store.socialTracker = state;
  writeStore(store);

  return {
    state,
    summary: buildSocialReachSummary(state),
  };
}
