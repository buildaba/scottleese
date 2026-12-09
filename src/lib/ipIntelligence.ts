import crypto from 'node:crypto';
import { getCachedFunnelSettings, readStore } from './store';

export interface IpIntelligence {
  countryCode: string | null;
  region: string | null;
  city: string | null;
  asn: string | null;
  orgName: string | null;
  orgDomain: string | null;
  isBusinessNetwork: boolean;
}

export interface ClassifiedReferrer {
  host: string;
  source: string;
  medium: 'llm' | 'organic_search' | 'social' | 'directory' | 'referral';
}

export interface ResolvedLeadProfile {
  id: string;
  kind:
    | 'audit'
    | 'advisory'
    | 'recruiting'
    | 'speaking'
    | 'media'
    | 'subscriber'
    | 'outbound';
  name: string;
  company: string | null;
  email: string | null;
  arr: string | null;
  status: string;
  funnel: string | null;
  createdAt: string;
}

const IP_ORG_MEM_CACHE = new Map<string, { value: IpIntelligence; expiresAt: number }>();
const MAX_MEM_CACHE = 2_000;
const MEM_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const DB_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const RESTRICTED_PRIVATE_PATH_RE = /^\/(admin|unlock|api|_next)(\/|$)/i;

const HIGH_INTENT_PATH_RE =
  /^\/(audit|advisory|talent|speaking|media|case-studies|events|invest)(\/|$)/i;

const BOT_USER_AGENT_RE =
  /(googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebot|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher|ia_archiver|linkedinbot|twitterbot|slackbot|discordbot|whatsapp|telegrambot|applebot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|gptbot|oai-searchbot|claudebot|anthropic-ai|perplexitybot|ccbot|screaming frog|headlesschrome|phantomjs|playwright|puppeteer|lighthouse|gtmetrix|pingdom|uptimerobot|statuscake|datadog|newrelicpinger|site24x7|curl\/|wget\/|python-requests|python-urllib|axios\/|go-http-client|node-fetch|undici|java\/|okhttp|scrapy|postmanruntime)/i;

const RESIDENTIAL_AND_CLOUD_ISP_RE =
  /\b(comcast|xfinity|charter|spectrum|at&t|att services|verizon|t-mobile|tmobile|sprint|cox communications|centurylink|lumen|qwest|frontier communications|altice|optimum|cablevision|windstream|mediacom|suddenlink|wow!|wideopenwest|rcn|astound|armstrong|breezeline|atlantic broadband|consolidated communications|brightspeed|earthlink|dish wireless|boost mobile|cricket wireless|mint mobile|us cellular|metropcs|starlink|spacex|hughesnet|viasat|google fiber|sonic\.net|ting fiber|ziply|metronet|c spire|bell canada|rogers communications|telus|shaw communications|videotron|british telecommunications|bt group|virgin media|sky uk|talktalk|vodafone|orange s\.a\.|deutsche telekom|telefonica|telstra|optus|amazon\.com|amazon technologies|amazon data services|aws|google llc|google cloud|microsoft corporation|microsoft azure|cloudflare|fastly|digitalocean|linode|akamai|hetzner|ovh|vultr|oracle corporation|ibm cloud|alibaba|tencent|apple inc|icloud private relay|meta platforms|facebook|rackspace|godaddy|zscaler|netskope|palo alto networks|mullvad|nordvpn|expressvpn|proton ag|private internet access|surfshark|cyberghost|windscribe|datacamp|m247|packethub|cdn77|serverius|tzulo|g-core|psychz|quadranet|zenlayer|frantech|buyvm|sharktech|melbikomas|hurricane electric|cogent communications|ntt america|level 3|tata communications|telia|gtt communications|choopa|leaseweb|scaleway|contabo|hostinger|bluehost|siteground|dreamhost|fly\.io|render|railway|vercel|netlify|heroku|github|gitlab|openai|anthropic|bytedance|ripe ncc|american registry for internet numbers|arin|apnic|lacnic|afrinic|iana|bell south|bellsouth|sbc internet)\b/i;

const GENERIC_EMAIL_DOMAINS = new Set([
  'arin.net',
  'ripe.net',
  'apnic.net',
  'lacnic.net',
  'afrinic.net',
  'iana.org',
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'me.com',
  'aol.com',
  'protonmail.com',
  'proton.me',
  'comcast.net',
  'att.net',
  'verizon.net',
  'cox.net',
  'charter.net',
]);

