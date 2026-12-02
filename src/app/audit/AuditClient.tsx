'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fireBrowserMetaEvent, getCookieValue } from '@/components/MetaPixel';
import { usePageEngagement } from '@/hooks/usePageEngagement';
import { getOrCreateSessionId } from '@/lib/firstPartyAnalytics';

export interface AuditClientProps {
  initialAngle: string;
  initialUtmSource: string;
  initialUtmCampaign: string;
  initialUtmContent: string;
  initialVslUrl: string;
  initialBookingUrl: string;
}

const ARR_OPTIONS = [
  'Under $500K ARR',
  '$500K – $2M ARR',
  '$2M – $10M ARR',
  '$10M – $25M+ ARR',
];

const ROLE_OPTIONS = [
  'Founder / CEO',
  'CRO / VP of Sales',
  'COO / Head of Operations',
  'Sales Rep / Leader (Looking for Next Role)',
];

const BOTTLENECK_OPTIONS = [
  'Stuck in founder-led sales',
  'Broken CRM & board forecasting',
  'Hiring Founding AEs or first VP of Sales',
  'Reps missing quota / no repeatable playbook',
  'Full-stack GTM + RevOps overhaul',
];

type AngleKey = 'default' | 'revops' | 'playbook' | 'track-record' | 'vp-leader';

const ANGLE_COPY: Record<AngleKey, { eyebrow: string; h1: string; lead: string }> = {
  default: {
    eyebrow: 'Scott Leese Consulting • GTM & RevOps Advisory',
    h1: 'Scaling from $1M to $25M without burning a year on the wrong sales hires.',
    lead: 'Most Seed–Series B founders hit the same wall: repeatability lives in your hands, not yet in the company. CRM forecasting becomes spreadsheet theater—and when an early hire misses, you’re left wondering whether it was a bad hire or an undefined job.',
  },
  revops: {
    eyebrow: 'Scott Leese Consulting • CRM Hygiene & Dedicated RevOps',
    h1: 'Stop submitting board forecasts that are educated guessing with a spreadsheet attached.',
    lead: 'Dirty CRM data turns your pipeline into an expensive illusion. Reps hate updating it, shadow spreadsheets take over, marketing says they sent the lead while sales says they never got it—and leadership shows up to board meetings with three different numbers.',
  },
  playbook: {
    eyebrow: 'Scott Leese Consulting • Process Before Quota',
    h1: 'Turn what only you can sell into a repeatable motion an A-player rep can close.',
    lead: 'You’re scaling your calendar, not the company. Until founder intuition is extracted into a documented discovery and closing system backed by clean CRM stages, hiring more reps just burns runway.',
  },
  'vp-leader': {
    eyebrow: 'For VPs of Sales & CROs ($2M–$25M ARR)',
    h1: 'You didn’t build the product—yet you have 90 days to build the playbook, fix the CRM, and hit the board’s number.',
    lead: 'Stepping into an early-stage VP of Sales or CRO seat without RevOps or a documented process is a brutal solo sport. Whether you’ve scaled teams before or just stepped up into the seat, we’ve built this exact engine 200+ times.',
  },
  'track-record': {
    eyebrow: '6x In-House VP of Sales • 200+ Startups • 12 Unicorns • 15 Exits',
    h1: 'Operators who carried the quota. Not career consultants.',
    lead: 'Before advising 200+ startups, Scott personally built sales orgs from scratch at Main Street Hub (2 → 200 reps), OutboundEngine (+650% growth), and Qualia (25 → 200+ team, unicorn).',
  },
};

function resolveAngle(angleParam: string | null, utmContent: string | null): AngleKey {
  const raw = (angleParam || '').toLowerCase().trim();
  if (raw === 'revops' || raw === 'crm') return 'revops';
  if (raw === 'playbook' || raw === 'process') return 'playbook';
  if (raw === 'vp-leader' || raw === 'cro' || raw === 'vp') return 'vp-leader';
  if (raw === 'track-record' || raw === 'authority') return 'track-record';

  const uc = (utmContent || '').toLowerCase();
  if (uc.includes('revops') || uc.includes('crm') || uc.includes('forecast')) return 'revops';
  if (uc.includes('vp_leader') || uc.includes('vpleader') || uc.includes('cro')) return 'vp-leader';
  if (uc.includes('process') || uc.includes('playbook') || uc.includes('stall')) return 'playbook';
  if (uc.includes('track_record') || uc.includes('authority')) return 'track-record';
  return 'default';
}

const VERIFIED_LEDGER = [
  {
    company: 'Main Street Hub',
    tag: 'In-House VP Sales',
    metric: '2 → 200 reps',
    detail: '4 US offices; acq. GoDaddy (~$175M)',
  },
  {
    company: 'OutboundEngine',
    tag: 'In-House SVP Sales',
    metric: '+650% growth',
    detail: 'Scaled full inside sales engine',
  },
  {
    company: 'Qualia',
    tag: 'In-House SVP Sales',
    metric: '25 → 200+ team',
    detail: '~15% market share & $1B+ unicorn',
  },
  {
    company: 'FiveStars',
    tag: 'GTM Advisory',
    metric: '$317M exit',
    detail: '6-mo turnaround ahead of SumUp sale',
  },
];

