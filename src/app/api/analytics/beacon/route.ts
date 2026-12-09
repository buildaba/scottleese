import { NextRequest, NextResponse } from 'next/server';
import {
  classifyExternalReferrer,
  createDailyVisitorHash,
  extractClientIp,
  hashIpForCache,
  isAutomatedDatacenterTraffic,
  isBotUserAgent,
  isExcludedInternalIp,
  isHighIntentPath,
  isPrivateOrLoopbackIp,
  resolveIpIntelligence,
  resolveLeadProfileById,
  sanitizePublicPath,
  verifyVisitorToken,
} from '@/lib/ipIntelligence';
import { SESSION_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/adminAuth';
import {
  getCachedIpOrg,
  recordFilteredBot,
  recordPageview,
  setCachedIpOrg,
} from '@/lib/analyticsDb';
import { sendInstantLeadAlert } from '@/lib/notify';

const RECENT_BEACONS = new Map<string, number>();
const BEACON_DEDUPE_MS = 10_000;
const MAX_RECENT_BEACONS = 5_000;

const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_MIN = 60;

const ALERT_COOLDOWN = new Map<string, number>();
const ALERT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

function pruneExpiryMap(map: Map<string, number>, maxSize: number, now: number) {
  if (map.size < maxSize / 2) return;
  for (const [k, exp] of map.entries()) {
    if (now >= exp) map.delete(k);
  }
  while (map.size >= maxSize) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

function isTrustedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  try {
    const u = new URL(origin);
    const host = u.hostname.toLowerCase();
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

function parseAttrCookie(raw?: string): Record<string, string | undefined> {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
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

function cleanStr(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get('origin');
    if (!isTrustedOrigin(origin)) {
      return NextResponse.json({ error: 'Untrusted origin' }, { status: 403 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    const cleanPath = sanitizePublicPath(cleanStr(body.path, 300));
    if (!cleanPath) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'private_route' }, { status: 202 });
    }

    const sessionId = cleanStr(body.session_id, 80);
    if (!sessionId || sessionId.length < 8) {
      return NextResponse.json({ error: 'Valid session_id is required' }, { status: 400 });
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

    pruneExpiryMap(RECENT_BEACONS, MAX_RECENT_BEACONS, now);
    const dedupeKey = `${sessionId}:${cleanPath}`;
    const recentExp = RECENT_BEACONS.get(dedupeKey);
    if (recentExp && recentExp > now) {
      return NextResponse.json({ ok: true, deduplicated: true }, { status: 202 });
    }
    RECENT_BEACONS.set(dedupeKey, now + BEACON_DEDUPE_MS);

    const lastTouch = parseAttrCookie(request.cookies.get('slc_attr_last')?.value);
    const firstTouch = parseAttrCookie(request.cookies.get('slc_attr_first')?.value);

    const rawReferrer = cleanStr(body.referrer, 500);
    const classifiedRef = classifyExternalReferrer(rawReferrer);

    const utmSource =
      cleanStr(body.utm_source, 150) ||
      cleanStr(lastTouch.utm_source, 150) ||
      cleanStr(firstTouch.utm_source, 150) ||
      null;
    const utmMedium =
      cleanStr(body.utm_medium, 150) ||
      cleanStr(lastTouch.utm_medium, 150) ||
      cleanStr(firstTouch.utm_medium, 150) ||
      null;
    const utmCampaign =
      cleanStr(body.utm_campaign, 200) ||
      cleanStr(lastTouch.utm_campaign, 200) ||
      cleanStr(firstTouch.utm_campaign, 200) ||
      null;
    const utmContent =
      cleanStr(body.utm_content, 150) ||
      cleanStr(lastTouch.utm_content, 150) ||
      null;
    const utmTerm = cleanStr(body.utm_term, 150);

    const rawClickId = cleanStr(body.click_id_type, 16);
    const clickIdType: 'fbclid' | 'gclid' | null =
      rawClickId === 'fbclid' || rawClickId === 'gclid'
        ? rawClickId
        : lastTouch.fbclid || firstTouch.fbclid
        ? 'fbclid'
        : lastTouch.gclid || firstTouch.gclid
        ? 'gclid'
        : null;

    const rawDevice = cleanStr(body.device_type, 16);
    const deviceType: 'mobile' | 'tablet' | 'desktop' =
      rawDevice === 'mobile' || rawDevice === 'tablet' ? rawDevice : 'desktop';

    const visitorToken = cleanStr(body.visitor_token, 200);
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

    const highIntent = isHighIntentPath(cleanPath);
    const stored = recordPageview({
      visitorHash,
      ipHash,
      sessionId,
      path: cleanPath,
      referrerHost: classifiedRef?.host || cleanStr(lastTouch.referrerHost, 120) || null,
      referrerMedium: classifiedRef?.medium || null,
      utmSource: utmSource || classifiedRef?.source || null,
      utmMedium: utmMedium || classifiedRef?.medium || null,
      utmCampaign,
      utmContent,
      utmTerm,
      clickIdType,
      deviceType,
      countryCode: ipIntel.countryCode,
      region: ipIntel.region,
      city: ipIntel.city,
      orgName: ipIntel.orgName,
      orgDomain: ipIntel.orgDomain,
      asn: ipIntel.asn,
      isBusinessNetwork: ipIntel.isBusinessNetwork,
      isHighIntentPage: highIntent,
      leadRefId: verifiedLeadId,
      leadMatchSource: verifiedLeadId ? 'signed_token' : null,
    });

    // Deduplicated 24h real-time Slack/webhook radar alerts for returning named leads or corporate BOFU hits
    if (highIntent) {
      pruneExpiryMap(ALERT_COOLDOWN, 2_000, now);

      if (verifiedLeadId) {
        const alertKey = `lead:${verifiedLeadId}`;
        const exp = ALERT_COOLDOWN.get(alertKey);
        if (!exp || exp <= now) {
          ALERT_COOLDOWN.set(alertKey, now + ALERT_COOLDOWN_MS);
          const profile = resolveLeadProfileById(verifiedLeadId);
          if (profile) {
            void sendInstantLeadAlert({
              event: 'returning_lead_visit',
              headline: `RETURNING LEAD ON SITE: ${profile.name}${profile.company ? ` — ${profile.company}` : ''}`,
              fields: {
                Page: cleanPath,
                Email: profile.email || 'Outbound prospect',
                Stage: profile.arr || profile.status,
                Source: utmSource || classifiedRef?.source || 'direct',
                Location: [ipIntel.city, ipIntel.region].filter(Boolean).join(', ') || 'Unknown',
              },
            });
          }
        }
      } else if (ipIntel.isBusinessNetwork && ipIntel.orgName) {
        const alertKey = `org:${ipIntel.orgName.toLowerCase()}`;
        const exp = ALERT_COOLDOWN.get(alertKey);
        if (!exp || exp <= now) {
          ALERT_COOLDOWN.set(alertKey, now + ALERT_COOLDOWN_MS);
          void sendInstantLeadAlert({
            event: 'company_radar_hit',
            headline: `COMPANY RADAR HIT: ${ipIntel.orgName}`,
            fields: {
              Page: cleanPath,
              Domain: ipIntel.orgDomain || 'N/A',
              Location: [ipIntel.city, ipIntel.region, ipIntel.countryCode]
                .filter(Boolean)
                .join(', ') || 'Unknown',
              Source: utmSource || classifiedRef?.source || 'direct',
            },
          });
        }
      }
    }

    return NextResponse.json({ ok: true, stored }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: true, stored: false }, { status: 202 });
  }
}
