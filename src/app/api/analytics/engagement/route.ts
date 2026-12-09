import { NextRequest, NextResponse } from 'next/server';
import {
  createDailyVisitorHash,
  extractClientIp,
  hashIpForCache,
  isAutomatedDatacenterTraffic,
  isBotUserAgent,
  isExcludedInternalIp,
  isPrivateOrLoopbackIp,
  resolveIpIntelligence,
  sanitizePublicPath,
  verifyVisitorToken,
} from '@/lib/ipIntelligence';
import { SESSION_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/adminAuth';
import {
  getCachedIpOrg,
  recordEngagement,
  recordFilteredBot,
  setCachedIpOrg,
} from '@/lib/analyticsDb';

const RECENT_ENG = new Map<string, number>();
const DEDUPE_MS = 2_000;
const MAX_RECENT = 8_000;

const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_MIN = 120;

const SYMBOLIC_RE = /^[a-zA-Z0-9:/_.-]{1,64}$/;
const ALLOWED_META_KEYS = new Set(['arr', 'role', 'bottleneck', 'score', 'tier', 'preset', 'label']);

function isTrustedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return (
      host === 'scottleese.com' ||
      host === 'www.scottleese.com' ||
      host === 'scottleeseconsulting.com' ||
      host === 'www.scottleeseconsulting.com' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.railway.app')
    );
  } catch {
    return false;
  }
}

function cleanSymbolic(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || !SYMBOLIC_RE.test(trimmed)) return null;
  return trimmed;
}

