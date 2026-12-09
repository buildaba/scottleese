'use client';

import { useState, useEffect, useCallback } from 'react';
import type {
  LeadTimelineEvent,
  PageEngagementDiagnostics,
  TrafficIntelligenceSummary,
} from '@/lib/analyticsDb';
import type { ResolvedLeadProfile } from '@/lib/ipIntelligence';
import {
  EXCLUDE_SELF_STORAGE_KEY,
  getOrCreateSessionId,
  isSelfExcluded,
  setSelfExcluded,
} from '@/lib/firstPartyAnalytics';

interface TrafficApiResponse {
  summary: TrafficIntelligenceSummary;
  engagement: PageEngagementDiagnostics;
  trackableProfiles: ResolvedLeadProfile[];
  config: {
    sqliteActive: boolean;
    ipinfoConfigured: boolean;
    rdapFallbackActive?: boolean;
    webhookConfigured: boolean;
    clarityConfigured: boolean;
    rb2bConfigured?: boolean;
    warmlyConfigured?: boolean;
    bookingUrlConfigured: boolean;
    pixelConfigured: boolean;
    metaTestEventCodeSet: boolean;
    excludedNetworksCount?: number;
    currentIpExcluded?: boolean;
  };
}

interface TimelineApiResponse {
  profile: ResolvedLeadProfile | null;
  events: LeadTimelineEvent[];
  pagesVisitedCount: number;
  totalDwellSec: number;
}

const DESTINATION_OPTIONS = [
  { value: '/advisory', label: 'Advisory & RevOps (/advisory)' },
  { value: '/case-studies/dataflik', label: 'DataFlik Case Study ($2M → $6.9M)' },
  { value: '/case-studies/highway', label: 'Highway Case Study (900+ Enterprise)' },
  { value: '/case-studies', label: 'All Client Case Studies (/case-studies)' },
  { value: '/talent', label: 'GTM Recruiting (/talent)' },
  { value: '/speaking', label: 'Speaking & SKOs (/speaking)' },
  { value: '/events', label: 'Surf & Sales Summit (/events)' },
  { value: '/audit', label: 'Paid Ad Briefing Page (/audit)' },
  { value: '/', label: 'Homepage (/)' },
];

const SECTION_LABELS: Record<string, string> = {
  // Audit & Advisory
  hero: 'Hero & Value Proposition',
  who_you_work_with: 'Who You Work With (Scott + JM)',
  client_proof_videos: 'Client Video Proof & $317M Receipt',
  scope_and_pricing: '30/60/90 Scope & Pricing Anchor',
  booking_form: '2-Step Briefing Form / Calendar',
  advisory_who_we_help: 'Founders vs Revenue Leaders & 5 Pillars',
  pricing_tiers: 'Advisory & RevOps Pricing Tiers',
  advisory_client_proof: 'Client Videos & Written Testimonials',
  advisory_faq: 'Advisory FAQ',
  advisory_contact_form: 'Advisory Get Started Form',
  // Homepage
  home_hero: 'Home Hero & Positioning',
  home_outcomes: 'Selected Client Outcomes Strip',
  home_services: 'What I Do (Service Index)',
  home_endorsements: 'Founder & Operator Quotes',
  home_newsletter: 'The Leese Effect Capture Card',
  home_closing_cta: 'Closing Work With Me CTA',
  // Case Studies
  case_studies_hero: 'Case Studies Hero',
  case_studies_grid: 'Case Study Cards Grid',
  case_studies_endorsements: 'Executive Endorsements Ledger',
  case_studies_cta: 'Case Studies Bottom CTA',
  case_study_hero: 'Case Study Header & Metric',
  case_study_video: 'Client Video Testimonial',
  case_study_quote: 'Featured Executive Quote',
  case_study_breakdown: 'Before / Built / Verified Result',
  case_study_takeaway: 'Operator Takeaway',
  case_study_cta: 'Case Study Conversion CTA',
  // Talent / Recruiting
  talent_hero: 'Recruiting Hero & Network Reach',
  talent_portal: 'Employer / Candidate Two-Door Portal',
  talent_process: '3-Step Matchmaking Process',
  // Speaking
  speaking_hero: 'Speaking Hero & Reach Strip',
  speaking_stages: 'Past Stages & Proof',
  speaking_topics: 'Signature Keynote Topics',
  speaking_portfolio: 'Interactive 12-Slide Speaker Deck',
  speaking_booking_form: 'Speaking Booking Inquiry Form',
  // Blog Articles
  article_header: 'Article Title & Quick Action Bar',
  article_body: 'Essay Body Copy',
  article_faq: 'Article FAQ Block',
  article_cta: 'Contextual Conversion Module',
  article_related: 'Related Essays Grid',
  article_newsletter: 'Article Bottom Newsletter CTA',
  // Events, Media, About
  events_hero: 'Surf & Sales Hero',
  events_tickets: 'Costa Rica Ticket Packages',
  events_sponsorships: 'Summit Sponsorship Tiers',
  events_curriculum: 'Curriculum & Co-Hosts',
  media_hero: 'Media Kit Hero & PDF Download',
  media_audience: 'Live Audience Breakdown',
  media_packages: '2026 Sponsorship Rate Card',
  media_contact_form: 'Brand Partnership Inquiry Form',
  about_hero: 'About Hero & Citations',
  about_scott_story: 'Scott Leese Story & Framework',
  about_jm_story: 'JM Wilke Story',
  about_ventures: 'Core Ventures Ledger',
  about_cta: 'About Closing CTA',
  // Private Partner Brief (/brief)
  brief_hero: 'Brief Overview & 4-Metric Strip',
  brief_built: '01 · What We Built (6 Systems)',
  brief_funnel: '02 · How It Works & Fit Filter',
  brief_ads: '03 · Paid Ads Plan, Creatives & Clips',
  brief_signoff: '04 · 5-Minute Brand Sign-Off',
  brief_scope: '05 · Done & Ongoing Scope',
};