const PRIMARY_VIDEOS = [
  {
    name: 'Mark Fleming',
    company: 'DataFlik',
    plan: 'Complete Plan',
    takeaway:
      'Scaled from $2M on spreadsheets to a $6.9M ARR trajectory in 6 months (+245%) with full playbook & CRM architecture.',
    videoId: 'jZFGiWE1738',
    thumbUrl: '/images/site/markfleming-61c13a.png',
    avatarUrl: '/images/site/fleming-4ef712.jpg',
  },
  {
    name: 'Michael Caney',
    company: 'Highway',
    plan: 'Complete Plan',
    takeaway:
      'Grew from a handful to 900+ enterprise customers while fixing dirty CRM data and curing founder decision fatigue.',
    videoId: 'TD7YgfmHN0w',
    thumbUrl: '/images/proof/michael-caney-thumb.jpg',
    avatarUrl: '/images/proof/michael-caney-avatar.jpg',
  },
];

const EXTRA_VIDEOS = [
  {
    name: 'Tony Guarascio',
    company: 'Constrafor (CRO)',
    plan: 'Complete Plan',
    takeaway:
      'Directly contributed to profitability — fluent from transactional velocity to slow-moving enterprise sales.',
    videoId: '6cWlGSWhpxI',
    thumbUrl: '/images/site/hqdefault-166f01.jpg',
    avatarUrl: '/images/site/guarascio-63b8d2.jpg',
  },
  {
    name: 'Tom Curee',
    company: 'Qued (CEO)',
    plan: 'Complete Plan',
    takeaway:
      '“One of the best ROI decisions we’ve made — went from figuring it out as we went to a repeatable system.”',
    videoId: 'thkSyCtxbWI',
    thumbUrl: '/images/proof/tom-curee-thumb.jpg',
    avatarUrl: '/images/proof/tom-curee-avatar.jpg',
  },
  {
    name: 'Michael Worden',
    company: 'Right-Sized Inventory (CEO)',
    plan: 'Complete Plan',
    takeaway:
      '6-month full front-end GTM & CRM rebuild (“Scott doesn’t pull punches — happy to give a live reference”).',
    videoId: 'Y7dMCxwg4no',
    thumbUrl: '/images/site/hqdefault-1--44ef56.jpg',
    avatarUrl: '/images/site/1744260521433-24c0e0.jpg',
  },
];

const EXECUTIVE_FAQ = [
  {
    q: 'Do we actually work directly with Scott — or get handed off after onboarding?',
    a: 'You work directly with Scott on weekly GTM strategy, live call inspection, playbooks, and hiring calibration. When dedicated CRM & RevOps execution is part of your scope, our in-house RevOps team builds directly inside your stack alongside him so nothing dies in a slide deck.',
  },
  {
    q: 'Are we locked into a 12-month contract — and do we own everything built?',
    a: 'No 12-month lock-in. Starter ($3K/mo) and Dedicated RevOps ($5K/mo) run on bounded 3-month terms; Complete ($10K/mo) runs on a 6-month term with unlimited async work hours. Every playbook, CRM workflow, scorecard, and dashboard belongs 100% to your company.',
  },
  {
    q: 'Does this work for mid-market / enterprise sales, or only transactional SMB?',
    a: 'Both. Clients like Highway (900+ enterprise customers) and Constrafor (CRO Tony Guarascio: “transactional to slow-moving enterprise sales and everything in between”) use this exact system for multi-stakeholder enterprise deals as well as high-velocity SaaS.',
  },
  {
    q: 'Why pay $3K–$10K/mo instead of hiring a full-time VP of Sales or RevOps manager?',
    a: 'A full-time VP of Sales costs $350K+ OTE plus equity and 4 months to recruit—and fails inside 9 months if you haven’t documented the playbook or cleaned up your CRM yet. We start Week 1 to build the foundation and help calibrate the right hire when you’re ready.',
  },
  {
    q: 'How does recruiting & interview calibration work if we need to hire?',
    a: 'We write the 30/60/90 scorecard, tap Scott’s direct operator network for Founding AEs, RevOps, and sales leaders, and sit in on finalist interviews so you hire proven builders for your exact ACV and stage.',
  },
];