const GENERIC_RDAP_NETNAME_RE =
  /^(net-|ripe-|apnic-|lacnic-|afrinic-|arin-|dynamic|pool|dhcp|broadband|dsl|cable|static|res-|cust-|ip-|block-|unknown)/i;

// Always-automated ad-review & hyperscaler crawler ASNs (dropped even with UTMs/fbclid)
const ALWAYS_AUTOMATED_CRAWLER_ASNS = new Set([
  'AS32934', // Meta Platforms / Facebook ad-review & link crawlers
  'AS63293', // Meta Platforms / Facebook edge & Ireland crawlers
  'AS54115', // Facebook / Meta infrastructure
  'AS16509', // Amazon AWS
  'AS14618', // Amazon AWS
  'AS15169', // Google LLC / Cloud
  'AS396982', // Google Cloud
  'AS8075', // Microsoft Azure
]);

const ALWAYS_AUTOMATED_CRAWLER_ORG_RE =
  /\b(meta platforms|facebook|instagram|amazon\.com|amazon data services|amazon technologies|google cloud|microsoft corporation|microsoft azure)\b/i;

const AUTOMATED_DATACENTER_ASNS = new Set([
  'AS14061', // DigitalOcean
  'AS24940', // Hetzner
  'AS16276', // OVH
  'AS63949', // Linode / Akamai Cloud
  'AS20473', // Choopa / Vultr
  'AS9009', // M247
]);

const AUTOMATED_DATACENTER_ORG_RE =
  /\b(digitalocean|hetzner|ovh|linode|vultr|choopa|m247|packethub|leaseweb|scaleway|contabo|oracle corporation|alibaba|tencent|zenlayer|psychz|quadranet|serverius|frantech)\b/i;

const INTERNAL_HOSTS = new Set([
  'scottleese.com',
  'www.scottleese.com',
  'scottleeseconsulting.com',
  'www.scottleeseconsulting.com',
  'localhost',
  '127.0.0.1',
]);

const SAFE_LEAD_ID_RE = /^[a-zA-Z0-9_-]{3,80}$/;

function getSigningSecret(): string {
  return (
    process.env.VISITOR_TOKEN_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    `slc-vt-v1:${process.env.ADMIN_PASSWORD || 'scott2026'}:${process.env.META_PIXEL_ID || 'scottleese'}`
  );
}

function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function normalizeIp(rawIp: string | null | undefined): string {
  if (!rawIp || typeof rawIp !== 'string') return '';
  let ip = rawIp.split(',')[0].trim();
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  return ip;
}

export function isPrivateOrLoopbackIp(rawIp: string): boolean {
  const ip = normalizeIp(rawIp).toLowerCase();
  if (!ip || ip === 'unknown' || ip === '::1' || ip === 'localhost') return true;
  if (
    ip.startsWith('127.') ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.')
  ) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip)) return true; // RFC 6598 CGNAT / Railway mesh
  if (ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80:')) return true;
  return false;
}

export function extractClientIp(headers: Headers): string {
  const cfIp = headers.get('cf-ray') ? headers.get('cf-connecting-ip') : null;
  const xff = headers.get('x-forwarded-for');
  const xffList = xff ? xff.split(',').map((s) => s.trim()) : [];
  const candidates = [cfIp, ...xffList, headers.get('x-real-ip')];
  for (const candidate of candidates) {
    const ip = normalizeIp(candidate);
    if (ip && !isPrivateOrLoopbackIp(ip)) return ip;
  }
  return normalizeIp(xffList[0] || headers.get('x-real-ip') || '');
}

export function hashIpForCache(ip: string): string {
  return crypto
    .createHash('sha256')
    .update(`ipcache:${getSigningSecret()}:${normalizeIp(ip)}`)
    .digest('hex');
}

export function createDailyVisitorHash(ip: string, userAgent = '', dateOverride?: string): string {
  const day = dateOverride || new Date().toISOString().slice(0, 10);
  return crypto
    .createHash('sha256')
    .update(
      `visitor:${day}:${getSigningSecret()}:${normalizeIp(ip)}:${String(userAgent).slice(0, 160)}`
    )
    .digest('hex')
    .slice(0, 32);
}

export function isExcludedInternalIp(ip: string | null | undefined): boolean {
  if (!ip || isPrivateOrLoopbackIp(ip)) return false;
  const list = getCachedFunnelSettings().excludedIpHashes || [];
  if (list.length === 0) return false;
  return list.includes(hashIpForCache(ip));
}

