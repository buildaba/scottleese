import AuditClient from './AuditClient';
import { getCachedFunnelSettings } from '@/lib/store';
import { normalizeVideoEmbedUrl } from '@/lib/videoEmbed';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function firstParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

export default async function AuditPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const settings = getCachedFunnelSettings();
  const initialVslUrl = normalizeVideoEmbedUrl(
    settings.vslEmbedUrl || process.env.NEXT_PUBLIC_VSL_EMBED_URL || ''
  );
  const initialBookingUrl = (
    settings.bookingEmbedUrl ||
    process.env.NEXT_PUBLIC_BOOKING_URL ||
    ''
  ).trim();

  const initialServerDate = new Date().toISOString().slice(0, 10);

  return (
    <AuditClient
      initialAngle={firstParam(sp.angle)}
      initialUtmSource={firstParam(sp.utm_source) || 'direct'}
      initialUtmCampaign={firstParam(sp.utm_campaign) || 'organic'}
      initialUtmContent={firstParam(sp.utm_content)}
      initialVslUrl={initialVslUrl}
      initialBookingUrl={initialBookingUrl}
      initialServerDate={initialServerDate}
    />
  );
}