function cleanInt(val: unknown, min: number, max: number): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function checkRateLimit(key: string, now: number): boolean {
  if (RATE_LIMIT.size > 4_000) {
    for (const [k, v] of RATE_LIMIT.entries()) {
      if (now >= v.resetAt) RATE_LIMIT.delete(k);
    }
  }
  const cur = RATE_LIMIT.get(key);
  if (!cur || now >= cur.resetAt) {
    RATE_LIMIT.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (cur.count >= RATE_MAX_PER_MIN) return false;
  cur.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get('origin');
    if (!isTrustedOrigin(origin)) {
      return NextResponse.json({ error: 'Untrusted origin' }, { status: 403 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const cleanPath = sanitizePublicPath(typeof body.path === 'string' ? body.path : null);
    if (!cleanPath) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'private_route' }, { status: 202 });
    }

    const sessionId =
      typeof body.session_id === 'string' ? body.session_id.trim().slice(0, 80) : '';
    if (sessionId.length < 8) {
      return NextResponse.json({ error: 'Valid session_id is required' }, { status: 400 });
    }

    const eventKind =
      body.event_kind === 'summary' ||
      body.event_kind === 'interaction' ||
      body.event_kind === 'funnel_step'
        ? body.event_kind
        : null;
    if (!eventKind) {
      return NextResponse.json({ error: 'Invalid event_kind' }, { status: 400 });
    }

    const eventName = cleanSymbolic(body.event_name);
    if (eventKind !== 'summary' && !eventName) {
      return NextResponse.json({ error: 'event_name is required' }, { status: 400 });
    }

    const userAgent = request.headers.get('user-agent') || '';
    if (isBotUserAgent(userAgent)) {
      recordFilteredBot(cleanPath, 'bot_ua');
      return NextResponse.json({ ok: true, ignored: true, reason: 'bot' }, { status: 202 });
    }

    const ip = extractClientIp(request.headers);
    const teamCookie = request.cookies.get('slc_internal_team')?.value;
    const explicitTestMode = teamCookie === '0';
    const isAdminSession =
      !explicitTestMode &&
      (await verifyAdminSessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value));
    if (teamCookie === '1' || isAdminSession || (!explicitTestMode && isExcludedInternalIp(ip))) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'internal_team' }, { status: 202 });
    }

    const visitorHash = createDailyVisitorHash(ip, userAgent);
    const ipHash = ip && !isPrivateOrLoopbackIp(ip) ? hashIpForCache(ip) : null;
    const now = Date.now();

    if (!checkRateLimit(visitorHash, now)) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'rate_limited' }, { status: 202 });
    }

    const targetId = cleanSymbolic(body.target_id);
    const sectionId = cleanSymbolic(body.section_id);
    const dwellSec = cleanInt(body.dwell_sec, 0, 3600);
    const maxScrollPct = cleanInt(body.max_scroll_pct, 0, 100);

    if (RECENT_ENG.size >= MAX_RECENT / 2) {
      for (const [k, exp] of RECENT_ENG.entries()) {
        if (now >= exp) RECENT_ENG.delete(k);
      }
    }
    const dedupeKey = `${sessionId}:${cleanPath}:${eventKind}:${eventName || ''}:${targetId || ''}:${dwellSec ?? ''}`;
    const recentExp = RECENT_ENG.get(dedupeKey);
    if (recentExp && recentExp > now) {
      return NextResponse.json({ ok: true, deduplicated: true }, { status: 202 });
    }
    RECENT_ENG.set(dedupeKey, now + DEDUPE_MS);

    const utmSource =
      typeof body.utm_source === 'string' && body.utm_source.trim()
        ? body.utm_source.trim().slice(0, 150)
        : null;
    const utmCampaign =
      typeof body.utm_campaign === 'string' && body.utm_campaign.trim()
        ? body.utm_campaign.trim().slice(0, 200)
        : null;
    const clickIdType: 'fbclid' | 'gclid' | null =
      body.click_id_type === 'fbclid' || body.click_id_type === 'gclid'
        ? body.click_id_type
        : null;
    const deviceType: 'mobile' | 'tablet' | 'desktop' =
      body.device_type === 'mobile' || body.device_type === 'tablet'
        ? body.device_type
        : 'desktop';

    const visitorToken =
      typeof body.visitor_token === 'string' ? body.visitor_token.trim().slice(0, 200) : null;
    const verifiedLeadId = visitorToken ? verifyVisitorToken(visitorToken) : null;

    const ipIntel = await resolveIpIntelligence(ip, request.headers, {
      read: getCachedIpOrg,
      write: setCachedIpOrg,
    });

    if (
      isAutomatedDatacenterTraffic(ipIntel, {
        utmSource,
        clickIdType,
        visitorToken: verifiedLeadId,
      })
    ) {
      recordFilteredBot(cleanPath, 'datacenter_crawler');
      return NextResponse.json(
        { ok: true, ignored: true, reason: 'datacenter_crawler' },
        { status: 202 }
      );
    }

    // Sanitize section dwell map (max 16 keys)
    let sectionDwell: Record<string, number> | undefined;
    if (body.section_dwell && typeof body.section_dwell === 'object') {
      const entries = Object.entries(body.section_dwell as Record<string, unknown>)
        .map(([k, v]) => {
          const cleanKey = k.toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 48);
          const cleanVal = cleanInt(v, 0, 3600);
          return cleanKey.length >= 2 && cleanVal !== null && cleanVal > 0
            ? ([cleanKey, cleanVal] as const)
            : null;
        })
        .filter((x): x is readonly [string, number] => Boolean(x))
        .slice(0, 16);
      if (entries.length > 0) {
        sectionDwell = Object.fromEntries(entries);
      }
    }

    // Sanitize strictly whitelisted non-PII funnel meta (arr, role, bottleneck, score, tier, preset, label)
    let meta: Record<string, string | number | boolean | null> | undefined;
    if (body.meta && typeof body.meta === 'object') {
      const cleanMeta: Record<string, string | number | boolean | null> = {};
      for (const [k, v] of Object.entries(body.meta as Record<string, unknown>)) {
        if (!ALLOWED_META_KEYS.has(k)) continue;
        if (typeof v === 'string') cleanMeta[k] = v.trim().slice(0, 140);
        else if (typeof v === 'number' && Number.isFinite(v)) cleanMeta[k] = Math.round(v);
        else if (typeof v === 'boolean') cleanMeta[k] = v;
      }
      if (Object.keys(cleanMeta).length > 0) {
        meta = cleanMeta;
      }
    }

    const stored = recordEngagement({
      visitorHash,
      ipHash,
      sessionId,
      path: cleanPath,
      pageVariant: cleanSymbolic(body.page_variant),
      eventKind,
      eventName,
      targetId,
      sectionId,
      dwellSec,
      maxScrollPct,
      sectionDwell,
      meta,
      deviceType,
      utmSource,
      utmCampaign,
      clickIdType,
      leadRefId: verifiedLeadId,
    });

    return NextResponse.json({ ok: true, stored }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: true, stored: false }, { status: 202 });
  }
}
