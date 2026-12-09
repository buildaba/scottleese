import dns from 'node:dns/promises';
import { isPrivateOrLoopbackIp } from '@/lib/ipIntelligence';
import type { LeadDossier } from '@/lib/store';

const FREEMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'ymail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'fastmail.com',
  'zoho.com',
  'hey.com',
  'pm.me',
  'comcast.net',
  'att.net',
  'verizon.net',
  'cox.net',
]);

const BLOCKED_TLDS = new Set([
  'local',
  'localhost',
  'internal',
  'lan',
  'home',
  'arpa',
  'example',
  'test',
  'invalid',
]);

const VALID_DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;

const STACK_SIGNATURES: Array<{ label: string; pattern: RegExp }> = [
  { label: 'HubSpot', pattern: /(?:hs-scripts\.com|js\.hsforms\.net|hbspt\.forms|hs-analytics\.net)/i },
  { label: 'Salesforce / Pardot', pattern: /(?:pi\.pardot\.com|salesforceliveagent|salesforce\.com\/servlet|force\.com\/)/i },
  { label: 'Marketo', pattern: /(?:munchkin\.marketo\.net|marketo\.com\/js)/i },
  { label: 'Intercom', pattern: /(?:widget\.intercom\.io|intercomcdn\.com)/i },
  { label: 'Drift', pattern: /(?:js\.driftt\.com|drift\.com\/)/i },
  { label: 'Chili Piper', pattern: /(?:js\.chilipiper\.com|chilipiper\.com)/i },
  { label: 'Calendly', pattern: /(?:assets\.calendly\.com|calendly\.com\/)/i },
  { label: 'Cal.com', pattern: /(?:app\.cal\.com|cal\.com\/embed)/i },
  { label: 'Segment', pattern: /(?:cdn\.segment\.com|analytics\.min\.js)/i },
  { label: 'Clearbit', pattern: /(?:tag\.clearbitscripts\.com|clearbit\.com)/i },
  { label: 'Apollo', pattern: /(?:assets\.apollo\.io)/i },
  { label: 'ZoomInfo', pattern: /(?:ws\.zoominfo\.com|zoominfo\.com\/)/i },
  { label: '6sense', pattern: /(?:j\.6sc\.co|6sense\.com)/i },
  { label: 'Warmly', pattern: /(?:warmly\.ai|opps-widget\.getwarmly)/i },
  { label: 'RB2B', pattern: /(?:rb2b\.com|b2bjsstore)/i },
  { label: 'PostHog', pattern: /(?:posthog\.com|i\.posthog\.com)/i },
  { label: 'Klaviyo', pattern: /(?:static\.klaviyo\.com)/i },
  { label: 'GA4 / GTM', pattern: /(?:googletagmanager\.com\/gtm|googletagmanager\.com\/gtag)/i },
];

const CAREERS_SIGNAL_RE =
  /(?:href=["'][^"']*\/(?:careers|jobs|join-us|open-roles)|greenhouse\.io|boards\.greenhouse|jobs\.lever\.co|jobs\.ashbyhq\.com|apply\.workable\.com|rippling\.com\/jobs|wellfound\.com\/company)/i;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 32 && n <= 126 ? String.fromCharCode(n) : ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractSafeCompanyDomain(websiteUrl?: string, email?: string): string | null {
  const candidates: string[] = [];

  if (websiteUrl && websiteUrl.trim()) {
    const raw = websiteUrl.trim();
    try {
      const parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password && !parsed.port) {
        candidates.push(parsed.hostname.toLowerCase().replace(/^www\./, ''));
      }
    } catch {
      // ignore malformed websiteUrl
    }
  }

  if (email && email.includes('@')) {
    const emailDomain = email.trim().toLowerCase().split('@')[1]?.trim() || '';
    if (emailDomain && !FREEMAIL_DOMAINS.has(emailDomain)) {
      candidates.push(emailDomain.replace(/^www\./, ''));
    }
  }

  for (const dom of candidates) {
    if (!dom || dom.length > 180) continue;
    if (FREEMAIL_DOMAINS.has(dom)) continue;
    if (!VALID_DOMAIN_RE.test(dom)) continue;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(dom) || dom.includes(':')) continue;
    const tld = dom.split('.').pop() || '';
    if (BLOCKED_TLDS.has(tld)) continue;
    if (dom === 'scottleese.com' || dom.endsWith('.scottleese.com')) continue;
    return dom;
  }

  return null;
}

