import { NextRequest, NextResponse } from 'next/server';
import {
  getPageEngagementDiagnostics,
  getTrafficIntelligenceSummary,
  isSqliteAnalyticsActive,
} from '@/lib/analyticsDb';
import { getActiveIpinfoToken, listAllTrackableProfiles } from '@/lib/ipIntelligence';
import { getCachedFunnelSettings } from '@/lib/store';

export async function GET(request: NextRequest) {
  try {
    const rawDays = Number(request.nextUrl.searchParams.get('days') || '7');
    const days = rawDays === 30 || rawDays === 90 ? rawDays : 7;

    const summary = getTrafficIntelligenceSummary(days);
    const engagement = getPageEngagementDiagnostics(days);
    const trackableProfiles = listAllTrackableProfiles().slice(0, 120);
    const sqlite = isSqliteAnalyticsActive();
    const funnelSettings = getCachedFunnelSettings();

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
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load traffic intelligence' },
      { status: 500 }
    );
  }
}
