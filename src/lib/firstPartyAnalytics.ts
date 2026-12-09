'use client';

export const INTERNAL_TEAM_COOKIE = 'slc_internal_team';
export const EXCLUDE_SELF_STORAGE_KEY = 'slc_exclude_self';

const RESTRICTED_PATH_RE = /^\/(admin|unlock|api|_next)(\/|$)/i;
const SESSION_ID_KEY = 'slc_fp_sid';
const VISITOR_TOKEN_KEY = 'slc_vt_token';
const UTM_SESSION_KEY = 'slc_fp_utm';

function readCookieValue(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function isSelfExcluded(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = window.localStorage?.getItem(EXCLUDE_SELF_STORAGE_KEY);
    if (stored === '0') return false;
    if (stored === '1') return true;
  } catch {
    // ignore private-mode storage errors
  }
  return readCookieValue(INTERNAL_TEAM_COOKIE) === '1';
}

export function setSelfExcluded(excluded: boolean): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    window.localStorage?.setItem(EXCLUDE_SELF_STORAGE_KEY, excluded ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${INTERNAL_TEAM_COOKIE}=${excluded ? '1' : '0'}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function autoExcludeAdminBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = window.localStorage?.getItem(EXCLUDE_SELF_STORAGE_KEY);
    if (stored === '0') return false;
  } catch {
    // ignore storage errors
  }
  setSelfExcluded(true);
  return true;
}

let lastSentPath = '';
let lastSentAt = 0;
const CLIENT_DEDUPE_MS = 2_000;

interface StoredUtms {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  click_id_type: 'fbclid' | 'gclid' | null;
}

export function isSuppressedAnalyticsPath(pathname?: string): boolean {
  const path =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname || '/' : '/');
  return RESTRICTED_PATH_RE.test(path);
}

