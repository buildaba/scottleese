import { NextResponse } from 'next/server';
import { getCachedFunnelSettings } from '@/lib/store';
import { normalizeVideoEmbedUrl } from '@/lib/videoEmbed';

export async function GET() {
  try {
    const funnelSettings = getCachedFunnelSettings();
    const rawVsl =
      funnelSettings.vslEmbedUrl || process.env.NEXT_PUBLIC_VSL_EMBED_URL || '';
    const rawConfirmedVideo = funnelSettings.confirmedVideoUrl || '';
    const bookingEmbedUrl =
      funnelSettings.bookingEmbedUrl || process.env.NEXT_PUBLIC_BOOKING_URL || '';
    const clarityProjectId =
      funnelSettings.clarityProjectId || process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || '';
    const hasWebhook = Boolean(
      funnelSettings.leadWebhookUrl || process.env.LEAD_WEBHOOK_URL
    );

    return NextResponse.json(
      {
        vslEmbedUrl: normalizeVideoEmbedUrl(rawVsl),
        confirmedVideoUrl: normalizeVideoEmbedUrl(rawConfirmedVideo),
        bookingEmbedUrl: bookingEmbedUrl.trim(),
        clarityProjectId: clarityProjectId.trim(),
        hasWebhook,
      },
      {
        headers: {
          'Cache-Control': 'public, max-age=15, stale-while-revalidate=60',
        },
      }
    );
  } catch {
    return NextResponse.json({
      vslEmbedUrl: '',
      confirmedVideoUrl: '',
      bookingEmbedUrl: '',
      clarityProjectId: '',
      hasWebhook: false,
    });
  }
}
