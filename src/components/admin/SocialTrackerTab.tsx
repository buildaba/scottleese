'use client';

import { useEffect, useState } from 'react';
import {
  formatCompactCount,
  formatDelta,
  SOCIAL_PLATFORM_ORDER,
  type SocialChannelRecord,
  type SocialPlatformId,
  type SocialReachSummary,
  type SocialTrackerState,
} from '@/lib/socialFormat';

interface SocialApiResponse {
  state: SocialTrackerState;
  summary: SocialReachSummary;
  results?: Record<'youtube' | 'tiktok' | 'instagram', { ok: boolean; note: string }>;
}

function formatSyncTime(iso?: string): string {
  if (!iso) return 'Not synced yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getStatusPill(ch: SocialChannelRecord): { label: string; dot: string; bg: string } {
  if (ch.syncMode === 'live' && ch.lastSyncStatus === 'ok') {
    return {
      label: 'Live Auto-Sync',
      dot: 'bg-emerald-600',
      bg: 'bg-emerald-950/[0.06] text-emerald-800',
    };
  }
  if (ch.syncMode === 'meta_api' && ch.lastSyncStatus === 'ok') {
    return {
      label: 'Live · Meta API',
      dot: 'bg-emerald-600',
      bg: 'bg-emerald-950/[0.06] text-emerald-800',
    };
  }
  if (ch.syncMode === 'meta_api') {
    return {
      label: 'Meta Link Pending',
      dot: 'bg-amber-600',
      bg: 'bg-amber-950/[0.08] text-amber-900',
    };
  }
  if (ch.syncMode === 'store') {
    return {
      label: 'Site Synced',
      dot: 'bg-emerald-600',
      bg: 'bg-emerald-950/[0.06] text-emerald-800',
    };
  }
  if (ch.lastSyncStatus === 'error') {
    return {
      label: 'Cached · Retry',
      dot: 'bg-amber-600',
      bg: 'bg-amber-950/[0.08] text-amber-900',
    };
  }
  return {
    label: 'Quick Edit',
    dot: 'bg-[#6b665e]',
    bg: 'bg-[#f0eee6] text-[#3d3a34]',
  };
}

