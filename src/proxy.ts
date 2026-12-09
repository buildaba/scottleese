import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/adminAuth';

const ATTRIBUTION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
  'gclid',
] as const;

const COOKIE_MAX_AGE_180D = 60 * 60 * 24 * 180;

const INTERNAL_HOSTS = new Set([
  'scottleese.com',
  'www.scottleese.com',
  'scottleeseconsulting.com',
  'www.scottleeseconsulting.com',
  'localhost',
  '127.0.0.1',
]);

interface ClassifiedReferrer {
  source: string;
  medium: 'llm' | 'organic_search' | 'social' | 'directory' | 'referral';
  host: string;
}

function classifyExternalReferrer(rawReferer: string | null, requestHost: string): ClassifiedReferrer | null {
  if (!rawReferer) return null;
  let parsed: URL;
  try {
    parsed = new URL(rawReferer);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const reqHost = requestHost.toLowerCase().split(':')[0].replace(/^www\./, '');
  if (!host || host === reqHost || INTERNAL_HOSTS.has(host) || host.endsWith('.railway.app')) {
    return null;
  }

  // LLM & AI Answer Engines
  if (host === 'chatgpt.com' || host === 'chat.openai.com' || host.endsWith('.openai.com')) {
    return { source: 'chatgpt', medium: 'llm', host };
  }
  if (host === 'perplexity.ai' || host.endsWith('.perplexity.ai')) {
    return { source: 'perplexity', medium: 'llm', host };
  }
  if (host === 'claude.ai' || host.endsWith('.claude.ai')) {
    return { source: 'claude', medium: 'llm', host };
  }
  if (host === 'gemini.google.com' || host === 'bard.google.com' || host === 'aistudio.google.com') {
    return { source: 'gemini', medium: 'llm', host };
  }
  if (host === 'copilot.microsoft.com') {
    return { source: 'copilot', medium: 'llm', host };
  }
  if (host === 'grok.com' || host === 'x.ai') {
    return { source: 'grok', medium: 'llm', host };
  }
  if (host === 'you.com' || host === 'poe.com') {
    return { source: host.split('.')[0], medium: 'llm', host };
  }

  // Organic Search Engines
  if (host === 'google.com' || /^google\.[a-z.]{2,}$/.test(host) || host.endsWith('.google.com')) {
    return { source: 'google', medium: 'organic_search', host };
  }
  if (host === 'bing.com' || host.endsWith('.bing.com')) {
    return { source: 'bing', medium: 'organic_search', host };
  }
  if (host === 'duckduckgo.com' || host.endsWith('.duckduckgo.com')) {
    return { source: 'duckduckgo', medium: 'organic_search', host };
  }
  if (host === 'search.yahoo.com' || host === 'search.brave.com') {
    return { source: host.split('.')[1], medium: 'organic_search', host };
  }

  // High-Intent Directories & Proof Platforms
  if (host === 'g2.com' || host.endsWith('.g2.com')) {
    return { source: 'g2', medium: 'directory', host };
  }
  if (host === 'clutch.co' || host.endsWith('.clutch.co')) {
    return { source: 'clutch', medium: 'directory', host };
  }
  if (host === 'ecosystem.hubspot.com' || host.endsWith('.hubspot.com')) {
    return { source: 'hubspot', medium: 'directory', host };
  }

  // Social & Owned Media Platforms
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com') || host === 'lnkd.in') {
    return { source: 'linkedin', medium: 'social', host };
  }
  if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') {
    return { source: 'youtube', medium: 'social', host };
  }
  if (host === 'instagram.com' || host.endsWith('.instagram.com')) {
    return { source: 'instagram', medium: 'social', host };
  }
  if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.me') {
    return { source: 'facebook', medium: 'social', host };
  }
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    return { source: 'tiktok', medium: 'social', host };
  }
  if (host === 'x.com' || host === 't.co' || host === 'twitter.com') {
    return { source: 'x', medium: 'social', host };
  }
  if (host === 'reddit.com' || host.endsWith('.reddit.com')) {
    return { source: 'reddit', medium: 'social', host };
  }

  return { source: host, medium: 'referral', host };
}

