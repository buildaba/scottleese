import { NextRequest, NextResponse } from 'next/server';
import {
  getPageEngagementDiagnostics,
  getTrafficIntelligenceSummary,
  isSqliteAnalyticsActive,
  purgeInternalVisitorData,
  purgePreLaunchMetaRows,
} from '@/lib/analyticsDb';
import {
  buildRecentVisitorHashesForIp,
  extractClientIp,
  getActiveIpinfoToken,
  hashIpForCache,
  isPrivateOrLoopbackIp,
  listAllTrackableProfiles,
} from '@/lib/ipIntelligence';
import { getCachedFunnelSettings, readStore, writeStore } from '@/lib/store';

export async function GET(request: NextRequest) {
  try {
    const rawDays = Number(request.nextUrl.searchParams.get('days') || '7');
    const days = rawDays === 30 || rawDays === 90 ? rawDays : 7;

    const summary = getTrafficIntelligenceSummary(days);
    const engagement = getPageEngagementDiagnostics(days);
    const trackableProfiles = listAllTrackableProfiles().slice(0, 120);
    const sqlite = isSqliteAnalyticsActive();
    const funnelSettings = getCachedFunnelSettings();
    const ip = extractClientIp(request.headers);
    const excludedHashes = funnelSettings.excludedIpHashes || [];
    const currentIpExcluded = Boolean(
      ip && !isPrivateOrLoopbackIp(ip) && excludedHashes.includes(hashIpForCache(ip))
    );

    return NextResponse.json({
      summary,
      engagement,
      trackableProfiles,
      config: {
        sqliteActive: sqlite.active,
        ipinfoConfigured: Boolean(getActiveIpinfoToken()),
        rdapFallbackActive: true,
        webhookConfigured: Boolean(
          funnelSettings.leadWebhookUrl?.trim() || process.env.LEAD_WEBHOOK_URL?.trim()
        ),
        clarityConfigured: Boolean(
          funnelSettings.clarityProjectId?.trim() ||
            process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim()
        ),
        rb2bConfigured: Boolean(
          funnelSettings.rb2bKey?.trim() || process.env.NEXT_PUBLIC_RB2B_KEY?.trim()
        ),
        warmlyConfigured: Boolean(
          funnelSettings.warmlyClientId?.trim() ||
            process.env.NEXT_PUBLIC_WARMLY_CLIENT_ID?.trim()
        ),
        bookingUrlConfigured: Boolean(
          funnelSettings.bookingEmbedUrl?.trim() || process.env.NEXT_PUBLIC_BOOKING_URL?.trim()
        ),
        pixelConfigured: Boolean(
          process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || process.env.META_PIXEL_ID?.trim()
        ),
        metaTestEventCodeSet: Boolean(process.env.META_TEST_EVENT_CODE?.trim()),
        excludedNetworksCount: excludedHashes.length,
        currentIpExcluded,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load traffic intelligence' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action.trim() : '';

    if (action === 'exclude_and_purge_self') {
      const ip = extractClientIp(request.headers);
      const userAgent = request.headers.get('user-agent') || '';
      const sessionId =
        typeof body.sessionId === 'string' && body.sessionId.trim().length >= 8
          ? body.sessionId.trim().slice(0, 80)
          : null;

      const store = readStore();
      const existing = store.funnelSettings?.excludedIpHashes || [];
      let ipHash: string | null = null;
      let nextExcluded = existing;

      if (ip && !isPrivateOrLoopbackIp(ip)) {
        ipHash = hashIpForCache(ip);
        nextExcluded = Array.from(new Set([ipHash, ...existing])).slice(0, 50);
        store.funnelSettings = {
          vslEmbedUrl: store.funnelSettings?.vslEmbedUrl || '',
          confirmedVideoUrl: store.funnelSettings?.confirmedVideoUrl || '',
          bookingEmbedUrl: store.funnelSettings?.bookingEmbedUrl || '',
          leadWebhookUrl: store.funnelSettings?.leadWebhookUrl || '',
          clarityProjectId: store.funnelSettings?.clarityProjectId || '',
          ipinfoToken: store.funnelSettings?.ipinfoToken || '',
          rb2bKey: store.funnelSettings?.rb2bKey || '',
          warmlyClientId: store.funnelSettings?.warmlyClientId || '',
          monthlyAdSpend: Number(store.funnelSettings?.monthlyAdSpend || 0),
          excludedIpHashes: nextExcluded,
        };
        writeStore(store);
      }

      const visitorHashes = ip ? buildRecentVisitorHashesForIp(ip, userAgent, 90) : [];
      const purged = purgeInternalVisitorData({ ipHash, visitorHashes, sessionId });

      const res = NextResponse.json({
        ok: true,
        deletedPageviews: purged.deletedPageviews,
        deletedEngagement: purged.deletedEngagement,
        excludedNetworksCount: nextExcluded.length,
        currentIpExcluded: Boolean(ipHash),
      });
      // Clear any stale test UTM attribution cookies on this internal browser
      for (const name of ['slc_attr_first', 'slc_attr_last', 'slc_fbc']) {
        res.cookies.set(name, '', { path: '/', maxAge: 0 });
      }
      return res;
    }

    if (action === 'purge_prelaunch_meta') {
      const purged = purgePreLaunchMetaRows();
      const res = NextResponse.json({
        ok: true,
        deletedPageviews: purged.deletedPageviews,
        deletedEngagement: purged.deletedEngagement,
      });
      for (const name of ['slc_attr_first', 'slc_attr_last', 'slc_fbc']) {
        res.cookies.set(name, '', { path: '/', maxAge: 0 });
      }
      return res;
    }

    if (action === 'clear_excluded_ips') {
      const store = readStore();
      store.funnelSettings = {
        vslEmbedUrl: store.funnelSettings?.vslEmbedUrl || '',
        confirmedVideoUrl: store.funnelSettings?.confirmedVideoUrl || '',
        bookingEmbedUrl: store.funnelSettings?.bookingEmbedUrl || '',
        leadWebhookUrl: store.funnelSettings?.leadWebhookUrl || '',
        clarityProjectId: store.funnelSettings?.clarityProjectId || '',
        ipinfoToken: store.funnelSettings?.ipinfoToken || '',
        rb2bKey: store.funnelSettings?.rb2bKey || '',
        warmlyClientId: store.funnelSettings?.warmlyClientId || '',
        monthlyAdSpend: Number(store.funnelSettings?.monthlyAdSpend || 0),
        excludedIpHashes: [],
      };
      writeStore(store);
      return NextResponse.json({ ok: true, excludedNetworksCount: 0, currentIpExcluded: false });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update traffic filter' },
      { status: 500 }
    );
  }
}
