import crypto from 'crypto';

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

function normalizePhone(raw?: string): string | null {
  if (!raw) return null;
  if (/https?:\/\/|linkedin\.com|www\./i.test(raw)) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `1${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

export interface MetaCapiLeadPayload {
  eventName:
    | 'Lead'
    | 'QualifiedLead'
    | 'EarlyStageLead'
    | 'DiagnosticComplete'
    | 'Schedule'
    | 'Purchase';
  eventId: string;
  email: string;
  phone?: string;
  name?: string;
  externalId?: string;
  company?: string;
  role?: string;
  arr?: string;
  recommendedTier?: string;
  value: number;
  sourceUrl: string;
  actionSource?: 'website' | 'system_generated';
  clientIp?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
}

export async function sendMetaCapiEvent(payload: MetaCapiLeadPayload): Promise<{
  sent: boolean;
  eventId: string;
  reason?: string;
}> {
  const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!pixelId || !accessToken) {
    return {
      sent: false,
      eventId: payload.eventId,
      reason: 'META_PIXEL_ID or META_ACCESS_TOKEN not yet set in Railway environment.',
    };
  }

  try {
    const parts = (payload.name || '').trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';
    const normalizedPhone = normalizePhone(payload.phone);

    const userData: Record<string, unknown> = {
      ...(payload.email ? { em: [sha256(payload.email)] } : {}),
      ...(normalizedPhone ? { ph: [sha256(normalizedPhone)] } : {}),
      ...(firstName ? { fn: [sha256(firstName)] } : {}),
      ...(lastName ? { ln: [sha256(lastName)] } : {}),
      ...(payload.externalId ? { external_id: [sha256(payload.externalId)] } : {}),
      ...(payload.clientIp ? { client_ip_address: payload.clientIp } : {}),
      ...(payload.userAgent ? { client_user_agent: payload.userAgent } : {}),
      ...(payload.fbp ? { fbp: payload.fbp } : {}),
      ...(payload.fbc ? { fbc: payload.fbc } : {}),
    };

    const testEventCode = process.env.META_TEST_EVENT_CODE?.trim() || '';
    const eventBody = {
      data: [
        {
          event_name: payload.eventName,
          event_id: payload.eventId,
          event_time: Math.floor(Date.now() / 1000),
          action_source: payload.actionSource || 'website',
          event_source_url: payload.sourceUrl,
          user_data: userData,
          custom_data: {
            currency: 'USD',
            value: payload.value,
            content_name: payload.recommendedTier || 'GTM Advisory Diagnostic',
            content_category: payload.arr || 'B2B Startup',
            status: payload.role || 'Founder',
          },
        },
      ],
      ...(testEventCode ? { test_event_code: testEventCode } : {}),
    };

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventBody),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error('[metaCapi] Graph API error:', res.status, errText.slice(0, 200));
      return {
        sent: false,
        eventId: payload.eventId,
        reason: `Meta Graph API error: ${errText.slice(0, 160)}`,
      };
    }

    return { sent: true, eventId: payload.eventId };
  } catch (err) {
    return {
      sent: false,
      eventId: payload.eventId,
      reason: err instanceof Error ? err.message : 'Unknown CAPI error',
    };
  }
}