async function isPublicResolvableDomain(domain: string): Promise<boolean> {
  try {
    const records = await dns.lookup(domain, { all: true });
    if (!Array.isArray(records) || records.length === 0) return false;
    for (const rec of records) {
      if (!rec.address || isPrivateOrLoopbackIp(rec.address)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

async function readBoundedHtml(res: Response, maxBytes = 250_000): Promise<string> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
    return '';
  }

  const reader = res.body?.getReader();
  if (!reader) {
    const txt = await res.text();
    return txt.slice(0, maxBytes);
  }

  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const remaining = maxBytes - total;
      chunks.push(value.byteLength > remaining ? value.subarray(0, remaining) : value);
      total += Math.min(value.byteLength, remaining);
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // ignore cancel errors
    }
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(combined);
}

async function fetchPublicHomepageHtml(domain: string): Promise<string | null> {
  if (!(await isPublicResolvableDomain(domain))) return null;

  const fetchOne = async (urlStr: string): Promise<Response | null> => {
    try {
      return await fetch(urlStr, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': 'ScottLeeseBriefingBot/1.0 (+https://www.scottleese.com)',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
        },
        signal: AbortSignal.timeout(2_300),
      });
    } catch {
      return null;
    }
  };

  let res = await fetchOne(`https://${domain}/`);
  if (!res) return null;

  // Follow at most one safe redirect on the same root domain (e.g. apex -> www)
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get('location');
    if (loc) {
      try {
        const nextUrl = new URL(loc, `https://${domain}/`);
        const nextHost = nextUrl.hostname.toLowerCase().replace(/^www\./, '');
        if (
          (nextUrl.protocol === 'https:' || nextUrl.protocol === 'http:') &&
          !nextUrl.port &&
          (nextHost === domain || nextHost.endsWith(`.${domain}`)) &&
          (await isPublicResolvableDomain(nextUrl.hostname))
        ) {
          res = await fetchOne(nextUrl.toString());
        } else {
          return null;
        }
      } catch {
        return null;
      }
    }
  }

  if (!res || !res.ok) return null;
  const html = await readBoundedHtml(res);
  return html || null;
}

function extractMetaDescription(html: string): string | null {
  const patterns = [
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']{10,320})["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']{10,320})["'][^>]+name=["']description["'][^>]*>/i,
    /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']{10,320})["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']{10,320})["'][^>]+property=["']og:description["'][^>]*>/i,
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m && m[1]) {
      return decodeHtmlEntities(m[1]).slice(0, 220);
    }
  }
  return null;
}

function extractPageTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]{2,200}?)<\/title>/i);
  if (!m || !m[1]) return null;
  return decodeHtmlEntities(m[1]).slice(0, 120);
}