function isStaticOrApiPath(pathname: string): boolean {
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname === '/brief' ||
    pathname.startsWith('/brief/') ||
    pathname === '/unlock'
  ) {
    return true;
  }
  return /\.(?:png|jpg|jpeg|gif|webp|svg|ico|xml|txt|css|js|map|woff2?|ttf)$/i.test(pathname);
}

function attachServerAttributionCookies(request: NextRequest, response: NextResponse): NextResponse {
  const { pathname } = request.nextUrl;
  if (isStaticOrApiPath(pathname)) return response;

  const params = request.nextUrl.searchParams;
  const hasCampaignParams = ATTRIBUTION_KEYS.some((k) => params.has(k));
  const externalRef = classifyExternalReferrer(
    request.headers.get('referer'),
    request.headers.get('host') || request.nextUrl.host
  );

  if (!hasCampaignParams && !externalRef) return response;

  const isProd = process.env.NODE_ENV === 'production';
  const fbclid = params.get('fbclid') || undefined;
  const gclid = params.get('gclid') || undefined;
  const fbc = fbclid ? `fb.1.${Date.now()}.${fbclid}` : request.cookies.get('slc_fbc')?.value;

  const resolvedSource =
    params.get('utm_source')?.trim() ||
    externalRef?.source ||
    (fbclid ? 'facebook' : gclid ? 'google' : undefined);
  // Only classify as paid when explicit utm_medium or gclid is present; Meta adds fbclid to organic IG/FB links too
  const resolvedMedium =
    params.get('utm_medium')?.trim() ||
    (gclid ? 'paid' : externalRef?.medium || (fbclid ? 'social' : undefined));
  const resolvedCampaign =
    params.get('utm_campaign')?.trim() ||
    (externalRef ? `${externalRef.medium}_referral` : undefined);

  const touchPayload = JSON.stringify({
    utm_source: resolvedSource,
    utm_medium: resolvedMedium,
    utm_campaign: resolvedCampaign,
    utm_content: params.get('utm_content') || undefined,
    utm_term: params.get('utm_term') || undefined,
    fbclid,
    gclid,
    fbc,
    referrerHost: externalRef?.host,
    landingPath: pathname,
    capturedAt: new Date().toISOString(),
  });

  const cookieOpts = {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: COOKIE_MAX_AGE_180D,
  };

  // Preserve First-Touch forever (never overwrite if already set)
  if (!request.cookies.get('slc_attr_first')?.value) {
    response.cookies.set('slc_attr_first', touchPayload, cookieOpts);
  }
  // Always update Last-Touch when a new campaign click or external referral arrives
  response.cookies.set('slc_attr_last', touchPayload, cookieOpts);

  // Server-set first-party HttpOnly _fbc backup to mitigate Safari ITP client-JS cookie expiry
  if (fbc) {
    response.cookies.set('slc_fbc', fbc, cookieOpts);
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect Executive Admin UI and internal admin/Meta endpoints behind HMAC-signed HttpOnly session cookie
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAdminApi =
    pathname.startsWith('/api/admin') || pathname.startsWith('/api/meta');

  if (isAdminPage || isAdminApi) {
    const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const isValid = await verifyAdminSessionToken(sessionToken);
    if (isValid) {
      return NextResponse.next();
    }
    if (isAdminApi) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const unlockUrl = request.nextUrl.clone();
    unlockUrl.pathname = '/unlock';
    unlockUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(unlockUrl);
  }

  // Prevent search engines from ever indexing Railway's *.up.railway.app preview domain
  const reqHost = (request.headers.get('host') || request.nextUrl.host || '')
    .toLowerCase()
    .split(':')[0];
  const response = NextResponse.next();
  if (reqHost.endsWith('.railway.app')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  // All public site pages load without password friction while preserving 180-day HttpOnly
  // First-Touch/Last-Touch UTM, fbclid, gclid, and external AI/SEO Referer attribution cookies.
  return attachServerAttributionCookies(request, response);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|favicon-[0-9]+\\.png|icon\\.png|apple-touch-icon\\.png|robots\\.txt|sitemap\\.xml).*)',
  ],
};