export function buildRecentVisitorHashesForIp(
  ip: string,
  userAgent = '',
  lookbackDays = 90
): string[] {
  const normalized = normalizeIp(ip);
  if (!normalized) return [];
  const hashes = new Set<string>();
  const now = new Date();
  // Include +1 day to cover UTC boundary differences
  for (let offset = -1; offset <= lookbackDays; offset++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset));
    const day = d.toISOString().slice(0, 10);
    hashes.add(createDailyVisitorHash(normalized, userAgent, day));
  }
  return Array.from(hashes);
}

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent || typeof userAgent !== 'string') return true;
  const trimmed = userAgent.trim();
  if (trimmed.length < 8) return true;
  return BOT_USER_AGENT_RE.test(trimmed);
}

export function isAutomatedDatacenterTraffic(
  ipIntel: IpIntelligence | null | undefined,
  attribution: {
    utmSource?: string | null;
    clickIdType?: string | null;
    visitorToken?: string | null;
  } = {}
): boolean {
  if (!ipIntel) return false;
  if (attribution.visitorToken) return false;

  const asn = (ipIntel.asn || '').trim().toUpperCase();
  const org = (ipIntel.orgName || '').trim();

  if (
    (asn && ALWAYS_AUTOMATED_CRAWLER_ASNS.has(asn)) ||
    (org && ALWAYS_AUTOMATED_CRAWLER_ORG_RE.test(org))
  ) {
    return true;
  }

  const hasPaidMarker = Boolean(
    (attribution.utmSource && attribution.utmSource.trim().length > 0) ||
      (attribution.clickIdType && attribution.clickIdType.trim().length > 0)
  );
  if (hasPaidMarker) return false;

  if (asn && AUTOMATED_DATACENTER_ASNS.has(asn)) return true;
  if (org && AUTOMATED_DATACENTER_ORG_RE.test(org)) return true;
  return false;
}

export function sanitizePublicPath(rawPath: string | null | undefined): string | null {
  if (!rawPath || typeof rawPath !== 'string') return null;
  const withoutQuery = rawPath.split('?')[0].split('#')[0].trim();
  if (!withoutQuery.startsWith('/')) return null;
  let collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    collapsed = collapsed.slice(0, -1);
  }
  if (collapsed.length > 200) collapsed = collapsed.slice(0, 200);
  if (RESTRICTED_PRIVATE_PATH_RE.test(collapsed)) return null;
  return collapsed;
}

export function isHighIntentPath(pathname: string): boolean {
  return HIGH_INTENT_PATH_RE.test(pathname);
}