function matchCaseStudy(input: {
  arr?: string;
  bottleneck?: string;
  role?: string;
}): LeadDossier['recommendedCaseStudy'] {
  const arr = (input.arr || '').toLowerCase();
  const bn = (input.bottleneck || '').toLowerCase();
  const role = (input.role || '').toLowerCase();

  if (bn.includes('founder-led') || bn.includes('founder')) {
    return {
      slug: 'qued',
      company: 'Qued',
      headline: 'Moved out of ad-hoc founder-led sales into a repeatable system & trusted CRM',
      reason: 'Matches your focus on transitioning out of founder-led selling into a documented team motion.',
    };
  }
  if (bn.includes('crm') || bn.includes('forecast') || bn.includes('revops')) {
    if (arr.includes('$5m') || arr.includes('$10m')) {
      return {
        slug: 'highway',
        company: 'Highway',
        headline: 'Scaled past 900+ enterprise accounts with board-ready CRM architecture',
        reason: 'Matches your stage and priority on clean CRM stages, forecasting rigor, and enterprise scale.',
      };
    }
    return {
      slug: 'dataflik',
      company: 'DataFlik',
      headline: '$2M to $6.9M ARR trajectory inside 6 months after rebuilding CRM & discovery',
      reason: 'Matches your focus on turning messy CRM/pipeline tracking into a predictable revenue engine.',
    };
  }
  if (bn.includes('hiring') || bn.includes('vp of sales') || bn.includes('founding ae')) {
    return {
      slug: 'fivestars',
      company: 'FiveStars',
      headline: '6-month leadership & frontline execution transformation ahead of $317M exit',
      reason: 'Relevant to building leadership accountability and hiring scorecards before scaling headcount.',
    };
  }
  if (role.includes('cro') || role.includes('vp') || arr.includes('$10m')) {
    return {
      slug: 'constrafor',
      company: 'Constrafor',
      headline: 'Partnered with CRO Tony Guarascio to bridge transactional & enterprise motions to profitability',
      reason: 'Built for executive sales leaders tightening multi-motion playbooks and RevOps execution.',
    };
  }
  return {
    slug: 'dataflik',
    company: 'DataFlik',
    headline: '$2M to $6.9M ARR trajectory in 6 months via playbooks, call inspection & CRM discipline',
    reason: 'Our closest benchmark for turning early traction into a repeatable, forecastable sales engine.',
  };
}

function buildHypothesesAndQuestions(input: {
  company: string;
  arr: string;
  role: string;
  bottleneck: string;
  detectedStack: string[];
  hasCareersSignal: boolean;
  notes?: string;
}): { hypotheses: string[]; discoveryQuestions: string[] } {
  const bn = (input.bottleneck || '').toLowerCase();
  const arr = input.arr || '$500K – $2M ARR';
  const hasCrm = input.detectedStack.some((s) => s === 'HubSpot' || s === 'Salesforce / Pardot');
  const hasRouter = input.detectedStack.some((s) =>
    ['Chili Piper', 'Calendly', 'Cal.com', 'Intercom', 'Drift'].includes(s)
  );
  const hypotheses: string[] = [];
  const questions: string[] = [];

  if (bn.includes('founder-led')) {
    hypotheses.push(
      `Hypothesis: ${input.company}'s winning narrative still lives primarily in founder intuition rather than stage-by-stage discovery criteria an AE can execute consistently.`
    );
    questions.push(
      `When a prospect hears your pitch from someone other than the founder today, where does the conversation lose momentum?`
    );
  } else if (bn.includes('crm') || bn.includes('forecast')) {
    hypotheses.push(
      `Hypothesis: Pipeline stages at ${input.company} likely track seller activity (demo done, proposal sent) instead of verifiable buyer commitments, inflating end-of-quarter slippage.`
    );
    questions.push(
      `If you opened your CRM right now, what percentage of "Commit" deals have written buyer confirmation on timeline and decision process?`
    );
  } else if (bn.includes('hiring') || bn.includes('vp')) {
    hypotheses.push(
      `Hypothesis: Hiring a VP or Founding AEs before locking ICP qualification and a 30/60/90 ramp scorecard creates high risk of an expensive 9-month mis-hire.`
    );
    questions.push(
      `What does a new hire actually inherit on Day 1 — documented discovery & objection playbooks, or a blank slate they're expected to invent?`
    );
  } else {
    hypotheses.push(
      `Hypothesis: Rep attainment variance at ${arr} usually traces back to inconsistent discovery depth and uninspected pipeline hygiene rather than lead volume alone.`
    );
    questions.push(
      `Between top-of-funnel creation, discovery-to-demo conversion, and late-stage close rate, which single ratio is costing you the most ARR this quarter?`
    );
  }

  if (hasCrm) {
    const crmLabel = input.detectedStack.find((s) => s === 'HubSpot' || s === 'Salesforce / Pardot');
    hypotheses.push(
      `Hypothesis (public site signal): Detected ${crmLabel} on the public site${hasRouter ? ' alongside inbound routing/scheduling' : ''} — likely ready for tighter stage-exit rules and funnel conversion reporting rather than a tool rip-and-replace.`
    );
    questions.push(
      `How clean is your ${crmLabel} funnel today from inbound/outbound source all the way to closed-won — can you pull conversion by stage in under 2 minutes?`
    );
  } else {
    hypotheses.push(
      `Hypothesis: Inbound capture and CRM attribution look light on the public site — tightening speed-to-lead routing and CRM stage hygiene is likely a quick 30-day win.`
    );
    questions.push(
      `Walk me through what happens in the first 15 minutes after a qualified buyer requests a demo — where does that lead land and how is it tracked?`
    );
  }

  if (input.hasCareersSignal) {
    questions.push(
      `Noticed an active careers/hiring footprint on the site — are you actively hiring GTM roles right now, and how are you calibrating quota capacity against current pipeline?`
    );
  } else {
    questions.push(
      `Looking 90 days out, what single metric (pipeline coverage, ramp time, win rate, or forecast accuracy) would make this call immediately worth your time?`
    );
  }

  return {
    hypotheses: hypotheses.slice(0, 2),
    discoveryQuestions: questions.slice(0, 3),
  };
}