export default function SocialTrackerTab() {
  const [data, setData] = useState<SocialApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [editingPlatform, setEditingPlatform] = useState<SocialPlatformId | null>(null);
  const [editValue, setEditValue] = useState('');
  const [savingPlatform, setSavingPlatform] = useState<SocialPlatformId | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [videoPlatformFilter, setVideoPlatformFilter] = useState<'all' | 'youtube' | 'instagram'>('all');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/social', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<SocialApiResponse>) : null))
      .then((json) => {
        if (active && json) setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSyncNow = async () => {
    setSyncing(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/admin/social', { method: 'POST' });
      const json = (await res.json()) as SocialApiResponse & { error?: string };
      if (!res.ok) {
        setStatusMessage(json.error || 'Sync failed.');
      } else {
        setData(json);
        const syncedList: string[] = [];
        if (json.results?.youtube.ok) syncedList.push(`YouTube (${json.summary.youtube})`);
        if (json.results?.tiktok.ok) syncedList.push(`TikTok (${json.summary.tiktok})`);
        if (json.results?.instagram.ok) syncedList.push(`Instagram (${json.summary.instagram})`);
        setStatusMessage(
          syncedList.length > 0
            ? `Live sync updated ${syncedList.join(', ')} — site-wide reach is now ${json.summary.totalPlus}.`
            : 'Sync completed. Retained last verified counts.'
        );
      }
    } catch {
      setStatusMessage('Network error during live sync.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveManual = async (platform: SocialPlatformId) => {
    const num = Number(editValue.replace(/,/g, '').trim());
    if (Number.isNaN(num) || num < 0) return;
    setSavingPlatform(platform);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/admin/social', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, followers: num }),
      });
      if (res.ok) {
        const json = (await res.json()) as SocialApiResponse;
        setData(json);
        setEditingPlatform(null);
        setStatusMessage(
          `Saved ${json.state.channels[platform].name} (${formatCompactCount(num)}) — Media Kit and site-wide numbers updated immediately.`
        );
      }
    } finally {
      setSavingPlatform(null);
    }
  };

  const copyTrackedUrl = (videoId: string, platform: 'youtube' | 'instagram') => {
    const prefix = platform === 'instagram' ? 'ig' : 'yt';
    const url = `https://www.scottleese.com/audit?utm_source=${platform}&utm_medium=organic&utm_campaign=${prefix}_${videoId}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(`${platform}_${videoId}`);
    setTimeout(
      () => setCopiedId((prev) => (prev === `${platform}_${videoId}` ? null : prev)),
      2200
    );
  };

  if (loading && !data) {
    return (
      <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-10 text-center text-sm text-[#6b665e]">
        Loading live social reach tracker...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-10 text-center text-sm text-[#6b665e]">
        Unable to load social tracker right now.
      </div>
    );
  }

  const { state, summary } = data;
  const ytHighlights = state.youtubeHighlights || [];
  const igHighlights = state.instagramHighlights || [];
  const visibleVideos =
    videoPlatformFilter === 'youtube'
      ? ytHighlights
      : videoPlatformFilter === 'instagram'
      ? igHighlights
      : [...ytHighlights, ...igHighlights].sort(
          (a, b) => (b.views || b.likes || 0) - (a.views || a.likes || 0)
        );
  const igPendingLink =
    igHighlights.length === 0 && state.channels.instagram.lastSyncStatus !== 'ok';

  return (
    <div className="space-y-7">
      {/* Top Summary Banner */}
      <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#141413]/[0.08]">
          <div>
            <div className="text-xs uppercase tracking-[0.12em] text-[#6b665e] mb-1">
              Single Source of Truth · Propagates Across scottleese.com
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] tracking-tight">
              Live Social Reach &amp; Video Tracker
            </h2>
            <p className="text-xs text-[#6b665e] mt-1 max-w-2xl leading-relaxed">
              YouTube and TikTok auto-sync live every 6 hours (and Instagram unlocks automatic Meta API sync once @thescottleese is connected). Any edit here updates your Media Kit (/media), /links, /talent, /speaking, and /brief instantly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="/media"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-lg border border-[#141413]/15 bg-[#faf9f5] hover:bg-[#f0eee6] text-xs font-medium text-[#141413] transition-colors"
            >
              Preview Live /media ↗
            </a>
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={syncing}
              className="px-4 py-2 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {syncing ? 'Syncing live channels...' : 'Sync Live Now ↻'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-4">
            <div className="text-[11px] text-[#6b665e]">Total Cross-Platform Reach</div>
            <div className="text-3xl font-serif text-[#141413] tabular-nums mt-1">
              {summary.totalPlus}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-0.5 tabular-nums">
              {summary.totalReach.toLocaleString('en-US')} exact tracked
            </div>
          </div>
          <div className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-4">
            <div className="text-[11px] text-[#6b665e]">YouTube (@thescottleese)</div>
            <div className="text-3xl font-serif text-[#141413] tabular-nums mt-1">
              {summary.youtube}
            </div>
            <div className="text-[11px] text-emerald-800 font-medium mt-0.5">
              {formatDelta(
                state.channels.youtube.followers,
                state.channels.youtube.previousFollowers
              )
                ? `${formatDelta(
                    state.channels.youtube.followers,
                    state.channels.youtube.previousFollowers
                  )} recent surge`
                : 'Auto-syncs every 6h'}
            </div>
          </div>
          <div className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-4">
            <div className="text-[11px] text-[#6b665e]">TikTok (@therealscottleese)</div>
            <div className="text-3xl font-serif text-[#141413] tabular-nums mt-1">
              {summary.tiktok}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-0.5">
              {state.channels.tiktok.totalLikes
                ? `${formatCompactCount(state.channels.tiktok.totalLikes)} total likes`
                : 'Auto-syncs every 6h'}
            </div>
          </div>
          <div className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-4">
            <div className="text-[11px] text-[#6b665e]">Last Live Sync</div>
            <div className="text-base font-medium text-[#141413] mt-2 leading-snug">
              {formatSyncTime(state.lastFullSyncAt)}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-1">
              Auto-runs every 6 hours
            </div>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-4 rounded-lg bg-[#f0eee6] border border-[#141413]/10 px-4 py-2.5 text-xs text-[#141413]">
            {statusMessage}
          </div>
        )}
      </div>

      {/* 6 Channel Cards with Inline Edit */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SOCIAL_PLATFORM_ORDER.map((id) => {
          const ch = state.channels[id];
          const pill = getStatusPill(ch);
          const delta = formatDelta(ch.followers, ch.previousFollowers);
          const isEditing = editingPlatform === id;

          return (
            <div
              key={id}
              className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#141413]">{ch.name}</div>
                    <a
                      href={ch.url}
                      target={ch.url.startsWith('http') ? '_blank' : undefined}
                      rel={ch.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="text-[11px] text-[#6b665e] hover:text-[#141413] truncate block"
                    >
                      {ch.handle} ↗
                    </a>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-medium px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${pill.bg}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${pill.dot}`} />
                    {pill.label}
                  </span>
                </div>

                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <label className="block text-[11px] text-[#6b665e]">
                      Exact follower / subscriber count
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-full bg-[#faf9f5] border border-[#141413]/20 rounded-md px-3 py-1.5 text-sm text-[#141413] focus:outline-none focus:border-[#141413] tabular-nums"
                        autoFocus
                      />
                      <button
                        type="button"
                        disabled={savingPlatform === id}
                        onClick={() => handleSaveManual(id)}
                        className="px-3 py-1.5 rounded-md bg-[#141413] text-[#faf9f5] text-xs font-medium cursor-pointer shrink-0 disabled:opacity-50"
                      >
                        {savingPlatform === id ? '...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPlatform(null)}
                        className="px-2.5 py-1.5 rounded-md border border-[#141413]/15 text-xs text-[#6b665e] cursor-pointer shrink-0"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <div className="text-3xl font-serif text-[#141413] tabular-nums">
                        {formatCompactCount(ch.followers)}
                      </div>
                      <div className="text-[11px] text-[#6b665e] tabular-nums">
                        {ch.followers.toLocaleString('en-US')} {ch.metricLabel.toLowerCase()}
                      </div>
                    </div>
                    {delta && (
                      <span
                        className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded whitespace-nowrap ${
                          delta.startsWith('+')
                            ? 'bg-emerald-950/[0.06] text-emerald-800'
                            : 'bg-rose-950/[0.06] text-rose-800'
                        }`}
                      >
                        {delta}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#141413]/[0.07] flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6b665e] leading-snug">
                  {ch.lastSyncNote || 'Ready'}
                </span>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlatform(id);
                      setEditValue(String(ch.followers));
                    }}
                    className="text-[11px] font-medium text-[#141413] underline underline-offset-4 hover:opacity-75 cursor-pointer shrink-0"
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cross-Platform Breakout & Recent Videos (YouTube + Instagram Reels) */}
      <div className="rounded-xl bg-white border border-[#141413]/[0.09] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="px-6 py-4 bg-[#f0eee6] border-b border-[#141413]/[0.08] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-serif text-[#141413]">
                Breakout &amp; Recent Videos (YouTube + Instagram Reels)
              </h3>
              <p className="text-xs text-[#6b665e]">
                Sorted by views so viral outliers surface immediately across platforms — grab a tracked funnel link in 1 click or spot winning Reels to turn into Meta ads.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 text-xs">
              <a
                href="https://www.youtube.com/@thescottleese/shorts"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#141413] underline underline-offset-4"
              >
                YouTube Shorts ↗
              </a>
              <a
                href="https://www.instagram.com/thescottleese/reels/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#141413] underline underline-offset-4"
              >
                IG Reels ↗
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All Platforms (${ytHighlights.length + igHighlights.length})` },
                { id: 'youtube', label: `YouTube (${ytHighlights.length})` },
                {
                  id: 'instagram',
                  label: igPendingLink
                    ? 'Instagram Reels (Pending Link)'
                    : `Instagram Reels (${igHighlights.length})`,
                },
              ] as const
            ).map((tab) => {
              const active = videoPlatformFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVideoPlatformFilter(tab.id)}
                  className={`text-xs px-3 py-1.5 rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-[#faf9f5] border-[#141413] font-medium'
                      : 'bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/30 hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {igPendingLink && videoPlatformFilter === 'instagram' ? (
          <div className="p-7 text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded bg-amber-950/[0.08] text-amber-900">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
              Ready for @thescottleese Instagram Link
            </span>
            <p className="text-sm font-medium text-[#141413]">
              Instagram Reels auto-populate the moment @thescottleese is linked in Meta Business Manager.
            </p>
            <p className="text-xs text-[#6b665e] max-w-xl mx-auto leading-relaxed">
              Once connected on Friday’s call, click <strong>Sync Live Now ↻</strong> above and Meta’s official Graph API will pull live follower counts plus recent/top Reels with exact views, likes, and comments right here alongside YouTube.
            </p>
          </div>
        ) : visibleVideos.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#6b665e]">
            Click &ldquo;Sync Live Now&rdquo; above to pull the latest video counts.
          </div>
        ) : (
          <div className="divide-y divide-[#141413]/[0.07]">
            {visibleVideos.slice(0, 10).map((vid) => {
              const isBreakout =
                vid.views >= 50_000 || (vid.platform === 'instagram' && (vid.likes || 0) >= 2_500);
              const copyKey = `${vid.platform}_${vid.id}`;
              return (
                <div
                  key={copyKey}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#faf9f5]/70 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {vid.thumbnailUrl && (
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-20 aspect-video rounded-md overflow-hidden bg-[#141413] shrink-0 block"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover"
                        />
                      </a>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <span
                          className={`text-[10px] font-mono uppercase tracking-[0.06em] px-1.5 py-0.5 rounded ${
                            vid.platform === 'instagram'
                              ? 'bg-[#f0eee6] text-[#141413]'
                              : 'bg-rose-950/[0.08] text-rose-900'
                          }`}
                        >
                          {vid.platform === 'instagram' ? 'IG Reel' : 'YouTube'}
                        </span>
                        {isBreakout && (
                          <span className="text-[10px] font-mono uppercase tracking-[0.06em] px-2 py-0.5 rounded bg-[#141413] text-[#faf9f5]">
                            Breakout Hit
                          </span>
                        )}
                        <span className="text-xs font-semibold text-[#141413] tabular-nums">
                          {vid.viewsText}
                        </span>
                        {typeof vid.likes === 'number' && vid.likes > 0 && vid.views > 0 && (
                          <span className="text-[11px] text-[#6b665e] tabular-nums">
                            · {formatCompactCount(vid.likes)} likes
                          </span>
                        )}
                        {vid.publishedAt && (
                          <span className="text-[11px] text-[#6b665e]">{vid.publishedAt}</span>
                        )}
                      </div>
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-[#141413] hover:underline underline-offset-4 line-clamp-1"
                      >
                        {vid.title}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 pl-0 sm:pl-2">
                    <button
                      type="button"
                      onClick={() => copyTrackedUrl(vid.id, vid.platform)}
                      className="text-[11px] font-medium px-3 py-1.5 rounded-md border border-[#141413]/15 bg-[#faf9f5] hover:bg-[#f0eee6] text-[#141413] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === copyKey ? 'Copied UTM Link ✓' : 'Copy Tracked /audit Link'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {igPendingLink && videoPlatformFilter === 'all' && (
          <div className="px-6 py-3 bg-[#faf9f5] border-t border-[#141413]/[0.07] text-[11px] text-[#6b665e] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              <strong className="font-medium text-[#141413]">Instagram Reels ready:</strong> once @thescottleese is linked in Meta Business Manager on Friday, IG Reels views &amp; engagement will automatically merge right into this feed.
            </span>
          </div>
        )}
      </div>

      {/* Snapshot History Log */}
      {state.snapshots.length > 0 && (
        <div className="rounded-xl bg-white border border-[#141413]/[0.09] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="px-6 py-3.5 bg-[#f0eee6] border-b border-[#141413]/[0.08] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#141413]">
              Daily Reach History ({state.snapshots.length} snapshot{state.snapshots.length === 1 ? '' : 's'})
            </span>
            <span className="text-[11px] text-[#6b665e]">Auto-logged on sync or edit</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#141413]/[0.08] text-[11px] text-[#6b665e] bg-[#faf9f5]">
                  <th className="py-2.5 px-4 font-medium">Date</th>
                  <th className="py-2.5 px-4 font-medium">Total</th>
                  <th className="py-2.5 px-4 font-medium">IG</th>
                  <th className="py-2.5 px-4 font-medium">LinkedIn</th>
                  <th className="py-2.5 px-4 font-medium">TikTok</th>
                  <th className="py-2.5 px-4 font-medium">YouTube</th>
                  <th className="py-2.5 px-4 font-medium">X</th>
                  <th className="py-2.5 px-4 font-medium">Newsletter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#141413]/[0.06] tabular-nums">
                {state.snapshots.slice(0, 14).map((snap) => (
                  <tr key={snap.date} className="hover:bg-[#faf9f5]/60">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#6b665e] whitespace-nowrap">
                      {snap.date}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-[#141413] whitespace-nowrap">
                      {formatCompactCount(snap.totalReach)}
                    </td>
                    <td className="py-2.5 px-4 text-[#3d3a34] whitespace-nowrap">
                      {formatCompactCount(snap.byPlatform.instagram)}
                    </td>
                    <td className="py-2.5 px-4 text-[#3d3a34] whitespace-nowrap">
                      {formatCompactCount(snap.byPlatform.linkedin)}
                    </td>
                    <td className="py-2.5 px-4 text-[#3d3a34] whitespace-nowrap">
                      {formatCompactCount(snap.byPlatform.tiktok)}
                    </td>
                    <td className="py-2.5 px-4 text-[#3d3a34] whitespace-nowrap">
                      {formatCompactCount(snap.byPlatform.youtube)}
                    </td>
                    <td className="py-2.5 px-4 text-[#3d3a34] whitespace-nowrap">
                      {formatCompactCount(snap.byPlatform.x)}
                    </td>
                    <td className="py-2.5 px-4 text-[#3d3a34] whitespace-nowrap">
                      {formatCompactCount(snap.byPlatform.newsletter)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