export default function AuditClient({
  initialAngle,
  initialUtmSource,
  initialUtmCampaign,
  initialUtmContent,
  initialVslUrl,
  initialBookingUrl,
}: AuditClientProps) {
  const utmSource = initialUtmSource || 'direct';
  const utmCampaign = initialUtmCampaign || 'organic';
  const angleKey = resolveAngle(initialAngle || null, initialUtmContent || null);
  const heroCopy = ANGLE_COPY[angleKey];
  const { trackInteraction, trackFunnelStep } = usePageEngagement({
    path: '/audit',
    variant: angleKey,
  });

  const router = useRouter();
  const [vslEmbedUrl] = useState(initialVslUrl);
  const [bookingEmbedUrl] = useState(initialBookingUrl);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [showMoreVideos, setShowMoreVideos] = useState(false);
  const [earlyEmail, setEarlyEmail] = useState('');
  const [earlySent, setEarlySent] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');

  // Fast 2-Step Qualification State (Zero essay wall before email capture)
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState('');
  const [arr, setArr] = useState('');
  const [primaryBottleneck, setPrimaryBottleneck] = useState(BOTTLENECK_OPTIONS[0]);
  const [company, setCompany] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [notes, setNotes] = useState('');
  const [showOptionalPrep, setShowOptionalPrep] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selfReportedSource, setSelfReportedSource] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formStarted, setFormStarted] = useState(false);
  const [submittedState, setSubmittedState] = useState<
    null | 'qualified' | 'early_stage' | 'candidate'
  >(null);
  const [error, setError] = useState('');

  // High-intent lead magnet capture for visitors not ready to book today
  const [softEmail, setSoftEmail] = useState('');
  const [softStatus, setSoftStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');

  // Auto-redirect to /audit/confirmed on Cal.com / Calendly embed booking completion (works on Cal.com Free plan)
  useEffect(() => {
    if (submittedState !== 'qualified' || !bookingEmbedUrl) return;
    const handleEmbedMessage = (event: MessageEvent) => {
      const origin = (event.origin || '').toLowerCase();
      const isCal = origin === 'https://cal.com' || origin === 'https://app.cal.com';
      const isCalendly = origin === 'https://calendly.com';
      if (!isCal && !isCalendly) return;

      const msg = event.data as Record<string, unknown> | null;
      if (!msg || typeof msg !== 'object') return;

      const calSuccess =
        isCal &&
        (msg.type === 'bookingSuccessful' ||
          msg.type === 'bookingSuccessfulV2' ||
          (msg.originator === 'CAL' &&
            typeof msg.type === 'string' &&
            msg.type.toLowerCase().includes('bookingsuccessful')));
      const calendlySuccess = isCalendly && msg.event === 'calendly.event_scheduled';

      if (!calSuccess && !calendlySuccess) return;

      const payload = (msg.data || msg.payload || {}) as Record<string, unknown>;
      const nestedBooking = (payload.booking || {}) as Record<string, unknown>;
      const uid = String(
        payload.uid ||
          nestedBooking.uid ||
          (typeof payload.invitee === 'object' && payload.invitee
            ? String((payload.invitee as Record<string, unknown>).uri || '').split('/').pop() || ''
            : '') ||
          ''
      ).trim();

      const params = new URLSearchParams();
      if (name.trim()) params.set('name', name.trim());
      if (uid) params.set('uid', uid);
      router.push(`/audit/confirmed${params.toString() ? `?${params.toString()}` : ''}`);
    };

    window.addEventListener('message', handleEmbedMessage);
    return () => window.removeEventListener('message', handleEmbedMessage);
  }, [submittedState, bookingEmbedUrl, name, router]);

  const buildPrefilledBookingUrl = (rawUrl: string, forIframe = false): string => {
    if (!rawUrl) return '';
    try {
      const url = new URL(rawUrl);
      if (forIframe && url.hostname.includes('cal.com')) {
        url.searchParams.set('embed', 'true');
        url.searchParams.set('layout', 'month_view');
      }
      if (name.trim()) url.searchParams.set('name', name.trim());
      if (email.trim()) url.searchParams.set('email', email.trim());
      const parts = [
        company.trim() ? `${company.trim()} (${arr})` : arr,
        companyWebsite.trim() ? companyWebsite.trim() : '',
        primaryBottleneck ? `Focus: ${primaryBottleneck}` : '',
        notes.trim() ? notes.trim().slice(0, 200) : '',
      ].filter(Boolean);
      const context = parts.join(' | ');
      if (context) {
        if (url.hostname.includes('calendly.com')) {
          url.searchParams.set('a1', context);
        } else {
          url.searchParams.set('notes', context);
        }
      }
      return url.toString();
    } catch {
      return rawUrl;
    }
  };

  const trackFormStartOnce = () => {
    if (!formStarted) {
      setFormStarted(true);
      fireBrowserMetaEvent('FormStart', {
        form_id: 'audit_executive_briefing_v3',
        page_type: 'paid_landing',
      });
    }
  };

  const handleEarlyStageCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!earlyEmail.trim()) return;
    setEarlySent('submitting');
    try {
      const fbp = getCookieValue('_fbp');
      const fbc = getCookieValue('_fbc');
      // /api/audit handles both logging the early-stage lead, adding to subscribers,
      // firing EarlyStageLead CAPI, and scheduling the Track 3 nurture sequence once.
      const auditRes = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: earlyEmail.trim().split('@')[0] || 'Founder',
          email: earlyEmail.trim(),
          role: role || 'Founder / CEO',
          arr: arr || 'Under $500K ARR',
          primaryBottleneck: 'Early-stage newsletter',
          sourceFunnel: '/audit',
          utmSource,
          utmCampaign,
          fbp,
          fbc,
          sessionId: getOrCreateSessionId(),
        }),
      });
      if (!auditRes.ok) throw new Error('Early-stage submission failed');
      const data = await auditRes.json().catch(() => ({}));
      if (data.audit?.id) {
        fireBrowserMetaEvent(
          'EarlyStageLead',
          { content_category: arr || 'Under $500K ARR', value: 0, currency: 'USD' },
          `early_${data.audit.id}`
        );
      }
      setEarlySent('done');
      setEarlyEmail('');
    } catch {
      setEarlySent('error');
    }
  };

  const handleStep1Continue = () => {
    if (!role || !arr) {
      setError('Select both your role and current ARR to continue.');
      return;
    }
    setError('');
    trackFunnelStep('step1_started', { role, arr });
    if (role.toLowerCase().includes('looking for')) {
      trackInteraction('audit_candidate_branch', { targetId: 'step1' });
      setSubmittedState('candidate');
      return;
    }
    if (arr.includes('Under $500K')) {
      trackInteraction('audit_early_stage_branch', { targetId: 'step1' });
      setSubmittedState('early_stage');
      return;
    }
    trackFormStartOnce();
    trackFunnelStep('step2_reached', { role, arr });
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const eventId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const fbp = getCookieValue('_fbp');
      const fbc = getCookieValue('_fbc');

      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          companyWebsite,
          role,
          arr,
          primaryBottleneck,
          notes,
          sourceFunnel: '/audit',
          selfReportedSource: selfReportedSource || undefined,
          website_url: honeypot,
          utmSource,
          utmCampaign,
          eventId,
          fbp,
          fbc,
          sessionId: getOrCreateSessionId(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed.');

      trackFunnelStep('submitted', { role, arr, bottleneck: primaryBottleneck });

      if (data.qualifiedForCalendar && data.audit?.id) {
        fireBrowserMetaEvent(
          'Lead',
          { content_category: arr, value: 300, currency: 'USD' },
          eventId
        );
        fireBrowserMetaEvent(
          'QualifiedLead',
          { content_category: arr, value: data.audit.capiValue || 5000, currency: 'USD' },
          `qual_${data.audit.id}`
        );
        fireBrowserMetaEvent('BookingStart', {
          content_category: arr,
          lead_id: data.audit.id,
        });
        setSubmittedState('qualified');
      } else if (data.isJobSeeker) {
        setSubmittedState('candidate');
      } else {
        if (data.audit?.id) {
          fireBrowserMetaEvent(
            'EarlyStageLead',
            { content_category: arr, value: 0, currency: 'USD' },
            `early_${data.audit.id}`
          );
        }
        setSubmittedState('early_stage');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSoftSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!softEmail.trim()) return;
    setSoftStatus('submitting');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: softEmail.trim(),
          source: `audit_newsletter:${utmSource}:${utmCampaign}`,
          sessionId: getOrCreateSessionId(),
        }),
      });
      if (res.ok) {
        trackInteraction('audit_newsletter_subscribed', { targetId: 'soft_magnet' });
        setSoftStatus('done');
        setSoftEmail('');
      } else {
        setSoftStatus('error');
      }
    } catch {
      setSoftStatus('error');
    }
  };

  const visibleVideos = showMoreVideos ? [...PRIMARY_VIDEOS, ...EXTRA_VIDEOS] : PRIMARY_VIDEOS;

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pt-24 sm:pt-28 pb-20 overflow-x-clip">
      <div className="mx-auto px-4 sm:px-6 max-w-3xl">
        {/* BLOCK 1: Hero + Verified Track Record Ledger */}
        <header data-track-section="hero" className="mb-12">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="text-xs text-[#6b665e]">
              {heroCopy.eyebrow}
            </span>
            <a
              href="https://www.linkedin.com/in/scottleese/details/recommendations/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#3d3a34] bg-white rounded-md border border-[#141413]/12 px-3 py-1 hover:border-[#141413]/35 transition-colors"
            >
              <span className="font-medium text-[#141413]">103 LinkedIn Recs</span>
              <span className="text-[#141413]/25">&middot;</span>
              <span>6x VP of Sales</span>
            </a>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif tracking-tight text-[#141413] leading-[1.08] mb-4">
            {heroCopy.h1}
          </h1>
          <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed mb-7">
            {heroCopy.lead}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-9">
            <a
              href="#talk"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors shrink-0 whitespace-nowrap"
            >
              Book a 20-Min GTM Call &darr;
            </a>
            <span className="text-xs text-[#6b665e] leading-snug">
              For Seed&ndash;Series B teams past $500K ARR &middot; Direct with Scott Leese
            </span>
          </div>

          {/* 4-Card Verified Operating Track Record */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {VERIFIED_LEDGER.map((item) => (
              <div key={item.company} className="bg-white rounded-lg border border-[#141413]/[0.09] p-4 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div>
                  <div className="text-[11px] text-[#6b665e] mb-1">
                    {item.tag}
                  </div>
                  <div className="font-serif text-base sm:text-lg text-[#141413] leading-tight">
                    {item.company}
                  </div>
                  <div className="text-sm sm:text-base font-medium text-[#141413] mt-1">
                    {item.metric}
                  </div>
                </div>
                <p className="text-[11px] text-[#6b665e] leading-snug mt-2">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-3 text-xs text-[#6b665e]">
            6x in-house VP of Sales &middot; 200+ startups advised &middot; 12 unicorns &middot; 15 exits
          </div>
        </header>

        {/* Optional Briefing Video */}
        {vslEmbedUrl && (
          <section className="mb-10">
            <div className="aspect-video w-full bg-[#141413] rounded-lg border border-[#141413]/12 overflow-hidden">
              <iframe
                src={vslEmbedUrl}
                title="Scott Leese — How We Work With Scaling Startups"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="mt-2 text-xs text-[#6b665e]">
              3-minute overview: how Scott Leese Consulting steps into $1M–$25M teams.
            </div>
          </section>
        )}

        {/* BLOCK 2: Who You Work With & What Happens in 20 Minutes */}
        <section data-track-section="who_you_work_with" className="mb-10 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-start gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/scott-portrait.jpg"
                  alt="Scott Leese"
                  className="w-14 h-14 rounded-full object-cover ring-1 ring-[#141413]/10 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-serif text-lg text-[#141413] leading-tight">Scott Leese</div>
                  <div className="text-xs text-[#6b665e] mt-0.5 mb-2">
                    Founder &middot; GTM &amp; Sales Leadership
                  </div>
                  <p className="text-xs text-[#3d3a34] leading-relaxed">
                    Direct weekly calls covering sales playbooks, live call reviews, leader coaching, comp plans, and Founding AE / VP hiring calibration.
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#141413]/[0.07] text-xs text-[#3d3a34] font-serif">
                &ldquo;He just got down to it. Always available to answer questions.&rdquo;{' '}
                <span className="font-sans text-[11px] text-[#6b665e]">&mdash; Verified G2 Client</span>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div>
                <div className="font-serif text-lg text-[#141413] leading-tight">Built-In CRM &amp; RevOps Execution</div>
                <div className="text-xs text-[#6b665e] mt-0.5 mb-2">
                  Hands-On Execution Inside Your Org
                </div>
                <p className="text-xs text-[#3d3a34] leading-relaxed">
                  Great talk tracks die inside a broken CRM. Our dedicated RevOps operators step directly into your stack to rebuild your stages, routing SLAs, enrichment, and board forecasting.
                </p>
              </div>
              <div className="pt-3 border-t border-[#141413]/[0.07] text-xs text-[#3d3a34] font-serif">
                &ldquo;We now have a systemised and scalable sales process.&rdquo;{' '}
                <span className="font-sans text-[11px] text-[#6b665e]">&mdash; Christie D., G2</span>
              </div>
            </div>
          </div>

          <div className="bg-[#f0eee6] border border-[#141413]/[0.08] rounded-lg p-6 sm:p-7">
            <div className="text-xs font-medium text-[#6b665e] mb-3">
              What happens on the 20-minute call
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs sm:text-sm text-[#3d3a34] leading-relaxed">
              <div>
                <div className="font-medium text-[#141413] mb-1">01. Isolate the bottleneck</div>
                Pinpoint what&apos;s stalling your next $5M: playbook, CRM/RevOps, or hiring sequence.
              </div>
              <div>
                <div className="font-medium text-[#141413] mb-1">02. Pressure-test 90 days</div>
                Clarify whether to hire a VP now or wait, and which 2 CRM fixes clean up your forecast.
              </div>
              <div>
                <div className="font-medium text-[#141413] mb-1">03. Straight answer on fit</div>
                If you can fix it internally, we&apos;ll tell you how. If stepping in makes sense, we&apos;ll outline scope.
              </div>
            </div>
          </div>
        </section>

        {/* BLOCK 3: Proof That Matters */}
        <section data-track-section="client_proof_videos" className="mb-10">
          <div className="py-7 border-y border-[#141413]/[0.09] mb-7">
            <blockquote className="text-lg sm:text-xl font-serif text-[#141413] leading-relaxed mb-4">
              &ldquo;Scott&apos;s direct &amp; transparent approach led to a complete transformation within six months. He worked closely with all levels of our team, providing critical feedback &amp; tangible steps, even getting on the phones to identify gaps. His contributions were crucial in our $317M sale of FiveStars to SumUp.&rdquo;
            </blockquote>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/proof/matt-curl.jpg"
                alt="Matt Curl"
                className="w-9 h-9 rounded-full object-cover ring-1 ring-[#141413]/10"
              />
              <div className="text-xs">
                <div className="font-medium text-[#141413]">Matt Curl</div>
                <div className="text-[#6b665e]">COO, Apollo.io (formerly FiveStars)</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="text-xs text-[#6b665e] font-medium">
              Clients who ran the engagement
            </div>
            <button
              type="button"
              onClick={() => setShowMoreVideos((v) => !v)}
              className="text-xs text-[#3d3a34] hover:text-[#141413] underline underline-offset-4 cursor-pointer"
            >
              {showMoreVideos
                ? 'Show fewer clips'
                : '+ 3 more B2B client clips'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visibleVideos.map((vid) => {
              const isPlaying = playingVideoId === vid.videoId;
              return (
                <div key={vid.videoId} className="bg-white rounded-lg border border-[#141413]/[0.09] p-4 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div>
                    <div className="relative aspect-video bg-[#141413] rounded-md mb-3 overflow-hidden">
                      {isPlaying ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${vid.videoId}?autoplay=1`}
                          title={`${vid.name} — ${vid.company}`}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlayingVideoId(vid.videoId)}
                          className="group relative w-full h-full block cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={vid.thumbUrl}
                            alt={`${vid.name} — ${vid.company}`}
                            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-300"
                          />
                          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                            <div className="w-11 h-11 rounded-full bg-white/95 text-[#141413] group-hover:bg-[#141413] group-hover:text-white flex items-center justify-center shadow transition-colors">
                              <span className="ml-0.5 text-sm">▶</span>
                            </div>
                          </div>
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#3d3a34] leading-relaxed mb-3">
                      {vid.takeaway}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#141413]/[0.07]">
                    <div className="flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={vid.avatarUrl}
                        alt={vid.name}
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-[#141413]/10"
                      />
                      <div className="text-sm font-medium text-[#141413] leading-tight">
                        {vid.name}, {vid.company}
                      </div>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#f0eee6] text-[#3d3a34] shrink-0">
                      {vid.plan}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* BLOCK 4: Unified 30/60/90 Scope + Retainers */}
        <section data-track-section="scope_and_pricing" className="mb-10 bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-[#6b665e] mb-1.5">
            90-day ownership &middot; Transparent retainers
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-2">
            We diagnose first—then build what you keep forever.
          </h2>
          <p className="text-xs sm:text-sm text-[#3d3a34] leading-relaxed mb-6">
            Days 1&ndash;30: fix CRM/routing leaks &amp; inspect live calls. Days 31&ndash;60: write your repeatable playbook, stage gates &amp; hiring scorecards. Days 61&ndash;90: install board-ready forecasting &amp; internal handoff—at a fraction of one $350K VP mis-hire.
          </p>

          <div className="divide-y divide-[#141413]/[0.07] border-y border-[#141413]/[0.07] text-sm mb-6">
            <div className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <div>
                <span className="font-medium text-[#141413]">Starter Advisory</span>{' '}
                <span className="text-xs text-[#6b665e]">
                  &mdash; 1 call/wk w/ Scott + unlimited async hours
                </span>
              </div>
              <span className="text-xs font-medium text-[#141413] shrink-0">$3,000/mo &middot; 3 mo</span>
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <div>
                <span className="font-medium text-[#141413]">Dedicated RevOps</span>{' '}
                <span className="text-xs text-[#6b665e]">
                  &mdash; 2 calls/wk + unlimited async hours (CRM, routing &amp; forecasting)
                </span>
              </div>
              <span className="text-xs font-medium text-[#141413] shrink-0">$5,000/mo &middot; 3 mo</span>
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <div>
                <span className="font-medium text-[#141413]">Complete Fractional GTM</span>{' '}
                <span className="text-xs text-[#6b665e]">
                  &mdash; Up to 3 calls/wk across Playbooks, Coaching, CRM/RevOps &amp; Hiring
                </span>
              </div>
              <span className="text-xs font-medium text-[#141413] shrink-0">$10,000/mo &middot; 6 mo</span>
            </div>
          </div>

          {/* Build vs. Full-Time Hire Cost Comparison */}
          <div className="mb-5 bg-[#faf9f5] rounded-lg border border-[#141413]/[0.08] p-4">
            <div className="text-xs text-[#6b665e] mb-3">
              Build vs. full-time hire math
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white rounded-md border border-[#141413]/[0.08] p-3.5">
                <div className="font-medium text-[#141413]">Full-Time VP of Sales</div>
                <div className="text-[#3d3a34] font-medium mt-0.5">$350K+ OTE + equity</div>
                <div className="text-[#6b665e] mt-1">3–4 mo search; high risk pre-playbook.</div>
              </div>
              <div className="bg-white rounded-md border border-[#141413]/[0.08] p-3.5">
                <div className="font-medium text-[#141413]">Full-Time RevOps Lead</div>
                <div className="text-[#3d3a34] font-medium mt-0.5">$150K–$180K loaded</div>
                <div className="text-[#6b665e] mt-1">2–3 mo search; no sales leadership.</div>
              </div>
              <div className="bg-[#141413] text-[#faf9f5] rounded-md p-3.5">
                <div className="font-medium">Scott Leese Consulting</div>
                <div className="text-emerald-300 font-medium mt-0.5">$3K–$10K/mo (3–6 mo)</div>
                <div className="text-[#faf9f5]/70 mt-1">Starts Week 1; you keep 100% of the build.</div>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#6b665e]">
            <strong className="font-medium text-[#141413]">Not a fit</strong> for pre-PMF startups under $500K ARR, teams seeking an outsourced cold-calling agency, or boards wanting a slide deck without execution.
          </p>
        </section>

        {/* Executive Diligence FAQ */}
        <section className="mb-10 bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-[#6b665e] mb-1.5">FAQ</div>
          <h2 className="text-2xl font-serif text-[#141413] mb-4">
            Straight answers before we talk
          </h2>
          <div className="divide-y divide-[#141413]/[0.07] border-t border-[#141413]/[0.07]">
            {EXECUTIVE_FAQ.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-sm sm:text-base font-medium text-[#141413]">
                  <span>{item.q}</span>
                  <span className="text-lg font-light text-[#6b665e] group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-xs sm:text-sm text-[#3d3a34] leading-relaxed pr-6">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* BLOCK 5: Fast 2-Step Booking Card -> In-Place Calendar */}
        <section id="talk" data-track-section="booking_form" className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-8 scroll-mt-24 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {submittedState === null ? (
            <>
              <div className="flex items-center justify-between gap-4 mb-3">
                <div className="text-xs text-[#6b665e] font-medium">
                  Step {step} of 2 &middot; 20-Min GTM Call
                </div>
                <div className="flex gap-1.5" aria-hidden="true">
                  {[1, 2].map((s) => (
                    <span
                      key={s}
                      className={`h-1.5 w-9 rounded-full transition-colors ${
                        s <= step ? 'bg-[#141413]' : 'bg-[#141413]/12'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-2">
                {step === 1
                  ? 'First, make sure we’re the right room for your stage.'
                  : 'Pick your #1 focus & unlock our direct calendar.'}
              </h2>
              <p className="text-sm text-[#3d3a34] mb-6">
                {step === 1
                  ? 'Tap your role and current ARR—if you’re past $500K ARR, you’ll see open 20-minute slots next.'
                  : 'One tap + 3 quick details. You’ll pick a time directly on the next screen.'}
              </p>

              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-medium text-[#3d3a34] mb-2">
                      1. Your Role *
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ROLE_OPTIONS.map((opt) => {
                        const selected = role === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setRole(opt);
                              setError('');
                            }}
                            className={`flex items-center justify-between gap-2 text-left px-4 py-3 rounded-lg text-sm border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#141413] text-[#faf9f5] border-[#141413] font-medium'
                                : 'bg-[#faf9f5] text-[#141413] border-[#141413]/14 hover:border-[#141413]'
                            }`}
                          >
                            <span>{opt}</span>
                            {selected && <span className="text-xs shrink-0">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-[#3d3a34] mb-2">
                      2. Current ARR *
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ARR_OPTIONS.map((opt) => {
                        const selected = arr === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setArr(opt);
                              setError('');
                            }}
                            className={`flex items-center justify-between gap-2 text-left px-4 py-3 rounded-lg text-sm border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#141413] text-[#faf9f5] border-[#141413] font-medium'
                                : 'bg-[#faf9f5] text-[#141413] border-[#141413]/14 hover:border-[#141413]'
                            }`}
                          >
                            <span>{opt}</span>
                            {selected && <span className="text-xs shrink-0">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {error && <p className="text-xs text-[#9f1239]">{error}</p>}

                  <button
                    type="button"
                    onClick={handleStep1Continue}
                    className="w-full py-3.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer"
                  >
                    Continue &rarr;
                  </button>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="audit_website_url">Website</label>
                    <input
                      id="audit_website_url"
                      name="website_url"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div>
                    <div className="text-xs font-medium text-[#3d3a34] mb-2">
                      Primary Focus (1 Tap)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {BOTTLENECK_OPTIONS.map((opt) => {
                        const selected = primaryBottleneck === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPrimaryBottleneck(opt)}
                            className={`px-3.5 py-2 rounded-md text-xs sm:text-sm border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#141413] text-[#faf9f5] border-[#141413] font-medium'
                                : 'bg-[#faf9f5] text-[#141413] border-[#141413]/14 hover:border-[#141413]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Acme Software"
                        className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                        Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(555) 000-0000"
                        className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#6b665e] mb-2">
                      How did you first find Scott? (Optional)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {['ChatGPT / AI', 'Perplexity', 'Google', 'LinkedIn', 'YouTube', 'Podcast', 'Referral'].map(
                        (src) => (
                          <button
                            key={src}
                            type="button"
                            onClick={() => setSelfReportedSource((prev) => (prev === src ? '' : src))}
                            className={`px-3 py-1.5 rounded-md text-xs border transition-colors cursor-pointer ${
                              selfReportedSource === src
                                ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                                : 'bg-[#faf9f5] text-[#3d3a34] border-[#141413]/14 hover:border-[#141413]'
                            }`}
                          >
                            {src}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setShowOptionalPrep((v) => !v)}
                      className="text-xs text-[#3d3a34] hover:text-[#141413] underline underline-offset-4 cursor-pointer"
                    >
                      {showOptionalPrep
                        ? '− Hide optional prep details'
                        : '+ Add company website or quick note (optional)'}
                    </button>
                    {showOptionalPrep && (
                      <div className="mt-3 space-y-3 pt-3 border-t border-[#141413]/[0.07]">
                        <div>
                          <label className="block text-xs font-medium text-[#6b665e] mb-1.5">
                            Company Website (Optional)
                          </label>
                          <input
                            type="text"
                            value={companyWebsite}
                            onChange={(e) => setCompanyWebsite(e.target.value)}
                            placeholder="acme.com"
                            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-2.5 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#6b665e] mb-1.5">
                            Quick Note for Scott (Optional)
                          </label>
                          <textarea
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="e.g. 4 AEs, messy CRM stages, hiring first VP in Q3..."
                            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-2.5 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {error && <p className="text-xs text-[#9f1239]">{error}</p>}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setStep(1);
                      }}
                      className="px-5 py-3 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] text-sm font-medium cursor-pointer shrink-0"
                    >
                      &larr; Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer"
                    >
                      {submitting ? 'Opening Calendar...' : 'See Open 20-Min Times →'}
                    </button>
                  </div>
                </form>
              )}

              {/* Contextual Founder Receipt */}
              <blockquote className="mt-7 pt-6 border-t border-[#141413]/[0.07]">
                <p className="text-xs sm:text-sm text-[#3d3a34] leading-relaxed mb-2.5">
                  &ldquo;Scott made a big impact on me from day 1 working together. His no-fluff approach to doing what&apos;s necessary to build teams the right way is the best I&apos;ve seen after working with several consultants over the years.&rdquo;
                </p>
                <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b665e]">
                  <span>
                    <strong className="font-medium text-[#141413]">Justin Jay Johnson</strong> &middot; Co-Founder &amp; CRO, Synopsis
                  </span>
                  <a
                    href="https://www.linkedin.com/in/scottleese/details/recommendations/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#3d3a34] hover:text-[#141413] underline underline-offset-4"
                  >
                    103 LinkedIn Recommendations &rarr;
                  </a>
                </footer>
              </blockquote>
            </>
          ) : submittedState === 'qualified' ? (
            <div>
              <div className="inline-block px-3 py-1 rounded-md bg-emerald-50 text-xs text-emerald-800 font-medium mb-3">
                Brief received &middot; {company}
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-3">
                Grab 20 minutes directly, {name.split(' ')[0] || name}.
              </h2>
              {bookingEmbedUrl ? (
                <>
                  <p className="text-sm text-[#3d3a34] mb-6">
                    Your details ({primaryBottleneck}) are pre-filled below so we can skip the intro fluff and dig straight into your bottleneck.
                  </p>
                  <div className="rounded-lg overflow-hidden border border-[#141413]/[0.09]">
                    <iframe
                      src={buildPrefilledBookingUrl(bookingEmbedUrl, true)}
                      title="Book 20-Min Diagnosis with Scott Leese"
                      className="w-full h-[640px] border-0"
                    />
                  </div>
                  <div className="mt-3 text-right">
                    <a
                      href={buildPrefilledBookingUrl(bookingEmbedUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#6b665e] hover:text-[#141413] underline underline-offset-4"
                    >
                      Calendar not loading? Open directly in a new tab &rarr;
                    </a>
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#3d3a34] leading-relaxed">
                  Your note went straight to Scott&apos;s desk. Expect a direct reply from{' '}
                  <a
                    href="mailto:scott@scottleeseconsulting.com"
                    className="underline text-[#141413] font-medium"
                  >
                    scott@scottleeseconsulting.com
                  </a>{' '}
                  within one business day with a few open times to talk.
                </p>
              )}
            </div>
          ) : submittedState === 'candidate' ? (
            <div>
              <h2 className="text-2xl font-serif text-[#141413] mb-3">
                Looking for your next sales or RevOps seat?
              </h2>
              <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
                This page is for founders and executives looking for Advisory or RevOps. Submit your profile on our Recruiting page so we can match you with startups hiring across Scott&apos;s 200+ startup network.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/talent#portal"
                  className="inline-block px-6 py-2.5 rounded-lg bg-[#141413] text-[#faf9f5] text-sm font-medium"
                >
                  Go to Recruiting &rarr;
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedState(null);
                    setStep(1);
                  }}
                  className="px-5 py-2.5 rounded-lg border border-[#141413]/15 text-[#141413] text-sm cursor-pointer"
                >
                  &larr; Go Back
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-serif text-[#141413] mb-3">
                Hold onto your cash for now.
              </h2>
              <p className="text-sm text-[#3d3a34] leading-relaxed mb-5">
                Under $500K ARR, you shouldn&apos;t spend $3K&ndash;$10K/month on fractional consulting retainers. Join The Leese Effect newsletter, read Addicted to the Process, and dig through the 153 Field Notes essays—build your first $500K yourself, then reach back out when it&apos;s time to scale the team.
              </p>
              {earlySent === 'done' ? (
                <div className="mb-5 text-xs font-medium text-emerald-800 bg-emerald-50 rounded-lg px-4 py-3">
                  You&apos;re on The Leese Effect — check your inbox for a few essays to start with.
                </div>
              ) : (
                <form onSubmit={handleEarlyStageCapture} className="flex flex-col sm:flex-row gap-2.5 mb-5">
                  <input
                    type="email"
                    required
                    value={earlyEmail}
                    onChange={(e) => setEarlyEmail(e.target.value)}
                    placeholder="founder@company.com"
                    className="flex-1 bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                  <button
                    type="submit"
                    disabled={earlySent === 'submitting'}
                    className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium cursor-pointer shrink-0"
                  >
                    {earlySent === 'submitting' ? 'Joining...' : 'Join The Leese Effect'}
                  </button>
                </form>
              )}
              {earlySent === 'error' && (
                <p className="text-xs text-[#9f1239] mb-4">Unable to send right now — explore Scott&apos;s books and field notes directly below.</p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/books"
                  className="px-5 py-2.5 rounded-lg bg-[#141413] text-[#faf9f5] text-sm font-medium"
                >
                  The 3 Books &rarr;
                </Link>
                <Link
                  href="/blog"
                  className="px-5 py-2.5 rounded-lg border border-[#141413]/15 text-[#141413] text-sm font-medium"
                >
                  153 Field Notes &rarr;
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedState(null);
                    setStep(1);
                  }}
                  className="px-3 py-2.5 text-xs text-[#6b665e] hover:text-[#141413] underline cursor-pointer"
                >
                  Picked the wrong ARR? Go back
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Soft Newsletter Capture Below #talk */}
        {submittedState === null && (
          <section className="mt-10">
            <div id="newsletter-soft" className="rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-6 sm:p-8 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div className="max-w-md">
                  <div className="text-xs text-[#6b665e] mb-1">
                    Not ready for a call this week?
                  </div>
                  <h3 className="text-xl font-serif text-[#141413] mb-1">
                    Read The Leese Effect instead
                  </h3>
                  <p className="text-xs text-[#3d3a34] leading-relaxed">
                    Straight weekly notes from Scott on scaling B2B sales from $0 to $25M and avoiding expensive sales leadership mistakes.
                  </p>
                </div>
                {softStatus === 'done' ? (
                  <div className="flex flex-col sm:items-end gap-2 shrink-0">
                    <div className="text-xs font-medium text-emerald-800 bg-emerald-50 rounded-md px-3.5 py-2">
                      Subscribed &mdash; welcome to The Leese Effect.
                    </div>
                    <Link
                      href="/case-studies"
                      className="px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium transition-colors text-center"
                    >
                      Read Client Case Studies &rarr;
                    </Link>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSoftSubscribe}
                    className="flex flex-col sm:flex-row w-full sm:w-auto gap-2 shrink-0"
                  >
                    <input
                      type="email"
                      required
                      value={softEmail}
                      onChange={(e) => setSoftEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full sm:w-56 bg-white border border-[#141413]/15 rounded-lg px-4 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                    />
                    <button
                      type="submit"
                      disabled={softStatus === 'submitting'}
                      className="px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {softStatus === 'submitting' ? '...' : 'Subscribe'}
                    </button>
                  </form>
                )}
              </div>
              {softStatus === 'error' && (
                <p className="text-xs text-[#9f1239] mt-2">
                  Please enter a valid work email and try again.
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