export async function buildLeadDossier(input: {
  company: string;
  websiteUrl?: string;
  email?: string;
  role?: string;
  arr?: string;
  primaryBottleneck?: string;
  notes?: string;
}): Promise<LeadDossier> {
  const cleanCompany = (input.company || '').trim() || 'Your Team';
  const domain = extractSafeCompanyDomain(input.websiteUrl, input.email);

  let siteTitle: string | null = null;
  let siteDescription: string | null = null;
  let detectedStack: string[] = [];
  let hasCareersSignal = false;

  if (domain) {
    const html = await fetchPublicHomepageHtml(domain);
    if (html) {
      siteTitle = extractPageTitle(html);
      siteDescription = extractMetaDescription(html);
      detectedStack = STACK_SIGNATURES.filter((sig) => sig.pattern.test(html)).map(
        (sig) => sig.label
      );
      hasCareersSignal = CAREERS_SIGNAL_RE.test(html);
    }
  }

  const recommendedCaseStudy = matchCaseStudy({
    arr: input.arr,
    bottleneck: input.primaryBottleneck || input.notes,
    role: input.role,
  });

  const { hypotheses, discoveryQuestions } = buildHypothesesAndQuestions({
    company: cleanCompany,
    arr: input.arr || '',
    role: input.role || '',
    bottleneck: input.primaryBottleneck || input.notes || '',
    detectedStack,
    hasCareersSignal,
    notes: input.notes,
  });

  const searchSeed = cleanCompany !== 'Your Team' ? cleanCompany : domain || '';
  const linkedinCompanySearchUrl = `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(
    searchSeed
  )}`;
  const linkedinLeadersSearchUrl = `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
    `${searchSeed} CEO OR Founder OR CRO OR "VP Sales"`
  )}`;

  return {
    domain,
    fetchedAt: new Date().toISOString(),
    siteTitle,
    siteDescription,
    detectedStack,
    hasCareersSignal,
    recommendedCaseStudy,
    hypotheses,
    discoveryQuestions,
    linkedinCompanySearchUrl,
    linkedinLeadersSearchUrl,
  };
}
