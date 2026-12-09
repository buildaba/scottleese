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
    const rawRb2bKey = (
      funnelSettings.rb2bKey ||
      process.env.NEXT_PUBLIC_RB2B_KEY ||
      ''
    ).trim();
    const rawWarmlyClientId = (
      funnelSettings.warmlyClientId ||
      process.env.NEXT_PUBLIC_WARMLY_CLIENT_ID ||
      ''
    ).trim();
    const rb2bKey = /^[a-zA-Z0-9_-]{6,32}$/.test(rawRb2bKey) ? rawRb2bKey : '';
    const warmlyClientId = /^[a-zA-Z0-9_-]{6,64}$/.test(rawWarmlyClientId)
      ? rawWarmlyClientId
      : '';
    const hasWebhook = Boolean(
      funnelSettings.leadWebhookUrl || process.env.LEAD_WEBHOOK_URL
    );

    return NextResponse.json(
      {
        vslEmbedUrl: normalizeVideoEmbedUrl(rawVsl),
        confirmedVideoUrl: normalizeVideoEmbedUrl(rawConfirmedVideo),
        bookingEmbedUrl: bookingEmbedUrl.trim(),
        clarityProjectId: clarityProjectId.trim(),
        rb2bKey,
        warmlyClientId,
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
      rb2bKey: '',
      warmlyClientId: '',
      hasWebhook: false,
    });
  }
}