export function classifyExternalReferrer(
  rawReferer: string | null | undefined
): ClassifiedReferrer | null {
  if (!rawReferer || typeof rawReferer !== 'string') return null;
  const trimmed = rawReferer.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (!host || INTERNAL_HOSTS.has(host) || host.endsWith('.railway.app')) {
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

  // Directories & Review Platforms
  if (host === 'g2.com' || host.endsWith('.g2.com')) {
    return { source: 'g2', medium: 'directory', host };
  }
  if (host === 'clutch.co' || host.endsWith('.clutch.co')) {
    return { source: 'clutch', medium: 'directory', host };
  }
  if (host === 'ecosystem.hubspot.com' || host.endsWith('.hubspot.com')) {
    return { source: 'hubspot', medium: 'directory', host };
  }

  // Social & Owned Media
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

export function classifyOrganization(rawOrg: string | null | undefined): {
  asn: string | null;
  orgName: string | null;
  isBusinessNetwork: boolean;
} {
  if (!rawOrg || typeof rawOrg !== 'string') {
    return { asn: null, orgName: null, isBusinessNetwork: false };
  }
  const trimmed = rawOrg.trim();
  const asnMatch = trimmed.match(/^(AS\d+)\s+(.+)$/i);
  const asn = asnMatch ? asnMatch[1].toUpperCase() : null;
  const orgName = (asnMatch ? asnMatch[2] : trimmed).trim().slice(0, 140);

  if (!orgName || orgName.length < 3) {
    return { asn, orgName: null, isBusinessNetwork: false };
  }

  const isIspOrCloud = RESIDENTIAL_AND_CLOUD_ISP_RE.test(orgName);
  return {
    asn,
    orgName,
    isBusinessNetwork: !isIspOrCloud,
  };
}

function pruneMemCache(now: number) {
  if (IP_ORG_MEM_CACHE.size < MAX_MEM_CACHE / 2) return;
  for (const [k, entry] of IP_ORG_MEM_CACHE.entries()) {
    if (now >= entry.expiresAt) IP_ORG_MEM_CACHE.delete(k);
  }
  while (IP_ORG_MEM_CACHE.size >= MAX_MEM_CACHE) {
    const oldest = IP_ORG_MEM_CACHE.keys().next().value;
    if (oldest === undefined) break;
    IP_ORG_MEM_CACHE.delete(oldest);
  }
}

export function clearIpIntelMemCache(): void {
  IP_ORG_MEM_CACHE.clear();
}

export function getActiveIpinfoToken(): string {
  const fromEnv = (process.env.IPINFO_TOKEN || '').trim();
  if (fromEnv) return fromEnv;
  return (getCachedFunnelSettings().ipinfoToken || '').trim();
}

interface RdapEntity {
  roles?: string[];
  vcardArray?: unknown[];
  entities?: RdapEntity[];
}

interface RdapResponse {
  name?: string;
  country?: string;
  arin_originas0_originautnums?: number[];
  entities?: RdapEntity[];
}

function parseVcardFields(vcardArray: unknown): {
  fn: string | null;
  org: string | null;
  kind: string | null;
  emails: string[];
  city: string | null;
  region: string | null;
} {
  const out = {
    fn: null as string | null,
    org: null as string | null,
    kind: null as string | null,
    emails: [] as string[],
    city: null as string | null,
    region: null as string | null,
  };
  if (!Array.isArray(vcardArray) || !Array.isArray(vcardArray[1])) return out;
  for (const row of vcardArray[1]) {
    if (!Array.isArray(row) || row.length < 4) continue;
    const key = typeof row[0] === 'string' ? row[0].toLowerCase() : '';
    const params = row[1] && typeof row[1] === 'object' ? (row[1] as Record<string, unknown>) : {};
    const val = row[3];
    if (key === 'fn' && typeof val === 'string' && val.trim() && !out.fn) {
      out.fn = val.trim();
    } else if (key === 'org' && typeof val === 'string' && val.trim() && !out.org) {
      out.org = val.trim();
    } else if (key === 'kind' && typeof val === 'string' && val.trim() && !out.kind) {
      out.kind = val.trim().toLowerCase();
    } else if (key === 'email' && typeof val === 'string' && val.includes('@')) {
      out.emails.push(val.trim().toLowerCase());
    } else if (key === 'adr') {
      if (Array.isArray(val)) {
        if (typeof val[3] === 'string' && val[3].trim() && !out.city) out.city = val[3].trim();
        if (typeof val[4] === 'string' && val[4].trim() && !out.region) out.region = val[4].trim();
      }
      if (!out.city && !out.region && typeof params.label === 'string') {
        // ARIN multi-line label often ends with: City\nST\nZIP\nCountry
        const lines = params.label
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length >= 4) {
          const maybeRegion = lines[lines.length - 3];
          const maybeCity = lines[lines.length - 4];
          if (/^[A-Z]{2}$/.test(maybeRegion) && /^[A-Za-z .'-]{2,40}$/.test(maybeCity)) {
            out.city = maybeCity;
            out.region = maybeRegion;
          }
        }
      }
    }
  }
  return out;
}

function collectRdapEntities(entities: RdapEntity[] | undefined, depth = 0): RdapEntity[] {
  if (!Array.isArray(entities) || depth > 2) return [];
  const flat: RdapEntity[] = [];
  for (const ent of entities) {
    if (!ent || typeof ent !== 'object') continue;
    flat.push(ent);
    if (Array.isArray(ent.entities)) {
      flat.push(...collectRdapEntities(ent.entities, depth + 1));
    }
  }
  return flat;
}

async function lookupViaRdap(ip: string, baseline: IpIntelligence): Promise<IpIntelligence | null> {
  try {
    const res = await fetch(`https://rdap.org/ip/${encodeURIComponent(ip)}`, {
      method: 'GET',
      headers: {
        Accept: 'application/rdap+json, application/json',
        'User-Agent': 'ScottLeeseAnalytics/1.0 (+https://www.scottleese.com)',
      },
      signal: AbortSignal.timeout(1_600),
    });
    if (!res.ok) return null;

    const data = (await res.json()) as RdapResponse;
    const allEntities = collectRdapEntities(data.entities);

    let bestOrg: string | null = null;
    let bestCity: string | null = null;
    let bestRegion: string | null = null;
    let bestDomain: string | null = null;

    // 1. Prefer explicit registrant org entity (skipping RIPE/ARIN maintainer handles like *-MNT)
    for (const ent of allEntities) {
      const roles = Array.isArray(ent.roles) ? ent.roles.map((r) => r.toLowerCase()) : [];
      const vc = parseVcardFields(ent.vcardArray);
      const isRegistrant = roles.includes('registrant');
      const isHandleLike = Boolean(vc.fn && /-(MNT|RIPE|ARIN|APNIC|LACNIC|AFRINIC)$/i.test(vc.fn));

      if (isRegistrant && vc.fn && !isHandleLike) {
        if (!bestOrg || vc.kind === 'org') {
          bestOrg = vc.fn;
          if (vc.city) bestCity = vc.city;
          if (vc.region) bestRegion = vc.region;
        }
      }
      if (!bestOrg && vc.org && !/^(ORG-|MNT-)/i.test(vc.org)) {
        bestOrg = vc.org;
      }

      if (!bestDomain) {
        for (const em of vc.emails) {
          const dom = em.split('@')[1]?.trim().toLowerCase();
          if (
            dom &&
            /^[a-z0-9.-]+\.[a-z]{2,}$/.test(dom) &&
            !GENERIC_EMAIL_DOMAINS.has(dom) &&
            !RESIDENTIAL_AND_CLOUD_ISP_RE.test(dom)
          ) {
            bestDomain = dom;
            break;
          }
        }
      }
    }

    // 2. Fallback to RDAP netblock name only if it looks like a real org handle
    if (!bestOrg && typeof data.name === 'string') {
      const candidate = data.name.trim();
      if (candidate.length >= 3 && !GENERIC_RDAP_NETNAME_RE.test(candidate)) {
        bestOrg = candidate;
      }
    }

    const originAs =
      Array.isArray(data.arin_originas0_originautnums) &&
      typeof data.arin_originas0_originautnums[0] === 'number'
        ? `AS${data.arin_originas0_originautnums[0]}`
        : null;

    const classified = classifyOrganization(bestOrg);
    const resolvedCountry =
      (typeof data.country === 'string' && data.country.trim().slice(0, 8)) ||
      baseline.countryCode;

    if (!classified.orgName && !resolvedCountry) return null;

    return {
      countryCode: resolvedCountry,
      region: baseline.region || (bestRegion ? bestRegion.slice(0, 64) : null),
      city: baseline.city || (bestCity ? bestCity.slice(0, 64) : null),
      asn: classified.asn || originAs,
      orgName: classified.orgName,
      orgDomain: classified.isBusinessNetwork ? bestDomain : null,
      isBusinessNetwork: classified.isBusinessNetwork,
    };
  } catch {
    return null;
  }
}

const RDAP_DB_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (allows faster upgrade when IPinfo is later added)

export async function resolveIpIntelligence(
  ip: string,
  headers: Headers,
  cacheOps?: {
    read: (ipHash: string) => IpIntelligence | null;
    write: (ipHash: string, intel: IpIntelligence, expiresAtIso: string) => void;
  }
): Promise<IpIntelligence> {
  const baseline: IpIntelligence = {
    countryCode: headers.get('cf-ipcountry')?.trim().slice(0, 8) || null,
    region:
      (headers.get('cf-region') || headers.get('cf-region-code'))?.trim().slice(0, 64) || null,
    city: headers.get('cf-ipcity')?.trim().slice(0, 64) || null,
    asn: null,
    orgName: null,
    orgDomain: null,
    isBusinessNetwork: false,
  };

  if (!ip || isPrivateOrLoopbackIp(ip)) return baseline;

  const now = Date.now();
  const ipHash = hashIpForCache(ip);
  const memHit = IP_ORG_MEM_CACHE.get(ipHash);
  if (memHit && now < memHit.expiresAt) {
    return memHit.value;
  }

  if (cacheOps) {
    const dbHit = cacheOps.read(ipHash);
    if (dbHit) {
      pruneMemCache(now);
      IP_ORG_MEM_CACHE.set(ipHash, { value: dbHit, expiresAt: now + MEM_CACHE_TTL_MS });
      return dbHit;
    }
  }

  let partial: IpIntelligence = baseline;
  const ipinfoToken = getActiveIpinfoToken();

  if (ipinfoToken) {
    try {
      const url = `https://ipinfo.io/${encodeURIComponent(ip)}/json?token=${encodeURIComponent(ipinfoToken)}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(1_500),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          country?: string;
          region?: string;
          city?: string;
          org?: string;
          company?: { name?: string; domain?: string };
        };

        const rawOrg =
          (data?.company && typeof data.company.name === 'string' && data.company.name) ||
          (typeof data?.org === 'string' ? data.org : '');
        const classified = classifyOrganization(rawOrg);
        const orgDomain =
          (data?.company &&
            typeof data.company.domain === 'string' &&
            data.company.domain.trim().slice(0, 120)) ||
          null;

        const resolved: IpIntelligence = {
          countryCode:
            (typeof data?.country === 'string' && data.country.trim().slice(0, 8)) ||
            baseline.countryCode,
          region: (typeof data?.region === 'string' && data.region.trim().slice(0, 64)) || baseline.region,
          city: (typeof data?.city === 'string' && data.city.trim().slice(0, 64)) || baseline.city,
          asn: classified.asn,
          orgName: classified.orgName,
          orgDomain,
          isBusinessNetwork: classified.isBusinessNetwork,
        };

        if (resolved.orgName) {
          pruneMemCache(now);
          IP_ORG_MEM_CACHE.set(ipHash, { value: resolved, expiresAt: now + MEM_CACHE_TTL_MS });
          if (cacheOps) {
            cacheOps.write(ipHash, resolved, new Date(now + DB_CACHE_TTL_MS).toISOString());
          }
          return resolved;
        }
        partial = resolved;
      }
    } catch {
      // Fall through to free RDAP fallback
    }
  }

  // Zero-key RDAP/ASN fallback when IPinfo is unconfigured, rate-limited, or missing org data
  const rdapResolved = await lookupViaRdap(ip, partial);
  const finalIntel = rdapResolved || partial;

  pruneMemCache(now);
  IP_ORG_MEM_CACHE.set(ipHash, { value: finalIntel, expiresAt: now + MEM_CACHE_TTL_MS });

  if (cacheOps && rdapResolved?.orgName) {
    cacheOps.write(ipHash, finalIntel, new Date(now + RDAP_DB_CACHE_TTL_MS).toISOString());
  }

  return finalIntel;
}

/**
 * Generates an opaque, tamper-proof HMAC-signed outbound visitor token (`?vt=...`)
 * for any lead/subscriber/prospect ID in slc-store.json — zero PII exposed in URLs.
 */
export function signVisitorToken(leadId: string): string {
  const cleanId = leadId.trim();
  if (!SAFE_LEAD_ID_RE.test(cleanId)) {
    throw new Error('Invalid leadId format for visitor token.');
  }
  const secret = getSigningSecret();
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`vt:v1:${cleanId}`)
    .digest('base64url')
    .slice(0, 22);
  return Buffer.from(`v1.${cleanId}.${sig}`, 'utf8').toString('base64url');
}

export function verifyVisitorToken(token: string | null | undefined): string | null {
  if (!token || typeof token !== 'string' || token.length < 16 || token.length > 200) {
    return null;
  }
  try {
    const decoded = Buffer.from(token.trim(), 'base64url').toString('utf8');
    const parts = decoded.split('.');
    if (parts.length !== 3 || parts[0] !== 'v1') return null;
    const [, leadId, providedSig] = parts;
    if (!SAFE_LEAD_ID_RE.test(leadId)) return null;

    const secret = getSigningSecret();
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`vt:v1:${leadId}`)
      .digest('base64url')
      .slice(0, 22);

    if (!safeTimingEqual(providedSig, expectedSig)) return null;
    return leadId;
  } catch {
    return null;
  }
}

export function appendVisitorTokenToUrl(rawUrl: string, leadId?: string | null): string {
  if (!leadId || !SAFE_LEAD_ID_RE.test(leadId.trim())) return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    if (
      !parsed.hostname.endsWith('scottleese.com') &&
      parsed.hostname !== 'localhost'
    ) {
      return rawUrl;
    }
    if (!parsed.searchParams.has('vt')) {
      parsed.searchParams.set('vt', signVisitorToken(leadId.trim()));
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function resolveLeadProfileById(leadId: string): ResolvedLeadProfile | null {
  const store = readStore();

  const audit = (store.auditLeads || []).find((l) => l.id === leadId);
  if (audit) {
    return {
      id: audit.id,
      kind: 'audit',
      name: audit.name,
      company: audit.company || null,
      email: audit.email,
      arr: audit.arr || null,
      status: audit.status,
      funnel: audit.sourceFunnel || '/audit',
      createdAt: audit.createdAt,
    };
  }

  const adv = (store.advisoryLeads || []).find((l) => l.id === leadId);
  if (adv) {
    return {
      id: adv.id,
      kind: 'advisory',
      name: adv.name,
      company: adv.company || null,
      email: adv.email,
      arr: adv.arr || null,
      status: adv.status,
      funnel: '/advisory',
      createdAt: adv.createdAt,
    };
  }

  const emp = (store.talentEmployers || []).find((l) => l.id === leadId);
  if (emp) {
    return {
      id: emp.id,
      kind: 'recruiting',
      name: emp.name,
      company: emp.company || null,
      email: emp.email,
      arr: emp.arrStage || null,
      status: emp.status,
      funnel: '/talent',
      createdAt: emp.createdAt,
    };
  }

  const spk = (store.speakingLeads || []).find((l) => l.id === leadId);
  if (spk) {
    return {
      id: spk.id,
      kind: 'speaking',
      name: spk.name,
      company: spk.organization || null,
      email: spk.email,
      arr: spk.budgetRange || null,
      status: spk.status,
      funnel: '/speaking',
      createdAt: spk.createdAt,
    };
  }

  const med = (store.mediaLeads || []).find((l) => l.id === leadId);
  if (med) {
    return {
      id: med.id,
      kind: 'media',
      name: med.name,
      company: med.company || null,
      email: med.email,
      arr: med.budgetRange || null,
      status: med.status,
      funnel: '/media',
      createdAt: med.createdAt,
    };
  }

  const sub = (store.subscribers || []).find((s) => s.id === leadId);
  if (sub) {
    return {
      id: sub.id,
      kind: 'subscriber',
      name: sub.email.split('@')[0] || sub.email,
      company: null,
      email: sub.email,
      arr: null,
      status: 'subscribed',
      funnel: sub.source || '/newsletter',
      createdAt: sub.createdAt,
    };
  }

  const out = (store.outboundProspects || []).find((p) => p.id === leadId);
  if (out) {
    return {
      id: out.id,
      kind: 'outbound',
      name: out.name,
      company: out.company || null,
      email: out.email || null,
      arr: null,
      status: 'outbound',
      funnel: 'outbound_link',
      createdAt: out.createdAt,
    };
  }

  return null;
}

export function listAllTrackableProfiles(): ResolvedLeadProfile[] {
  const store = readStore();
  const list: ResolvedLeadProfile[] = [];

  for (const a of store.auditLeads || []) {
    list.push({
      id: a.id,
      kind: 'audit',
      name: a.name,
      company: a.company || null,
      email: a.email,
      arr: a.arr || null,
      status: a.status,
      funnel: a.sourceFunnel || '/audit',
      createdAt: a.createdAt,
    });
  }
  for (const a of store.advisoryLeads || []) {
    list.push({
      id: a.id,
      kind: 'advisory',
      name: a.name,
      company: a.company || null,
      email: a.email,
      arr: a.arr || null,
      status: a.status,
      funnel: '/advisory',
      createdAt: a.createdAt,
    });
  }
  for (const e of store.talentEmployers || []) {
    list.push({
      id: e.id,
      kind: 'recruiting',
      name: e.name,
      company: e.company || null,
      email: e.email,
      arr: e.arrStage || null,
      status: e.status,
      funnel: '/talent',
      createdAt: e.createdAt,
    });
  }
  for (const o of store.outboundProspects || []) {
    list.push({
      id: o.id,
      kind: 'outbound',
      name: o.name,
      company: o.company || null,
      email: o.email || null,
      arr: null,
      status: 'outbound',
      funnel: 'outbound_link',
      createdAt: o.createdAt,
    });
  }
  for (const s of store.subscribers || []) {
    list.push({
      id: s.id,
      kind: 'subscriber',
      name: s.email,
      company: null,
      email: s.email,
      arr: null,
      status: 'subscribed',
      funnel: s.source || '/newsletter',
      createdAt: s.createdAt,
    });
  }

  return list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
