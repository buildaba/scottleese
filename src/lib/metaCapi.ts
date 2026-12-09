import crypto from 'crypto';
import { listDueCapiRetries, recordCapiAttempt } from '@/lib/analyticsDb';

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

function normalizeGeoToken(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return cleaned.length >= 2 ? cleaned : null;
}

function normalizeCountryCode(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  return /^[a-z]{2}$/.test(cleaned) ? cleaned : null;
}

const MAX_CAPI_ATTEMPTS = 5;
const RETRY_DELAYS_MS = [
  15 * 60 * 1000, // attempt 1 -> +15m
  30 * 60 * 1000, // attempt 2 -> +30m
  60 * 60 * 1000, // attempt 3 -> +60m
  2 * 60 * 60 * 1000, // attempt 4 -> +2h
  4 * 60 * 60 * 1000, // attempt 5 -> terminal
];

export interface MetaCapiLeadPayload {
  eventName:
    | 'Lead'
    | 'QualifiedLead'
    | 'EarlyStageLead'
    | 'DiagnosticComplete'
    | 'Schedule'
    | 'ShowedCall'
    | 'Purchase';
  eventId: string;
  eventTime?: number;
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
  city?: string | null;
  region?: string | null;
  countryCode?: string | null;
}

export async function sendMetaCapiEvent(
  payload: MetaCapiLeadPayload,
  options?: { attemptNumber?: number }
): Promise<{
  sent: boolean;
  eventId: string;
  reason?: string;
}> {
  const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;
  const attemptNumber = Math.max(1, options?.attemptNumber || 1);
  const eventTime =
    typeof payload.eventTime === 'number' && Number.isFinite(payload.eventTime)
      ? Math.floor(payload.eventTime)
      : Math.floor(Date.now() / 1000);
  const storedPayload: MetaCapiLeadPayload = { ...payload, eventTime };
  const payloadJson = JSON.stringify(storedPayload);

  if (!pixelId || !accessToken) {
    recordCapiAttempt({
      eventId: payload.eventId,
      eventName: payload.eventName,
      payloadJson,
      status: 'unconfigured',
      attempts: attemptNumber,
      lastError: 'META_PIXEL_ID or META_ACCESS_TOKEN not configured.',
    });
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
    const normalizedCity = normalizeGeoToken(payload.city);
    const normalizedState = normalizeGeoToken(payload.region);
    const normalizedCountry = normalizeCountryCode(payload.countryCode);

    const userData: Record<string, unknown> = {
      ...(payload.email ? { em: [sha256(payload.email)] } : {}),
      ...(normalizedPhone ? { ph: [sha256(normalizedPhone)] } : {}),
      ...(firstName ? { fn: [sha256(firstName)] } : {}),
      ...(lastName ? { ln: [sha256(lastName)] } : {}),
      ...(normalizedCity ? { ct: [sha256(normalizedCity)] } : {}),
      ...(normalizedState ? { st: [sha256(normalizedState)] } : {}),
      ...(normalizedCountry ? { country: [sha256(normalizedCountry)] } : {}),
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
          event_time: eventTime,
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
        signal: AbortSignal.timeout(8_000),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      const shortErr = `Meta Graph API ${res.status}: ${errText.slice(0, 160)}`;
      console.error('[metaCapi] Graph API error:', res.status, errText.slice(0, 200));

      const retryable = res.status === 429 || res.status >= 500;
      const canRetry = retryable && attemptNumber < MAX_CAPI_ATTEMPTS;
      const delayMs = RETRY_DELAYS_MS[Math.min(attemptNumber - 1, RETRY_DELAYS_MS.length - 1)];

      recordCapiAttempt({
        eventId: payload.eventId,
        eventName: payload.eventName,
        payloadJson,
        status: canRetry ? 'retry_pending' : 'failed_permanent',
        attempts: attemptNumber,
        lastError: shortErr,
        nextRetryAt: canRetry ? new Date(Date.now() + delayMs).toISOString() : null,
      });

      return {
        sent: false,
        eventId: payload.eventId,
        reason: shortErr,
      };
    }

    recordCapiAttempt({
      eventId: payload.eventId,
      eventName: payload.eventName,
      payloadJson,
      status: 'sent',
      attempts: attemptNumber,
      lastError: null,
      nextRetryAt: null,
      sentAt: new Date().toISOString(),
    });

    return { sent: true, eventId: payload.eventId };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Unknown CAPI error';
    const canRetry = attemptNumber < MAX_CAPI_ATTEMPTS;
    const delayMs = RETRY_DELAYS_MS[Math.min(attemptNumber - 1, RETRY_DELAYS_MS.length - 1)];

    recordCapiAttempt({
      eventId: payload.eventId,
      eventName: payload.eventName,
      payloadJson,
      status: canRetry ? 'retry_pending' : 'failed_permanent',
      attempts: attemptNumber,
      lastError: errMsg.slice(0, 180),
      nextRetryAt: canRetry ? new Date(Date.now() + delayMs).toISOString() : null,
    });

    return {
      sent: false,
      eventId: payload.eventId,
      reason: errMsg,
    };
  }
}

export async function retryPendingCapiEvents(): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
}> {
  const due = listDueCapiRetries(20);
  if (due.length === 0) {
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  let succeeded = 0;
  let failed = 0;

  for (const row of due) {
    try {
      const parsed = JSON.parse(row.payloadJson) as MetaCapiLeadPayload;
      const res = await sendMetaCapiEvent(parsed, { attemptNumber: row.attempts + 1 });
      if (res.sent) {
        succeeded += 1;
      } else {
        failed += 1;
      }
    } catch {
      recordCapiAttempt({
        eventId: row.eventId,
        eventName: row.eventName,
        payloadJson: row.payloadJson,
        status: 'failed_permanent',
        attempts: row.attempts + 1,
        lastError: 'Invalid serialized CAPI payload',
        nextRetryAt: null,
      });
      failed += 1;
    }
  }

  return {
    processed: due.length,
    succeeded,
    failed,
  };
}