function formatRelative(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return '—';
  const mins = Math.max(0, Math.round((Date.now() - ts) / 60_000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function humanizeSection(id: string): string {
  return (
    SECTION_LABELS[id] ||
    id.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

function buildLinkedInDecisionMakerUrl(orgName: string): string {
  const cleanedCompany = orgName
    .replace(
      /\b(inc\.?|llc\.?|l\.l\.c\.?|corp\.?|corporation|ltd\.?|limited|co\.?|company|holdings|group|technologies|solutions|incorporated)\b/gi,
      ''
    )
    .replace(/[,.;]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const query = `${cleanedCompany || orgName} (Founder OR CEO OR CRO OR "VP of Sales" OR "Head of Sales")`;
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(query)}`;
}

function isSafeDomain(domain: string | null | undefined): domain is string {
  return Boolean(domain && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain.trim()));
}

interface TrafficRadarTabProps {
  initialInspectLeadId?: string | null;
  onClearInspectLead?: () => void;
  onJumpToSettings?: () => void;
}

export default function TrafficRadarTab({
  initialInspectLeadId,
  onClearInspectLead,
  onJumpToSettings,
}: TrafficRadarTabProps) {
  const [days, setDays] = useState<7 | 30 | 90>(7);
  const [subTab, setSubTab] = useState<'radar' | 'leads' | 'engagement' | 'links'>('radar');
  const [data, setData] = useState<TrafficApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEngPath, setSelectedEngPath] = useState<string>('/audit');
  const [selfExcluded, setSelfExcludedState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage?.getItem(EXCLUDE_SELF_STORAGE_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const [purgingSelf, setPurgingSelf] = useState(false);
  const [purgeNotice, setPurgeNotice] = useState<string | null>(null);
  const [showTrackingControls, setShowTrackingControls] = useState(false);

  // Lead Timeline Drawer State (manual selection overrides initialInspectLeadId)
  const [manualDrawerLeadId, setManualDrawerLeadId] = useState<string | null>(null);
  const [drawerDismissed, setDrawerDismissed] = useState(false);
  const activeDrawerLeadId =
    manualDrawerLeadId ?? (drawerDismissed ? null : initialInspectLeadId || null);
  const [timeline, setTimeline] = useState<TimelineApiResponse | null>(null);
  const [timelineLoadedForId, setTimelineLoadedForId] = useState<string | null>(null);
  const timelineLoading = Boolean(activeDrawerLeadId && timelineLoadedForId !== activeDrawerLeadId);

  const openLeadDrawer = (leadId: string) => {
    setDrawerDismissed(false);
    setManualDrawerLeadId(leadId);
  };

  const closeLeadDrawer = () => {
    setManualDrawerLeadId(null);
    setDrawerDismissed(true);
    setTimeline(null);
    setTimelineLoadedForId(null);
    onClearInspectLead?.();
  };

  // Signed Outbound Link Builder State
  const [linkMode, setLinkMode] = useState<'existing' | 'new'>('existing');
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [customName, setCustomName] = useState('');
  const [customCompany, setCustomCompany] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [destPath, setDestPath] = useState('/advisory');
  const [utmSource, setUtmSource] = useState('linkedin');
  const [utmMedium, setUtmMedium] = useState('dm');
  const [utmCampaign, setUtmCampaign] = useState('founder_outreach');
  const [minting, setMinting] = useState(false);
  const [mintError, setMintError] = useState<string | null>(null);
  const [mintedResult, setMintedResult] = useState<{
    url: string;
    profile: ResolvedLeadProfile;
  } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const applyTrafficResponse = useCallback((json: TrafficApiResponse) => {
    setData(json);
    if (json.engagement.pages.length > 0) {
      setSelectedEngPath((prev) =>
        json.engagement.pages.some((p) => p.path === prev)
          ? prev
          : json.engagement.pages[0].path
      );
    }
    if (json.trackableProfiles.length > 0) {
      setSelectedLeadId((prev) => prev || json.trackableProfiles[0].id);
    }
  }, []);

  const loadTraffic = useCallback(
    async (windowDays: 7 | 30 | 90) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/admin/traffic?days=${windowDays}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as TrafficApiResponse;
        applyTrafficResponse(json);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to load traffic data');
      } finally {
        setLoading(false);
      }
    },
    [applyTrafficResponse]
  );

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/traffic?days=${days}`, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<TrafficApiResponse>;
      })
      .then((json) => {
        if (cancelled) return;
        applyTrafficResponse(json);
        setError(null);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Unable to load traffic data');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [days, applyTrafficResponse]);

  useEffect(() => {
    if (!activeDrawerLeadId) return;
    let cancelled = false;
    fetch(`/api/admin/lead-timeline?leadId=${encodeURIComponent(activeDrawerLeadId)}`, {
      cache: 'no-store',
    })
      .then((res) => res.json())
      .then((json: TimelineApiResponse) => {
        if (!cancelled) {
          setTimeline(json);
          setTimelineLoadedForId(activeDrawerLeadId);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTimeline(null);
          setTimelineLoadedForId(activeDrawerLeadId);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeDrawerLeadId]);

  const handleMintLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setMintError(null);
    setMintedResult(null);
    setCopiedUrl(false);
    setMinting(true);

    try {
      const payload =
        linkMode === 'existing'
          ? {
              leadId: selectedLeadId,
              destinationPath: destPath,
              utmSource,
              utmMedium,
              utmCampaign,
            }
          : {
              customName,
              customCompany,
              customEmail,
              destinationPath: destPath,
              utmSource,
              utmMedium,
              utmCampaign,
            };

      const res = await fetch('/api/admin/visitor-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setMintError(json.error || 'Failed to generate tracking link.');
        return;
      }
      setMintedResult({ url: json.url, profile: json.profile });
      if (linkMode === 'new') {
        setCustomName('');
        setCustomCompany('');
        setCustomEmail('');
        void loadTraffic(days);
      }
    } catch {
      setMintError('Network error generating tracking link.');
    } finally {
      setMinting(false);
    }
  };

  const handleCopyMinted = async () => {
    if (!mintedResult?.url) return;
    try {
      await navigator.clipboard.writeText(mintedResult.url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleToggleSelfExclude = () => {
    const next = !isSelfExcluded();
    setSelfExcluded(next);
    setSelfExcludedState(next);
    setPurgeNotice(
      next
        ? 'This browser is now excluded from first-party analytics, Meta Pixel, Clarity, Warmly, and RB2B.'
        : 'Test Mode enabled on this browser — visits will count until you re-enable exclusion.'
    );
  };

  const handleExcludeAndPurgeSelf = async () => {
    setPurgingSelf(true);
    setPurgeNotice(null);
    try {
      setSelfExcluded(true);
      setSelfExcludedState(true);
      const res = await fetch('/api/admin/traffic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'exclude_and_purge_self',
          sessionId: getOrCreateSessionId(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPurgeNotice(json.error || 'Could not purge past visits.');
        return;
      }
      try {
        sessionStorage.removeItem('slc_fp_utm');
      } catch {
        // ignore storage errors
      }
      const pv = Number(json.deletedPageviews || 0);
      const eng = Number(json.deletedEngagement || 0);
      setPurgeNotice(
        `Done — purged ${pv} past pageview(s) and ${eng} engagement event(s) from this browser/network, cleared stale test UTM cookies, and added your current IP to the permanent server-side exclusion list.`
      );
      await loadTraffic(days);
    } catch {
      setPurgeNotice('Network error while purging visits.');
    } finally {
      setPurgingSelf(false);
    }
  };

  const handlePurgePrelaunchMeta = async () => {
    setPurgingSelf(true);
    setPurgeNotice(null);
    try {
      const res = await fetch('/api/admin/traffic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'purge_prelaunch_meta' }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPurgeNotice(json.error || 'Could not clear pre-launch Meta rows.');
        return;
      }
      try {
        sessionStorage.removeItem('slc_fp_utm');
      } catch {
        // ignore storage errors
      }
      const pv = Number(json.deletedPageviews || 0);
      const eng = Number(json.deletedEngagement || 0);
      setPurgeNotice(
        `Cleared ${pv} pre-launch Meta bot/test pageview(s) and ${eng} engagement event(s).`
      );
      await loadTraffic(days);
    } catch {
      setPurgeNotice('Network error clearing pre-launch Meta rows.');
    } finally {
      setPurgingSelf(false);
    }
  };

  const handleClearExcludedNetworks = async () => {
    setPurgingSelf(true);
    setPurgeNotice(null);
    try {
      const res = await fetch('/api/admin/traffic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear_excluded_ips' }),
      });
      if (res.ok) {
        setPurgeNotice('Cleared saved network IP exclusions (your browser cookie remains excluded).');
        await loadTraffic(days);
      }
    } finally {
      setPurgingSelf(false);
    }
  };

  const summary = data?.summary;
  const engagement = data?.engagement;
  const cfg = data?.config;

  const maxDailyPv = Math.max(1, ...(summary?.dailySeries || []).map((d) => d.pageviews));
  const hiPct =
    summary && summary.totalPageviews > 0
      ? Math.round((summary.highIntentViews / summary.totalPageviews) * 100)
      : 0;
  const activeEngPage =
    engagement?.pages.find((p) => p.path === selectedEngPath) || engagement?.pages[0] || null;
  const maxAuditStep = Math.max(1, ...(engagement?.auditFunnel || []).map((s) => s.sessions));

  return (
    <div className="space-y-7">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[#6b665e] mb-1">
            First-Party Telemetry &middot; Ad-Blocker Proof &middot; Bot-Filtered
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#141413]">
            Traffic Intelligence &amp; Visitor Radar
          </h2>
          <p className="text-xs text-[#6b665e] mt-1">
            Live human visits, corporate network resolution, returning named leads, funnel drop-off, and signed outbound links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#141413]/14 bg-white overflow-hidden">
            {([7, 30, 90] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setDays(w)}
                className={`px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  days === w
                    ? 'bg-[#141413] text-[#faf9f5]'
                    : 'text-[#3d3a34] hover:text-[#141413]'
                }`}
              >
                {w}d
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void loadTraffic(days)}
            disabled={loading}
            className="px-3.5 py-2 rounded-lg border border-[#141413]/14 hover:border-[#141413] bg-white text-xs font-medium text-[#141413] cursor-pointer"
          >
            {loading ? 'Refreshing...' : 'Refresh ↻'}
          </button>
        </div>
      </div>

      {/* Compact Executive Status Bar + Collapsible Tracking Controls */}
      {cfg && (
        <div className="rounded-xl border border-[#141413]/[0.09] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#3d3a34]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#141413]">
                <span
                  className={`w-2 h-2 rounded-full ${
                    !cfg.sqliteActive
                      ? 'bg-amber-500'
                      : selfExcluded
                        ? 'bg-emerald-600'
                        : 'bg-amber-500'
                  }`}
                />
                {!cfg.sqliteActive
                  ? 'Storage unavailable'
                  : selfExcluded
                    ? 'Tracking live'
                    : 'Test mode on (counting your visits)'}
              </span>
              <span className="text-[#141413]/20">&middot;</span>
              {selfExcluded ? (
                <span className="text-emerald-900">
                  {cfg.currentIpExcluded
                    ? 'Your visits are excluded'
                    : 'This browser is excluded'}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleToggleSelfExclude}
                  className="underline font-medium text-[#141413] cursor-pointer"
                >
                  Stop counting me
                </button>
              )}
              {summary && summary.filteredBotHits > 0 && (
                <>
                  <span className="text-[#141413]/20">&middot;</span>
                  <span className="text-[#6b665e]">
                    {summary.filteredBotHits.toLocaleString()} bots blocked
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selfExcluded && !cfg.currentIpExcluded && (
                <button
                  type="button"
                  disabled={purgingSelf}
                  onClick={handleExcludeAndPurgeSelf}
                  className="px-3 py-1 rounded-md bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer disabled:opacity-50"
                >
                  {purgingSelf ? 'Updating...' : 'Also exclude my Wi-Fi'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowTrackingControls((v) => !v)}
                className="px-2.5 py-1 rounded-md border border-[#141413]/14 hover:border-[#141413] bg-[#faf9f5] text-xs font-medium text-[#3d3a34] cursor-pointer"
              >
                {showTrackingControls ? 'Hide controls ▴' : 'Controls ▾'}
              </button>
            </div>
          </div>

          {purgeNotice && (
            <div className="px-4 py-2.5 border-t border-[#141413]/[0.07] bg-emerald-50/70 text-[11px] font-medium text-emerald-900">
              {purgeNotice}
            </div>
          )}

          {showTrackingControls && (
            <div className="px-4 py-3.5 border-t border-[#141413]/[0.08] bg-[#faf9f5] space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={purgingSelf}
                    onClick={handleExcludeAndPurgeSelf}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#141413]/16 hover:border-[#141413] text-[#141413] font-medium cursor-pointer disabled:opacity-50"
                  >
                    {purgingSelf ? 'Clearing...' : 'Clear My Past Visits & Exclude Current IP'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSelfExclude}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#141413]/16 hover:border-[#141413] text-[#3d3a34] cursor-pointer"
                  >
                    {selfExcluded ? 'Enable Test Mode (Count Me)' : 'Exclude This Browser'}
                  </button>
                  {(summary?.topSources || []).some(
                    (s) =>
                      s.source === 'meta' ||
                      (s.medium === 'paid' &&
                        ['meta', 'facebook', 'fb', 'instagram', 'ig'].includes(s.source))
                  ) && (
                    <button
                      type="button"
                      disabled={purgingSelf}
                      onClick={handlePurgePrelaunchMeta}
                      className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:border-amber-500 text-amber-900 font-medium cursor-pointer disabled:opacity-50"
                    >
                      Clear Pre-Launch Meta Rows
                    </button>
                  )}
                  {(cfg.excludedNetworksCount || 0) > 0 && (
                    <button
                      type="button"
                      disabled={purgingSelf}
                      onClick={handleClearExcludedNetworks}
                      className="px-2 py-1.5 text-[11px] text-[#6b665e] hover:text-[#141413] underline cursor-pointer"
                    >
                      Reset excluded IPs ({cfg.excludedNetworksCount})
                    </button>
                  )}
                </div>

                {onJumpToSettings && (
                  <button
                    type="button"
                    onClick={onJumpToSettings}
                    className="px-3 py-1.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium cursor-pointer shrink-0"
                  >
                    Funnel Settings &rarr;
                  </button>
                )}
              </div>

              <div className="pt-2.5 border-t border-[#141413]/[0.07] flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#6b665e]">
                <span>
                  Company Lookup:{' '}
                  <strong className="text-[#141413]">
                    {cfg.ipinfoConfigured ? 'IPinfo + RDAP' : 'Built-in RDAP'}
                  </strong>
                </span>
                <span>
                  Slack Alerts:{' '}
                  <strong className="text-[#141413]">
                    {cfg.webhookConfigured ? 'On' : 'Optional'}
                  </strong>
                </span>
                <span>
                  Clarity:{' '}
                  <strong className="text-[#141413]">
                    {cfg.clarityConfigured ? 'On' : 'Optional'}
                  </strong>
                </span>
                <span>
                  RB2B / Warmly:{' '}
                  <strong className="text-[#141413]">
                    {cfg.rb2bConfigured && cfg.warmlyConfigured
                      ? 'Both On'
                      : cfg.rb2bConfigured
                        ? 'RB2B On'
                        : cfg.warmlyConfigured
                          ? 'Warmly On'
                          : 'Optional'}
                  </strong>
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-xl p-4 border border-amber-300 bg-amber-50 text-xs text-amber-900">
          {error}
        </div>
      )}

      {/* 6 Hero KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center gap-1.5 text-xs text-[#6b665e] mb-1">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  summary.liveActiveVisitors > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-[#141413]/20'
                }`}
              />
              <span>Live (15m)</span>
            </div>
            <div className="text-2xl font-serif text-[#141413]">{summary.liveActiveVisitors}</div>
            <div className="text-[11px] text-[#6b665e] mt-0.5">active humans</div>
          </div>

          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-1">Unique Visitors</div>
            <div className="text-2xl font-serif text-[#141413]">
              {summary.uniqueVisitors.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-0.5">last {days} days</div>
          </div>

          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-1">Pageviews</div>
            <div className="text-2xl font-serif text-[#141413]">
              {summary.totalPageviews.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-0.5">{summary.mobilePct}% mobile</div>
          </div>

          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-1">High-Intent BOFU</div>
            <div className="text-2xl font-serif text-[#141413]">
              {summary.highIntentViews.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-0.5">{hiPct}% of traffic</div>
          </div>

          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-1">Companies</div>
            <div className="text-2xl font-serif text-[#141413]">
              {summary.identifiedCompaniesCount}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-0.5">corporate networks</div>
          </div>

          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-emerald-800 font-medium mb-1">Named Leads</div>
            <div className="text-2xl font-serif text-[#141413]">
              {summary.returningLeadsCount}
            </div>
            <div className="text-[11px] text-[#6b665e] mt-0.5">?vt= &amp; form sessions</div>
          </div>
        </div>
      )}

      {/* Daily Traffic Pulse Chart */}
      {summary && (
        <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="mb-4">
            <div className="text-sm font-medium text-[#141413]">
              Daily Human Traffic ({days}d)
            </div>
            <div className="text-xs text-[#6b665e]">
              Human pageviews per UTC day — crawlers &amp; Meta review bots stripped.
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-28 pt-2 border-b border-[#141413]/[0.08]">
            {summary.dailySeries.map((pt) => {
              const hPct = Math.max(
                pt.pageviews > 0 ? 6 : 2,
                Math.round((pt.pageviews / maxDailyPv) * 100)
              );
              return (
                <div
                  key={pt.day}
                  title={`${pt.day}: ${pt.pageviews} pageviews, ${pt.uniqueVisitors} unique visitors`}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                >
                  <div
                    style={{ height: `${hPct}%` }}
                    className={`w-full rounded-t-sm transition-colors ${
                      pt.pageviews > 0
                        ? 'bg-[#141413] group-hover:bg-[#3d3a34]'
                        : 'bg-[#141413]/10'
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[11px] font-mono text-[#6b665e] mt-2">
            <span>{summary.dailySeries[0]?.day}</span>
            <span>{summary.dailySeries[Math.floor(summary.dailySeries.length / 2)]?.day}</span>
            <span>{summary.dailySeries[summary.dailySeries.length - 1]?.day}</span>
          </div>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar">
        {[
          { id: 'radar', label: `Live Feed & Companies (${summary?.companyRadar.length || 0})` },
          { id: 'leads', label: `Returning Leads (${summary?.returningLeads.length || 0})` },
          {
            id: 'engagement',
            label: `Page Engagement & Funnel (${engagement?.pages.length || 0} pages)`,
          },
          { id: 'links', label: 'Signed Outbound Links (?vt=)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              subTab === t.id
                ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                : 'bg-white text-[#3d3a34] border-[#141413]/14 hover:border-[#141413]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: LIVE RADAR, COMPANIES, TOP PAGES & SOURCES */}
      {subTab === 'radar' && summary && (
        <div className="space-y-6">
          {/* Live Human Visit Stream */}
          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-serif text-[#141413]">Live Human Visit Stream</h3>
                <p className="text-xs text-[#6b665e]">
                  Most recent human pageviews — click any named lead to inspect their full journey.
                </p>
              </div>
              <span className="text-xs text-[#6b665e]">Last {summary.liveFeed.length} visits</span>
            </div>

            {summary.liveFeed.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#6b665e] border-t border-[#141413]/[0.08]">
                No human visits logged yet in this window. Visit any public page on scottleese.com and click Refresh.
              </div>
            ) : (
              <div className="overflow-x-auto border-t border-[#141413]/[0.08]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#141413]/[0.08] text-[#6b665e]">
                      <th className="py-2.5 pr-4 font-medium">When</th>
                      <th className="py-2.5 pr-4 font-medium">Page</th>
                      <th className="py-2.5 pr-4 font-medium">Visitor / Company</th>
                      <th className="py-2.5 pr-4 font-medium">Source</th>
                      <th className="py-2.5 pr-4 font-medium">Location</th>
                      <th className="py-2.5 font-medium">Device</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#141413]/[0.06]">
                    {summary.liveFeed.map((v) => (
                      <tr key={v.id} className="hover:bg-[#faf9f5]">
                        <td className="py-2.5 pr-4 font-mono text-[11px] text-[#6b665e] whitespace-nowrap">
                          {formatRelative(v.createdAt)}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-[11px] text-[#141413]">
                          <span>{v.path}</span>
                          {v.isHighIntentPage && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-[#f0eee6] text-[#141413] text-[10px] font-sans font-medium">
                              BOFU
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pr-4">
                          {v.leadId ? (
                            <button
                              type="button"
                              onClick={() => openLeadDrawer(v.leadId!)}
                              className="text-left underline decoration-dotted font-medium text-[#141413] cursor-pointer"
                            >
                              {v.leadName || v.leadId}
                              {v.leadCompany ? ` (${v.leadCompany})` : ''}
                            </button>
                          ) : v.isBusinessNetwork && v.orgName ? (
                            <span className="px-2 py-0.5 rounded bg-[#141413] text-[#faf9f5] text-[11px] font-mono">
                              {v.orgName}
                            </span>
                          ) : (
                            <span className="text-[#6b665e]">Anonymous</span>
                          )}
                        </td>
                        <td className="py-2.5 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] ${
                              v.medium === 'llm'
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                                : v.medium === 'paid' ||
                                    v.medium === 'paid_social' ||
                                    v.medium === 'cpc' ||
                                    v.medium === 'ppc'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-[#f0eee6] border-[#141413]/10 text-[#3d3a34]'
                            }`}
                          >
                            {v.source}
                            {v.medium && v.medium !== 'direct' ? ` · ${v.medium}` : ''}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 text-[#6b665e] whitespace-nowrap">
                          {v.location || '—'}
                        </td>
                        <td className="py-2.5 text-[11px] text-[#6b665e] capitalize">
                          {v.deviceType}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Company IP Radar */}
          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <h3 className="text-xl font-serif text-[#141413] mb-1">B2B Company IP Radar</h3>
            <p className="text-xs text-[#6b665e] mb-4">
              Corporate networks resolved automatically via {cfg?.ipinfoConfigured ? 'IPinfo + free RDAP/ASN fallback' : 'free RDAP/ASN lookup (add an optional IPinfo token in Funnel Settings for city/state geo)'} — consumer ISPs, mobile carriers, VPNs &amp; cloud bots stripped.
            </p>
            {summary.companyRadar.length === 0 ? (
              <div className="py-6 text-xs text-[#6b665e] border-t border-[#141413]/[0.08]">
                No corporate office networks detected yet in this window. Free RDAP/ASN resolution is active automatically{cfg?.ipinfoConfigured ? ' alongside IPinfo.' : ' — add a free IPinfo token in Funnel Settings for higher geo accuracy.'}
              </div>
            ) : (
              <div className="divide-y divide-[#141413]/[0.07] border-t border-[#141413]/[0.08]">
                {summary.companyRadar.map((co) => (
                  <div
                    key={co.orgName}
                    className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-lg text-[#141413]">{co.orgName}</span>
                        {isSafeDomain(co.orgDomain) && (
                          <a
                            href={`https://${co.orgDomain.trim()}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-[#6b665e] hover:text-[#141413] underline decoration-dotted"
                          >
                            {co.orgDomain} ↗
                          </a>
                        )}
                        {co.highIntentViews > 0 && (
                          <span className="px-2 py-0.5 rounded bg-[#141413] text-[#faf9f5] text-[10px] font-medium">
                            {co.highIntentViews} BOFU hits
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#6b665e] mt-0.5">
                        {[co.city, co.region, co.countryCode].filter(Boolean).join(', ') ||
                          'Location N/A'}{' '}
                        &middot; {co.uniqueVisitors} visitor(s) &middot; {co.pageviews} views &middot;
                        last seen {formatRelative(co.lastSeen)}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {co.pagesVisited.map((p) => (
                        <span
                          key={p}
                          className="px-2 py-0.5 rounded bg-[#f0eee6] text-[11px] font-mono text-[#3d3a34]"
                        >
                          {p}
                        </span>
                      ))}
                      <a
                        href={buildLinkedInDecisionMakerUrl(co.orgName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-md border border-[#141413]/15 hover:border-[#141413] bg-white hover:bg-[#faf9f5] text-[11px] font-medium text-[#141413] transition-colors whitespace-nowrap"
                      >
                        Find CEO / VP Sales ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Pages + Top Sources + Regions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <h4 className="font-serif text-lg text-[#141413] mb-3">Top Pages</h4>
              {summary.topPages.length === 0 ? (
                <p className="text-xs text-[#6b665e]">No pageviews yet.</p>
              ) : (
                <div className="divide-y divide-[#141413]/[0.07] text-xs">
                  {summary.topPages.map((p) => (
                    <div key={p.path} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] truncate text-[#141413]">
                        {p.path}
                        {p.isHighIntent && (
                          <span className="ml-1.5 text-[10px] text-emerald-700 font-sans">●</span>
                        )}
                      </span>
                      <span className="font-mono text-[11px] text-[#6b665e] shrink-0">
                        {p.pageviews} ({p.uniqueVisitors}u)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <h4 className="font-serif text-lg text-[#141413] mb-3">
                Sources &amp; AI Referrers
              </h4>
              {summary.topSources.length === 0 ? (
                <p className="text-xs text-[#6b665e]">No sources yet.</p>
              ) : (
                <div className="divide-y divide-[#141413]/[0.07] text-xs">
                  {summary.topSources.map((s) => (
                    <div
                      key={`${s.source}:${s.medium}`}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-medium text-[#141413] truncate">{s.source}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#f0eee6] text-[10px] text-[#3d3a34]">
                          {s.medium}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#6b665e] shrink-0">
                        {s.pageviews} ({s.uniqueVisitors}u)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <h4 className="font-serif text-lg text-[#141413] mb-3">Top Regions</h4>
              {summary.topRegions.length === 0 ? (
                <p className="text-xs text-[#6b665e]">
                  {cfg?.ipinfoConfigured ? 'No geo data yet.' : 'Enable IPinfo for city/region breakdown.'}
                </p>
              ) : (
                <div className="divide-y divide-[#141413]/[0.07] text-xs">
                  {summary.topRegions.map((r) => (
                    <div
                      key={`${r.region}:${r.countryCode}`}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-[#141413]">
                        {r.region}, {r.countryCode}
                      </span>
                      <span className="font-mono text-[11px] text-[#6b665e]">
                        {r.pageviews} ({r.uniqueVisitors}u)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: RETURNING NAMED LEADS */}
      {subTab === 'leads' && summary && (
        <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <h3 className="text-xl font-serif text-[#141413] mb-1">
            Named Leads &amp; Outbound Prospects Active on Site
          </h3>
          <p className="text-xs text-[#6b665e] mb-5">
            Populated automatically whenever someone clicks a signed <code className="font-mono">?vt=</code> link (from automated drips or outbound DMs) or submits a form on the site.
          </p>

          {summary.returningLeads.length === 0 ? (
            <div className="py-10 text-center border-t border-[#141413]/[0.08] text-xs text-[#6b665e]">
              No identified lead sessions yet in the last {days} days. Mint a signed link in the{' '}
              <button
                type="button"
                onClick={() => setSubTab('links')}
                className="underline text-[#141413] cursor-pointer"
              >
                Signed Outbound Links
              </button>{' '}
              tab or wait for your next form submission.
            </div>
          ) : (
            <div className="divide-y divide-[#141413]/[0.07] border-t border-[#141413]/[0.08]">
              {summary.returningLeads.map((lead) => (
                <div
                  key={lead.leadId}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-lg text-[#141413]">{lead.name}</span>
                      {lead.company && (
                        <span className="text-xs font-medium text-[#3d3a34]">
                          &middot; {lead.company}
                        </span>
                      )}
                      {lead.arr && (
                        <span className="px-2 py-0.5 rounded bg-[#141413] text-[#faf9f5] text-[11px]">
                          {lead.arr}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-[#f0eee6] text-[#3d3a34] text-[11px]">
                        {lead.matchSource === 'signed_token' ? '?vt= Return' : lead.kind}
                      </span>
                    </div>
                    <div className="text-xs text-[#6b665e] mt-1">
                      {lead.email || 'Outbound prospect'} &middot; {lead.pageviews} views (
                      {lead.highIntentViews} BOFU) &middot; Last active {formatRelative(lead.lastSeen)}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {lead.pagesVisited.map((p) => (
                        <span
                          key={p}
                          className="px-2 py-0.5 rounded bg-[#faf9f5] border border-[#141413]/10 text-[11px] font-mono text-[#3d3a34]"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openLeadDrawer(lead.leadId)}
                    className="shrink-0 px-3.5 py-2 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer"
                  >
                    View Journey →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: FUNNEL DROP-OFF, NEAR-MISSES & PAGE ENGAGEMENT */}
      {subTab === 'engagement' && engagement && (
        <div className="space-y-6">
          {/* Funnel Ladder: /audit */}
          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-1">Paid Ad Briefing Drop-Off</div>
            <h3 className="text-xl font-serif text-[#141413] mb-4">/audit Step Funnel</h3>
            <div className="space-y-3">
              {engagement.auditFunnel.map((step) => {
                const pctVal = Math.round((step.sessions / maxAuditStep) * 100);
                return (
                  <div key={step.key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#3d3a34]">{step.label}</span>
                      <span className="font-mono text-[#6b665e]">
                        {step.sessions} ({engagement.auditFunnel[0]?.sessions ? pctVal : 0}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#f0eee6] overflow-hidden">
                      <div
                        style={{ width: `${step.sessions > 0 ? Math.max(4, pctVal) : 0}%` }}
                        className={`h-full rounded-full ${
                          step.key === 'submitted' ? 'bg-emerald-700' : 'bg-[#141413]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Near-Misses */}
          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <h3 className="text-xl font-serif text-[#141413] mb-1">
              Near-Misses — Started &amp; Dropped ({engagement.nearMisses.length})
            </h3>
            <p className="text-xs text-[#6b665e] mb-4">
              Visitors who started qualification on <code className="font-mono">/audit</code> without submitting their email.
            </p>
            {engagement.nearMisses.length === 0 ? (
              <div className="py-6 text-xs text-[#6b665e] border-t border-[#141413]/[0.08]">
                No partial drop-offs recorded in the last {days} days.
              </div>
            ) : (
              <div className="overflow-x-auto border-t border-[#141413]/[0.08]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#141413]/[0.08] text-[#6b665e]">
                      <th className="py-2.5 pr-4 font-medium">When</th>
                      <th className="py-2.5 pr-4 font-medium">Funnel</th>
                      <th className="py-2.5 pr-4 font-medium">Stopped At</th>
                      <th className="py-2.5 pr-4 font-medium">ARR / Role</th>
                      <th className="py-2.5 pr-4 font-medium">Focus</th>
                      <th className="py-2.5 pr-4 font-medium">Company / Loc</th>
                      <th className="py-2.5 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#141413]/[0.06]">
                    {engagement.nearMisses.map((nm) => (
                      <tr key={`${nm.funnel}:${nm.sessionId}`}>
                        <td className="py-2.5 pr-4 font-mono text-[11px] text-[#6b665e] whitespace-nowrap">
                          {formatRelative(nm.lastSeen)}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-[11px]">{nm.funnel}</td>
                        <td className="py-2.5 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] ${
                              nm.furthestStep === 'gate_reached' || nm.furthestStep === 'step2_reached'
                                ? 'bg-amber-50 text-amber-900 border border-amber-200 font-medium'
                                : 'bg-[#f0eee6] text-[#3d3a34]'
                            }`}
                          >
                            {nm.furthestLabel}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 text-[#141413]">
                          {[nm.arr, nm.role].filter(Boolean).join(' · ') || '—'}
                        </td>
                        <td className="py-2.5 pr-4 text-[#3d3a34]">
                          {nm.bottleneck || '—'}
                        </td>
                        <td className="py-2.5 pr-4 text-[#3d3a34]">
                          {nm.orgName ? (
                            <span className="font-medium text-[#141413]">{nm.orgName}</span>
                          ) : (
                            nm.location || '—'
                          )}
                        </td>
                        <td className="py-2.5 font-mono text-[11px] text-[#6b665e]">{nm.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Per-Page Behavioral Engagement */}
          <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#141413]/[0.08] mb-5">
              <div>
                <h3 className="text-xl font-serif text-[#141413]">
                  Site-Wide Page Engagement &amp; Section Attention
                </h3>
                <p className="text-xs text-[#6b665e]">
                  Active visible dwell time, scroll depth, section reading seconds, and CTA/outbound clicks across every page. Click any row to inspect.
                </p>
              </div>
              {engagement.pages.length > 0 && (
                <select
                  aria-label="Inspect page engagement"
                  value={activeEngPage?.path || ''}
                  onChange={(e) => setSelectedEngPath(e.target.value)}
                  className="bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3 py-1.5 text-xs font-mono text-[#141413]"
                >
                  {engagement.pages.map((p) => (
                    <option key={p.path} value={p.path}>
                      {p.path} ({p.sessions}s)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {!activeEngPage ? (
              <p className="text-xs text-[#6b665e]">
                No behavioral engagement summaries recorded yet in this window. Visit any public page on scottleese.com to see active dwell time, scroll depth, section attention, and CTA clicks here.
              </p>
            ) : (
              <div className="space-y-6">
                {engagement.pages.length > 1 && (
                  <div className="overflow-x-auto rounded-lg border border-[#141413]/[0.08]">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-[#faf9f5] border-b border-[#141413]/[0.08] text-[#6b665e]">
                          <th className="py-2 px-3 font-medium">Page</th>
                          <th className="py-2 px-3 font-medium text-right">Sessions</th>
                          <th className="py-2 px-3 font-medium text-right">Med. Dwell</th>
                          <th className="py-2 px-3 font-medium text-right">Med. Scroll</th>
                          <th className="py-2 px-3 font-medium text-right">Engaged</th>
                          <th className="py-2 px-3 font-medium text-right">Clicks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#141413]/[0.06]">
                        {engagement.pages.map((p) => {
                          const totalClicks = p.interactions.reduce((sum, i) => sum + i.clicks, 0);
                          const isSelected = activeEngPage.path === p.path;
                          return (
                            <tr
                              key={p.path}
                              onClick={() => setSelectedEngPath(p.path)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? 'bg-[#141413] text-[#faf9f5]' : 'hover:bg-[#faf9f5]'
                              }`}
                            >
                              <td className="py-2 px-3 font-mono text-[11px] truncate max-w-[240px]">
                                {p.path}
                              </td>
                              <td className="py-2 px-3 font-mono text-[11px] text-right">
                                {p.sessions}
                              </td>
                              <td className="py-2 px-3 font-mono text-[11px] text-right">
                                {formatDuration(p.medianDwellSec)}
                              </td>
                              <td className="py-2 px-3 font-mono text-[11px] text-right">
                                {p.medianScrollPct}%
                              </td>
                              <td className="py-2 px-3 font-mono text-[11px] text-right">
                                {p.engagedSessionsPct}%
                              </td>
                              <td className="py-2 px-3 font-mono text-[11px] text-right">
                                {totalClicks}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-medium text-[#141413]">
                    Inspecting: {activeEngPage.path}
                  </span>
                  <span className="text-[#6b665e]">
                    {activeEngPage.uniqueVisitors} unique visitor(s)
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="rounded-lg p-4 bg-[#faf9f5] border border-[#141413]/[0.08]">
                    <div className="text-xs text-[#6b665e]">Median Active Dwell</div>
                    <div className="text-2xl font-serif text-[#141413] mt-1">
                      {formatDuration(activeEngPage.medianDwellSec)}
                    </div>
                    <div className="text-[11px] text-[#6b665e]">
                      avg {formatDuration(activeEngPage.avgDwellSec)}
                    </div>
                  </div>
                  <div className="rounded-lg p-4 bg-[#faf9f5] border border-[#141413]/[0.08]">
                    <div className="text-xs text-[#6b665e]">Median Scroll Depth</div>
                    <div className="text-2xl font-serif text-[#141413] mt-1">
                      {activeEngPage.medianScrollPct}%
                    </div>
                    <div className="text-[11px] text-[#6b665e]">
                      50%+: {activeEngPage.scroll50Pct}% &middot; 75%+: {activeEngPage.scroll75Pct}%
                    </div>
                  </div>
                  <div className="rounded-lg p-4 bg-[#faf9f5] border border-[#141413]/[0.08]">
                    <div className="text-xs text-[#6b665e]">Engaged Rate</div>
                    <div className="text-2xl font-serif text-[#141413] mt-1">
                      {activeEngPage.engagedSessionsPct}%
                    </div>
                    <div className="text-[11px] text-[#6b665e]">15s+ dwell or 50%+ scroll</div>
                  </div>
                  <div className="rounded-lg p-4 bg-[#faf9f5] border border-[#141413]/[0.08]">
                    <div className="text-xs text-[#6b665e]">Tracked Sessions</div>
                    <div className="text-2xl font-serif text-[#141413] mt-1">
                      {activeEngPage.sessions}
                    </div>
                    <div className="text-[11px] text-[#6b665e]">
                      {activeEngPage.mobilePct}% mobile
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="text-xs font-medium text-[#3d3a34] mb-3">
                      Section Attention (Avg Visible Seconds)
                    </div>
                    {activeEngPage.sections.length === 0 ? (
                      <p className="text-xs text-[#6b665e]">No section dwell recorded yet.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {activeEngPage.sections.map((sec) => {
                          const maxSec = Math.max(
                            1,
                            ...activeEngPage.sections.map((s) => s.avgSec)
                          );
                          return (
                            <div key={sec.sectionId}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="text-[#141413]">
                                  {humanizeSection(sec.sectionId)}
                                </span>
                                <span className="font-mono text-[#6b665e]">
                                  {sec.avgSec}s avg ({sec.viewerPct}% reached)
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-[#f0eee6] overflow-hidden">
                                <div
                                  style={{
                                    width: `${Math.max(5, Math.round((sec.avgSec / maxSec) * 100))}%`,
                                  }}
                                  className="h-full rounded-full bg-[#141413]"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-medium text-[#3d3a34] mb-3">
                      Top CTA &amp; Interactive Clicks
                    </div>
                    {activeEngPage.interactions.length === 0 ? (
                      <p className="text-xs text-[#6b665e]">No interactions recorded yet.</p>
                    ) : (
                      <div className="divide-y divide-[#141413]/[0.07] border-t border-[#141413]/[0.08] text-xs">
                        {activeEngPage.interactions.map((row) => (
                          <div
                            key={`${row.eventName}:${row.targetId}`}
                            className="py-2 flex items-center justify-between gap-2"
                          >
                            <span className="font-mono text-[11px] text-[#141413]">
                              {row.eventName}
                              {row.targetId !== 'default' ? ` · ${row.targetId}` : ''}
                            </span>
                            <span className="font-mono text-[11px] text-[#6b665e]">
                              {row.clicks} ({row.sessions}s)
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: SIGNED OUTBOUND VISITOR LINK BUILDER (?vt=...) */}
      {subTab === 'links' && (
        <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 sm:p-7 max-w-3xl shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-[#6b665e] mb-1">
            Deanonymize LinkedIn DMs, Warm Follow-Ups &amp; Proposals
          </div>
          <h3 className="text-2xl font-serif text-[#141413] mb-2">
            Signed Outbound Tracking Link Builder (<code className="text-base">?vt=...</code>)
          </h3>
          <p className="text-xs text-[#3d3a34] leading-relaxed mb-6">
            Generates an opaque HMAC-signed link with zero PII in the URL. When your prospect clicks it, the token is stripped from their address bar and stored in their browser so return visits surface in Returning Leads. Automated Resend drip emails also embed these signed tokens automatically.
          </p>

          <div className="flex flex-wrap gap-2 mb-5">
            <button
              type="button"
              onClick={() => setLinkMode('existing')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                linkMode === 'existing'
                  ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                  : 'bg-[#faf9f5] text-[#3d3a34] border-[#141413]/14'
              }`}
            >
              Existing Lead / Subscriber ({data?.trackableProfiles.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setLinkMode('new')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                linkMode === 'new'
                  ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                  : 'bg-[#faf9f5] text-[#3d3a34] border-[#141413]/14'
              }`}
            >
              + New Outbound Prospect
            </button>
          </div>

          <form onSubmit={handleMintLink} className="space-y-4">
            {linkMode === 'existing' ? (
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                  Select Lead or Subscriber *
                </label>
                <select
                  value={selectedLeadId}
                  onChange={(e) => setSelectedLeadId(e.target.value)}
                  required
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
                >
                  {(data?.trackableProfiles || []).length === 0 ? (
                    <option value="">No leads yet — switch to + New Outbound Prospect</option>
                  ) : (
                    (data?.trackableProfiles || []).map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.kind.toUpperCase()}] {p.name}
                        {p.company ? ` — ${p.company}` : ''}
                        {p.email ? ` (${p.email})` : ''}
                      </option>
                    ))
                  )}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                    Prospect Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Sarah Chen"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">Company</label>
                  <input
                    type="text"
                    value={customCompany}
                    onChange={(e) => setCustomCompany(e.target.value)}
                    placeholder="e.g. Acme Cloud"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="sarah@acme.io"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                Destination Page
              </label>
              <select
                value={destPath}
                onChange={(e) => setDestPath(e.target.value)}
                className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
              >
                {DESTINATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                  utm_source
                </label>
                <input
                  type="text"
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                  utm_medium
                </label>
                <input
                  type="text"
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                  utm_campaign
                </label>
                <input
                  type="text"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413]"
                />
              </div>
            </div>

            {mintError && <div className="text-xs text-[#9f1239]">{mintError}</div>}

            <button
              type="submit"
              disabled={minting}
              className="px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer"
            >
              {minting ? 'Signing Link...' : 'Generate Signed Tracking Link →'}
            </button>
          </form>

          {mintedResult && (
            <div className="mt-6 rounded-xl p-4 bg-[#f0eee6] border border-[#141413]/[0.08] space-y-2.5">
              <div className="text-xs text-emerald-900 font-medium">
                Ready for {mintedResult.profile.name}
                {mintedResult.profile.company ? ` (${mintedResult.profile.company})` : ''}
              </div>
              <div className="p-3 rounded-lg bg-white border border-[#141413]/10 font-mono text-[11px] break-all text-[#141413]">
                {mintedResult.url}
              </div>
              <button
                type="button"
                onClick={handleCopyMinted}
                className="px-4 py-2 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium cursor-pointer"
              >
                {copiedUrl ? 'Copied Signed URL ✓' : 'Copy Signed URL'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* LEAD JOURNEY TIMELINE DRAWER */}
      {activeDrawerLeadId && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex justify-end"
          onClick={closeLeadDrawer}
        >
          <div
            className="w-full max-w-lg bg-[#faf9f5] h-full overflow-y-auto p-6 sm:p-8 border-l border-[#141413]/12 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#141413]/[0.09] mb-6">
              <div>
                <div className="text-xs text-[#6b665e] mb-1">Cross-Visit Lead Journey</div>
                <h3 className="text-2xl font-serif text-[#141413]">
                  {timeline?.profile?.name || activeDrawerLeadId}
                </h3>
                {timeline?.profile && (
                  <p className="text-xs text-[#6b665e] mt-0.5">
                    {[timeline.profile.company, timeline.profile.email, timeline.profile.arr]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeLeadDrawer}
                className="px-3 py-1.5 rounded-lg border border-[#141413]/15 bg-white text-xs font-medium cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            {timelineLoading ? (
              <div className="text-xs text-[#6b665e] py-10 text-center">
                Loading visitor timeline...
              </div>
            ) : !timeline || timeline.events.length === 0 ? (
              <div className="rounded-xl text-xs text-[#6b665e] py-10 text-center bg-white border border-[#141413]/[0.09] p-6">
                No first-party pageview or interaction events recorded yet for this lead. Send them a signed <code className="font-mono">?vt=</code> link or future form submissions will stitch automatically.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl p-3.5 bg-white border border-[#141413]/[0.09]">
                    <div className="text-xs text-[#6b665e]">Pages Viewed</div>
                    <div className="text-2xl font-serif text-[#141413]">
                      {timeline.pagesVisitedCount}
                    </div>
                  </div>
                  <div className="rounded-xl p-3.5 bg-white border border-[#141413]/[0.09]">
                    <div className="text-xs text-[#6b665e]">Tracked Reading Time</div>
                    <div className="text-2xl font-serif text-[#141413]">
                      {formatDuration(timeline.totalDwellSec)}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl divide-y divide-[#141413]/[0.07] border border-[#141413]/[0.09] bg-white overflow-hidden">
                  {timeline.events.map((ev, idx) => (
                    <div key={`${ev.createdAt}-${idx}`} className="p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-[#141413]">{ev.label}</span>
                        <span className="font-mono text-[11px] text-[#6b665e] shrink-0">
                          {formatRelative(ev.createdAt)}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6b665e] font-mono">
                        {ev.path}
                        {ev.detail ? ` · ${ev.detail}` : ''}
                        {ev.source ? ` · ${ev.source}` : ''}
                        {ev.orgName ? ` · ${ev.orgName}` : ''}
                        {ev.location ? ` · ${ev.location}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