function safeGet(storage: Storage | undefined, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeSet(storage: Storage | undefined, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // Ignore restricted/private-mode storage errors
  }
}

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return '';
  const ss = typeof sessionStorage !== 'undefined' ? sessionStorage : undefined;
  const existing = safeGet(ss, SESSION_ID_KEY);
  if (existing && existing.length >= 8) return existing;

  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `slc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  safeSet(ss, SESSION_ID_KEY, generated);
  return generated;
}

export function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk|(android(?!.*mobi))/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return 'mobile';
  return 'desktop';
}

export function captureVisitorTokenFromUrl(): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const vt = params.get('vt')?.trim();
  if (!vt || vt.length < 16 || vt.length > 200) return;

  const ss = typeof sessionStorage !== 'undefined' ? sessionStorage : undefined;
  const ls = typeof localStorage !== 'undefined' ? localStorage : undefined;
  safeSet(ss, VISITOR_TOKEN_KEY, vt);
  safeSet(ls, VISITOR_TOKEN_KEY, vt);

  // Strip ?vt from URL bar so forwarding the link never cross-tags another person
  try {
    params.delete('vt');
    const remaining = params.toString();
    const nextUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', nextUrl);
  } catch {
    // Non-fatal history guard
  }
}

export function getStoredVisitorToken(): string | null {
  if (typeof window === 'undefined') return null;
  const ss = typeof sessionStorage !== 'undefined' ? sessionStorage : undefined;
  const ls = typeof localStorage !== 'undefined' ? localStorage : undefined;
  return safeGet(ss, VISITOR_TOKEN_KEY) || safeGet(ls, VISITOR_TOKEN_KEY);
}

function getAttributionParams(): StoredUtms {
  const empty: StoredUtms = {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_content: null,
    utm_term: null,
    click_id_type: null,
  };
  if (typeof window === 'undefined') return empty;

  const params = new URLSearchParams(window.location.search);
  const hasLive =
    params.has('utm_source') ||
    params.has('utm_medium') ||
    params.has('utm_campaign') ||
    params.has('utm_content') ||
    params.has('utm_term') ||
    params.has('fbclid') ||
    params.has('gclid');

  const ss = typeof sessionStorage !== 'undefined' ? sessionStorage : undefined;

  if (hasLive) {
    const live: StoredUtms = {
      utm_source: params.get('utm_source')?.trim() || null,
      utm_medium: params.get('utm_medium')?.trim() || null,
      utm_campaign: params.get('utm_campaign')?.trim() || null,
      utm_content: params.get('utm_content')?.trim() || null,
      utm_term: params.get('utm_term')?.trim() || null,
      click_id_type: params.has('fbclid') ? 'fbclid' : params.has('gclid') ? 'gclid' : null,
    };
    safeSet(ss, UTM_SESSION_KEY, JSON.stringify(live));
    return live;
  }

  const cached = safeGet(ss, UTM_SESSION_KEY);
  if (cached) {
    try {
      return { ...empty, ...(JSON.parse(cached) as Partial<StoredUtms>) };
    } catch {
      return empty;
    }
  }
  return empty;
}

function dispatchBeacon(endpoint: string, payload: Record<string, unknown>): void {
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    if (typeof fetch === 'function') {
      void fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
        credentials: 'same-origin',
      }).catch(() => {});
    }
  } catch {
    // Non-blocking telemetry
  }
}

export function sendFirstPartyPageview(pathname?: string): void {
  if (typeof window === 'undefined') return;
  if (isSelfExcluded()) return;
  const cleanPath = (pathname ?? window.location.pathname ?? '/').split('?')[0].split('#')[0] || '/';
  if (isSuppressedAnalyticsPath(cleanPath)) return;

  const now = Date.now();
  if (cleanPath === lastSentPath && now - lastSentAt < CLIENT_DEDUPE_MS) return;
  lastSentPath = cleanPath;
  lastSentAt = now;

  const attr = getAttributionParams();
  dispatchBeacon('/api/analytics/beacon', {
    path: cleanPath.slice(0, 200),
    session_id: getOrCreateSessionId(),
    referrer: typeof document !== 'undefined' && document.referrer ? document.referrer.slice(0, 500) : null,
    utm_source: attr.utm_source,
    utm_medium: attr.utm_medium,
    utm_campaign: attr.utm_campaign,
    utm_content: attr.utm_content,
    utm_term: attr.utm_term,
    click_id_type: attr.click_id_type,
    device_type: detectDeviceType(),
    visitor_token: getStoredVisitorToken(),
  });
}

export interface EngagementEventInput {
  path?: string;
  event_kind: 'summary' | 'interaction' | 'funnel_step';
  page_variant?: string | null;
  event_name?: string | null;
  target_id?: string | null;
  section_id?: string | null;
  dwell_sec?: number | null;
  max_scroll_pct?: number | null;
  section_dwell?: Record<string, number>;
  meta?: Record<string, string | number | boolean | null>;
}

export function sendFirstPartyEngagement(input: EngagementEventInput): void {
  if (typeof window === 'undefined') return;
  if (isSelfExcluded()) return;
  const cleanPath = (input.path ?? window.location.pathname ?? '/').split('?')[0].split('#')[0] || '/';
  if (isSuppressedAnalyticsPath(cleanPath)) return;

  const attr = getAttributionParams();
  dispatchBeacon('/api/analytics/engagement', {
    path: cleanPath.slice(0, 200),
    session_id: getOrCreateSessionId(),
    event_kind: input.event_kind,
    page_variant: input.page_variant ?? null,
    event_name: input.event_name ?? null,
    target_id: input.target_id ?? null,
    section_id: input.section_id ?? null,
    dwell_sec: input.dwell_sec ?? null,
    max_scroll_pct: input.max_scroll_pct ?? null,
    ...(input.section_dwell ? { section_dwell: input.section_dwell } : {}),
    ...(input.meta ? { meta: input.meta } : {}),
    device_type: detectDeviceType(),
    utm_source: attr.utm_source,
    utm_campaign: attr.utm_campaign,
    click_id_type: attr.click_id_type,
    visitor_token: getStoredVisitorToken(),
  });
}
