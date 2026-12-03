'use client';

import { useState, useMemo } from 'react';

interface BriefClientProps {
  unlockedViaAdmin?: boolean;
}

interface SiteModule {
  num: string;
  title: string;
  summary: string;
  routes: Array<{ label: string; href: string }>;
  highlights: string[];
}

const SITE_MODULES: SiteModule[] = [
  {
    num: '01',
    title: 'Advisory & Case Studies',
    summary: 'Replaces scottleeseconsulting.com with clear tiers, verified ROI proof, and working intake.',
    routes: [
      { label: '/advisory', href: '/advisory' },
      { label: '/case-studies', href: '/case-studies' },
    ],
    highlights: [
      'Starter ($3K/mo), Dedicated RevOps ($5K/mo), Complete ($10K/mo)',
      '6 full client case studies (DataFlik, Highway, FiveStars, Constrafor, Qued, RSI)',
      'Interactive 16-workstream scope matrix & live booking/contact capture',
    ],
  },
  {
    num: '02',
    title: 'Paid Briefing Funnel',
    summary: 'Distraction-free landing page built to turn cold ad clicks into qualified 20-minute calls.',
    routes: [
      { label: '/audit', href: '/audit' },
      { label: '/audit/confirmed', href: '/audit/confirmed' },
    ],
    highlights: [
      'Headline automatically matches ad angle (playbook, revops, vp-leader, track-record)',
      '2-step ARR & role filter screens out <$500K & job seekers before calendar opens',
      'Inline Cal.com embed with automatic redirect to pre-call confirmation page',
    ],
  },
  {
    num: '03',
    title: 'Recruiting & IG Link Hub',
    summary: 'Turns Scott’s 227K Instagram audience and founder hiring demand into structured deal flow.',
    routes: [
      { label: '/talent', href: '/talent' },
      { label: '/links', href: '/links' },
    ],
    highlights: [
      'Dual-sided Recruiting intake: founders hiring + vetted sales operators joining network',
      'Branded /links page replaces Linktree and keeps traffic on scottleese.com',
      'Isolated from advisory ad events so job seekers never pollute paid Meta data',
    ],
  },
  {
    num: '04',
    title: 'Speaking, Media & Events',
    summary: 'High-margin keynote, brand sponsorship, and Surf & Sales pages under one roof.',
    routes: [
      { label: '/speaking', href: '/speaking' },
      { label: '/media', href: '/media' },
      { label: '/events', href: '/events' },
    ],
    highlights: [
      'Interactive 12-slide Speaker Portfolio + SKO inquiry intake',
      'Live Creator Media Kit (406.5K+ reach, $6K IG Reel to $25K annual partner)',
      'Surf & Sales hub ($3,950–$4,950 seats + $15K–$45K sponsor tiers)',
    ],
  },
  {
    num: '05',
    title: 'Authority, SEO & AI Search',
    summary: 'Consolidates 10+ years of content so Google and AI search engines recommend Scott first.',
    routes: [
      { label: '/blog', href: '/blog' },
      { label: '/podcast', href: '/podcast' },
      { label: '/books', href: '/books' },
      { label: '/invest', href: '/invest' },
    ],
    highlights: [
      '153 searchable essays + 100 podcast appearances with sticky audio player',
      '30+ 301 redirects pre-wired for scottleeseconsulting.com consolidation',
      'Verified Salesforce & Gong author schema + llms.txt for AI answer visibility',
    ],
  },
  {
    num: '06',
    title: 'Private Command Desk',
    summary: 'One internal 5-tab operating desk for leads, recruiting, traffic attribution, and live settings.',
    routes: [{ label: '/admin', href: '/admin' }],
    highlights: [
      'Unified Pipeline CRM + Recruiting + Speaking/Media/Newsletter Inquiries',
      'First-Party Traffic Radar (SQLite visitor paths, page dwell, UTM/referrer stitching)',
      'Live Settings tab to swap video, calendar, webhook & fire Meta CAPI Purchase events',
    ],
  },
];

const FUNNEL_STEPS = [
  {
    step: '01',
    title: 'Traffic + Capture',
    sub: 'Meta Ads, LinkedIn & 406.5K Organic',
    detail: '180-day server-side first & last-touch cookies lock in UTM, fbclid, and AI/search referrers before Safari clears them.',
  },
  {
    step: '02',
    title: 'ARR & Role Gate',
    sub: 'scottleese.com/audit',
    detail: '2-step executive filter checks role & ARR. Only $500K+ Founders, CEOs, CROs & VPs unlock the calendar and fire Meta QualifiedLead.',
  },
  {
    step: '03',
    title: 'Inline Booking',
    sub: 'Cal.com + Webhook',
    detail: 'Booked calls auto-log in /admin, ping email/Slack instantly, redirect to /audit/confirmed, and send deduplicated Meta Schedule.',
  },
  {
    step: '04',
    title: 'Automated Follow-Up',
    sub: 'Native Resend Sequences',
    detail: 'Unbooked $500K+ leads get 5 plain-text notes in Scott’s voice over 14 days (plus Day 45/60). Auto-cancels the second they book.',
  },
  {
    step: '05',
    title: 'Closed-Loop CAPI',
    sub: 'Offline Revenue Feedback',
    detail: 'Marking a deal Closed Won ($9K / $15K / $60K) sends real revenue back to Meta so the algorithm hunts more $1M–$25M buyers.',
  },
];

interface AdPreview {
  id: string;
  lane: 'Cold Acquisition' | 'Warm Retargeting';
  title: string;
  angle: string;
  image: string;
  storyImage: string;
  destination: string;
}

const AD_PREVIEWS: AdPreview[] = [
  {
    id: 'ad-13',
    lane: 'Cold Acquisition',
    title: 'DataFlik $2M → $6.9M Photo Proof',
    angle: 'Real executive room photo of Scott paired with verified client outcomes (DataFlik, Highway, FiveStars) leading straight to /audit.',
    image: '/images/ads/ad-13-scott-portrait-dataflik-proof-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-13-scott-portrait-dataflik-proof-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-05',
    lane: 'Cold Acquisition',
    title: 'Field Note: Process Before Quota',
    angle: 'Calls out the exact $2M–$10M founder wall: premature VP hires, broken CRM stages, and advisors who hand over decks.',
    image: '/images/ads/ad-05-notes-process-before-quota-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-05-notes-process-before-quota-story-9x16.png?v=2',
    destination: '/audit?angle=playbook',
  },
  {
    id: 'ad-07',
    lane: 'Cold Acquisition',
    title: 'Verified Operating Track Record',
    angle: 'Separates 6x in-house VP runs (Main Street Hub, OutboundEngine, Qualia) and FiveStars $317M exit from career consultants.',
    image: '/images/ads/ad-07-track-record-ledger-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-07-track-record-ledger-story-9x16.png?v=2',
    destination: '/audit?angle=track-record',
  },
  {
    id: 'ad-10',
    lane: 'Warm Retargeting',
    title: '4.8/5 Verified G2 Proof',
    angle: 'Follows site visitors with independent third-party founder quotes on speed, repeatable sales process, and recruiting rolodex.',
    image: '/images/ads/ad-10-g2-verified-reviews-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-10-g2-verified-reviews-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-12',
    lane: 'Cold Acquisition',
    title: 'For Newly Hired VPs & CROs',
    angle: 'Speaks directly to VPs of Sales handed a 90-day board number with a messy CRM and zero documented process.',
    image: '/images/ads/ad-12-vp-sales-building-plane-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-12-vp-sales-building-plane-story-9x16.png?v=2',
    destination: '/audit?angle=vp-leader',
  },
  {
    id: 'ad-06',
    lane: 'Cold Acquisition',
    title: 'Why Your First VP of Sales Failed',
    angle: 'Blunt operator truth on why hiring a “VP of Spreadsheets” before documenting the playbook burns 12 months of runway.',
    image: '/images/ads/ad-06-linkedin-vp-hire-post-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-06-linkedin-vp-hire-post-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-02',
    lane: 'Warm Retargeting',
    title: 'Matt Curl · $317M FiveStars Exit',
    angle: 'Direct quote from Apollo.io COO Matt Curl on Scott’s 6-month hands-on transformation ahead of FiveStars’ $317M acquisition.',
    image: '/images/ads/ad-02-matt-curl-proof-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-02-matt-curl-proof-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-08',
    lane: 'Warm Retargeting',
    title: '4-Year Client Retention Proof',
    angle: 'Warm proof highlighting Replayz IQ (4+ year client) and Fundbox CRO Basile Senesi for founders still weighing fit.',
    image: '/images/ads/ad-08-retargeting-4yr-retention-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-08-retargeting-4yr-retention-story-9x16.png?v=2',
    destination: '/audit',
  },
];

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function BriefClient({ unlockedViaAdmin }: BriefClientProps) {
  const [locking, setLocking] = useState(false);
  const [previewAd, setPreviewAd] = useState<AdPreview | null>(null);
  const [previewFormat, setPreviewFormat] = useState<'feed' | 'story'>('feed');
  const [showAllAds, setShowAllAds] = useState(false);

  // Interactive Partnership Split Calculator State
  const [selectedOption, setSelectedOption] = useState<'A' | 'B'>('A');
  const [completeDeals, setCompleteDeals] = useState(1); // $60K TCV ($10K/mo x 6)
  const [revopsDeals, setRevopsDeals] = useState(0); // $15K TCV ($5K/mo x 3)
  const [starterDeals, setStarterDeals] = useState(0); // $9K TCV ($3K/mo x 3)
  const [siteInboundRevenue, setSiteInboundRevenue] = useState(0); // Recruiting / Speaking / Sponsors
  const monthlyAdSpend = 3450;

  const economics = useMemo(() => {
    const paidAdvisoryRevenue =
      completeDeals * 60000 + revopsDeals * 15000 + starterDeals * 9000;
    const totalRevenue = paidAdvisoryRevenue + siteInboundRevenue;

    // Option A: $0 base + 20% paid advisory/revops + 15% site-sourced inbound
    const optARyan = Math.round(paidAdvisoryRevenue * 0.2 + siteInboundRevenue * 0.15);
    const optAScottNet = totalRevenue - optARyan - monthlyAdSpend;

    // Option B: $2,000/mo base + 12.5% paid advisory/revops + 10% site-sourced inbound
    const optBRyan = Math.round(2000 + paidAdvisoryRevenue * 0.125 + siteInboundRevenue * 0.1);
    const optBScottNet = totalRevenue - optBRyan - monthlyAdSpend;

    const activeRyan = selectedOption === 'A' ? optARyan : optBRyan;
    const activeScottNet = selectedOption === 'A' ? optAScottNet : optBScottNet;

    const ryanPct = totalRevenue > 0 ? Math.min(100, (activeRyan / totalRevenue) * 100) : 0;
    const adPct = totalRevenue > 0 ? Math.min(100 - ryanPct, (monthlyAdSpend / totalRevenue) * 100) : 0;
    const scottPct = Math.max(0, 100 - ryanPct - adPct);

    return {
      paidAdvisoryRevenue,
      totalRevenue,
      optARyan,
      optAScottNet,
      optBRyan,
      optBScottNet,
      activeRyan,
      activeScottNet,
      ryanPct,
      adPct,
      scottPct,
    };
  }, [completeDeals, revopsDeals, starterDeals, siteInboundRevenue, selectedOption]);

  const applyPreset = (preset: 'conservative' | 'steady' | 'flywheel') => {
    if (preset === 'conservative') {
      setCompleteDeals(1);
      setRevopsDeals(0);
      setStarterDeals(0);
      setSiteInboundRevenue(0);
    } else if (preset === 'steady') {
      setCompleteDeals(1);
      setRevopsDeals(1);
      setStarterDeals(1);
      setSiteInboundRevenue(15000);
    } else {
      setCompleteDeals(2);
      setRevopsDeals(1);
      setStarterDeals(0);
      setSiteInboundRevenue(25000);
    }
  };

  const handleLock = async () => {
    setLocking(true);
    try {
      await fetch('/api/brief-unlock', { method: 'DELETE' });
      window.location.reload();
    } catch {
      setLocking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      {/* Standalone Minimal Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#faf9f5]/95 backdrop-blur-md border-b border-[#141413]/[0.09] print:hidden">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/scott-avatar.jpg"
              alt="Scott Leese"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#141413]/12 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-serif font-medium tracking-tight text-[#141413] truncate">
                Scott Leese · Partner Brief
              </div>
              <div className="text-[11px] text-[#6b665e] hidden sm:block">
                scottleese.com · Private Overview
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs text-[#6b665e]">
            <a href="#site" className="hover:text-[#141413] transition-colors">
              01 Site
            </a>
            <a href="#funnel" className="hover:text-[#141413] transition-colors">
              02 Funnel
            </a>
            <a href="#ads" className="hover:text-[#141413] transition-colors">
              03 Paid Ads
            </a>
            <a href="#partnership" className="hover:text-[#141413] transition-colors font-medium text-[#141413]">
              04 Partnership
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="text-xs font-medium px-3 py-1.5 rounded-md border border-[#141413]/15 bg-white hover:bg-[#f0eee6] text-[#141413] transition-colors cursor-pointer"
            >
              Print / PDF
            </button>
            {unlockedViaAdmin ? (
              <span className="text-[11px] font-medium px-2.5 py-1.5 rounded-md bg-[#f0eee6] text-[#6b665e]">
                Admin Session
              </span>
            ) : (
              <button
                type="button"
                onClick={handleLock}
                disabled={locking}
                className="text-xs text-[#6b665e] hover:text-[#141413] px-2.5 py-1.5 rounded-md hover:bg-[#f0eee6] transition-colors cursor-pointer"
              >
                {locking ? 'Locking...' : 'Lock'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-20 sm:space-y-24">
        {/* HERO */}
        <section className="space-y-8">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#6b665e]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-700" />
              <span>Prepared for Scott Leese · By Ryan Walker</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-[3.4rem] font-serif tracking-tight text-[#141413] leading-[1.08]">
              What we built, how the funnel converts, and how we grow it together.
            </h1>
            <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed font-normal max-w-2xl">
              A direct breakdown of the unified <strong className="font-medium text-[#141413]">scottleese.com</strong> platform, the paid acquisition engine ready to turn on, and two simple ways to structure my cut.
            </p>
          </div>

          {/* 4-Metric High-Signal Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                stat: '14+',
                label: 'Live Core Pages',
                sub: 'Plus 153 essays, 100 podcasts & 6 case studies',
              },
              {
                stat: '100%',
                label: 'Owned Funnel Stack',
                sub: 'Qualification, calendar, CRM, email & CAPI',
              },
              {
                stat: '13',
                label: 'Launch Ad Assets',
                sub: '8 static creatives + 5 captioned client video clips',
              },
              {
                stat: '1 Deal',
                label: 'Covers ~16 Mos Ads',
                sub: '1 Complete ($60K) vs. ~$3.45K/mo initial spend',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-5 flex flex-col justify-between"
              >
                <div className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] tabular-nums">
                  {item.stat}
                </div>
                <div className="mt-3">
                  <div className="text-xs font-semibold text-[#141413]">{item.label}</div>
                  <div className="text-xs text-[#6b665e] mt-0.5 leading-snug">{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 01: WHAT WE BUILT */}
        <section id="site" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                01 · The Platform
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
                What we built on scottleese.com
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              One fast, unified brand and revenue engine replacing scattered sites, broken forms, and third-party link pages.
            </p>
          </div>

          {/* Before vs After Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#f0eee6] rounded-xl border border-[#141413]/[0.08] p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
                Before
              </div>
              <ul className="space-y-2 text-sm text-[#3d3a34]">
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>Split across 5+ properties with broken contact and event checkout forms.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>Basic Linktree sending 227K IG followers off-domain with zero lead capture.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>Zero Meta Pixel, zero server-side attribution, zero automated follow-up.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>No single view of incoming advisory, recruiting, speaking, or sponsor inquiries.</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.12] p-6 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800">
                Built &amp; Live Now
              </div>
              <ul className="space-y-2 text-sm text-[#141413]">
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>Unified Next.js platform on Railway with persistent database &amp; 30+ legacy 301 redirects.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>Branded /links + /talent Recruiting portal keeping 100% of traffic on scottleese.com.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>Full paid funnel (/audit), Cal.com booking, Resend email automation &amp; Meta CAPI wired.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>Private 5-tab /admin desk tracking every lead, visitor path, and closed deal in one place.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* 6 Live Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SITE_MODULES.map((mod) => (
              <div
                key={mod.num}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#6b665e]">{mod.num}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-950/[0.06] text-emerald-800">
                      Live
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-serif text-[#141413] tracking-tight">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-[#6b665e] mt-1 leading-relaxed">
                      {mod.summary}
                    </p>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#3d3a34] pt-1">
                    {mod.highlights.map((h) => (
                      <li key={h} className="flex gap-2 leading-snug">
                        <span className="text-[#6b665e] shrink-0">·</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#141413]/[0.07]">
                  {mod.routes.map((r) => (
                    <a
                      key={r.href}
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono px-2 py-1 rounded bg-[#faf9f5] hover:bg-[#f0eee6] border border-[#141413]/10 text-[#141413] transition-colors"
                    >
                      {r.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 02: VISUAL FUNNEL ARCHITECTURE */}
        <section id="funnel" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                02 · The Funnel
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                How a click becomes a signed retainer
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              Built to protect Scott’s calendar, eliminate manual follow-up, and train Meta’s algorithm on real revenue instead of cheap leads.
            </p>
          </div>

          {/* 5-Stage Connected Flow Diagram */}
          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {FUNNEL_STEPS.map((item, idx) => (
                <div key={item.step} className="relative flex flex-col">
                  <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-semibold text-[#6b665e]">
                          STEP {item.step}
                        </span>
                        {idx < FUNNEL_STEPS.length - 1 && (
                          <span className="hidden md:inline text-[#6b665e] text-xs">→</span>
                        )}
                      </div>
                      <h3 className="text-lg font-serif text-[#141413] leading-snug">
                        {item.title}
                      </h3>
                      <div className="text-[11px] font-medium text-[#6b665e] pb-1 border-b border-[#141413]/[0.07]">
                        {item.sub}
                      </div>
                    </div>
                    <p className="text-xs text-[#3d3a34] leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Smart Lead Qualification Split Visual */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#141413]/[0.08] pb-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
                  Automatic Gate Logic on /audit
                </div>
                <h3 className="text-xl font-serif text-[#141413] mt-0.5">
                  Every lead routes cleanly without clogging Scott’s calendar
                </h3>
              </div>
              <span className="text-xs text-[#6b665e] font-mono">POST /api/audit</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#141413] text-[#faf9f5] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-300">
                    Qualified Track · $500K+ ARR Executives
                  </span>
                  <span className="text-[11px] font-mono text-[#faf9f5]/60">Calendar Unlocked</span>
                </div>
                <ul className="space-y-2 text-xs text-[#faf9f5]/85 leading-relaxed">
                  <li>· Founders, CEOs, CROs &amp; VPs of Sales at $500K–$25M+ ARR</li>
                  <li>· Unlocks inline Cal.com 20-min booking immediately on-page</li>
                  <li>· Fires deduplicated Meta <code className="text-[#faf9f5]">Lead</code> + <code className="text-[#faf9f5]">QualifiedLead</code> ($3K–$10K weighted)</li>
                  <li>· Instant alert ping + 5-email abandoned-booking recovery (auto-cancels on booking)</li>
                  <li>· Once booked: instant prep email + T-3h day-of reminder for 75–80%+ show rate</li>
                </ul>
              </div>

              <div className="rounded-lg bg-[#f0eee6] text-[#141413] p-5 space-y-3 border border-[#141413]/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6b665e]">
                    Filtered Track · &lt;$500K ARR &amp; Job Seekers
                  </span>
                  <span className="text-[11px] font-mono text-[#6b665e]">Calendar Protected</span>
                </div>
                <ul className="space-y-2 text-xs text-[#3d3a34] leading-relaxed">
                  <li>· Early-stage founders (&lt;$500K) and individual reps looking for roles</li>
                  <li>· Calendar stays hidden; routed cleanly to books, newsletter, or /talent Recruiting</li>
                  <li>· Fires <code className="text-[#141413]">EarlyStageLead</code> ($0) ONLY so Meta never chases low-fit traffic</li>
                  <li>· Automatically enrolled in long-term email nurture until they grow past $500K</li>
                  <li>· Still logged cleanly under the Filtered tab inside /admin for visibility</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 03: PAID ADS PLAN */}
        <section id="ads" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                03 · Paid Acquisition Plan
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                Built, verified, and ready to launch
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              Isolated Meta ad infrastructure is already configured. Campaigns are staged PAUSED so nothing spends until Scott approves.
            </p>
          </div>

          {/* Infrastructure Status Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Meta Business Portfolio', detail: 'Isolated Scott Leese Consulting portfolio + Page', status: 'Live' },
              { label: 'Domain + Direct CAPI', detail: 'scottleese.com verified · Pixel + Server CAPI wired', status: 'Live' },
              { label: 'Custom Audiences', detail: '4 live retargeting pools (30d–365d)', status: 'Live' },
              { label: 'Draft Campaigns', detail: 'Cold ($100/d) + Warm ($15–$25/d) staged', status: 'Paused · Ready' },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#141413]">{item.label}</span>
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded shrink-0 ${
                      item.status === 'Live'
                        ? 'bg-emerald-950/[0.06] text-emerald-800'
                        : 'bg-amber-950/[0.08] text-amber-900'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-[#6b665e] leading-snug">{item.detail}</p>
              </div>
            ))}
          </div>

          {/* 3-Lane Campaign Blueprint */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#6b665e]">LANE 01 · LAUNCH</span>
                <span className="text-sm font-serif font-semibold text-[#141413] tabular-nums">
                  $100 / day
                </span>
              </div>
              <h3 className="text-xl font-serif text-[#141413]">Meta Cold Acquisition</h3>
              <p className="text-xs text-[#3d3a34] leading-relaxed">
                Broad US/CA/UK/AU reach letting blunt, ICP-specific creative filter for $1M–$25M founders, CEOs, and VPs of Sales. Optimized strictly on $500K+ <code className="font-mono text-[#141413]">Lead</code> events.
              </p>
              <div className="pt-2 border-t border-[#141413]/[0.07] text-[11px] text-[#6b665e]">
                Destination: <span className="font-mono text-[#141413]">/audit</span> (1:1 angle matching)
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#6b665e]">LANE 02 · LAUNCH</span>
                <span className="text-sm font-serif font-semibold text-[#141413] tabular-nums">
                  $15–$25 / day
                </span>
              </div>
              <h3 className="text-xl font-serif text-[#141413]">Meta Warm Retargeting</h3>
              <p className="text-xs text-[#3d3a34] leading-relaxed">
                Stays in front of site visitors, /audit non-bookers, and Scott’s 227K IG engagers (once linked) with G2 4.8/5 reviews and 5 captioned client clips cut from existing YouTube videos.
              </p>
              <div className="pt-2 border-t border-[#141413]/[0.07] text-[11px] text-[#6b665e]">
                Zero new filming needed · DataFlik, Highway, Constrafor, Qued, RSI
              </div>
            </div>

            <div className="bg-[#f0eee6] rounded-xl border border-[#141413]/[0.09] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#6b665e]">LANE 03 · PHASE 2</span>
                <span className="text-sm font-serif font-semibold text-[#141413] tabular-nums">
                  $30–$50 / day
                </span>
              </div>
              <h3 className="text-xl font-serif text-[#141413]">LinkedIn Thought Leader Ads</h3>
              <p className="text-xs text-[#3d3a34] leading-relaxed">
                Boost Scott’s best personal LinkedIn posts surgically to 11–200 employee SaaS CEOs &amp; CROs. Every click hits /audit, gets pixeled, and enters cheap Meta retargeting automatically.
              </p>
              <div className="pt-2 border-t border-[#141413]/[0.07] text-[11px] text-[#6b665e]">
                Turns 134K LinkedIn authority into an omnichannel loop
              </div>
            </div>
          </div>

          {/* Real Creative Preview Strip */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h3 className="text-xl font-serif text-[#141413]">
                  Refreshed launch creatives ({showAllAds ? '8' : '4'} of 8 static concepts + 5 video clips)
                </h3>
                <p className="text-xs text-[#6b665e] mt-0.5">
                  Matched to scottleese.com’s Newsreader + Inter warm-paper &amp; obsidian system. Click any card to inspect Feed &amp; Story formats.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllAds((v) => !v)}
                className="text-xs font-medium text-[#141413] hover:opacity-75 underline underline-offset-4 cursor-pointer self-start sm:self-auto print:hidden"
              >
                {showAllAds ? 'Show 4 featured' : 'Show all 8 static creatives →'}
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {(showAllAds ? AD_PREVIEWS : AD_PREVIEWS.slice(0, 4)).map((ad) => (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => {
                    setPreviewFormat('feed');
                    setPreviewAd(ad);
                  }}
                  className="group text-left bg-white rounded-xl border border-[#141413]/[0.09] overflow-hidden hover:border-[#141413]/30 transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-square w-full bg-[#f0eee6] overflow-hidden relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ad.image}
                      alt={ad.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#6b665e]">
                        {ad.lane}
                      </div>
                      <div className="text-xs font-semibold text-[#141413] mt-0.5 leading-snug">
                        {ad.title}
                      </div>
                    </div>
                    <div className="text-[11px] text-[#6b665e] pt-1 group-hover:text-[#141413] transition-colors">
                      Inspect Feed &amp; Story →
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Conservative Monthly Unit Economics Strip */}
          <div className="bg-[#141413] text-[#faf9f5] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#faf9f5]/12 pb-5">
              <div>
                <div className="text-xs uppercase tracking-[0.12em] text-[#faf9f5]/60">
                  Conservative Monthly Funnel Math
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif tracking-tight mt-1 text-balance">
                  Why the math works on a modest test
                </h3>
              </div>
              <span className="text-xs text-[#faf9f5]/70 shrink-0 sm:whitespace-nowrap">
                ~$3,450/mo ($100/d Cold · $15/d Warm)
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div>
                <div className="text-xs text-[#faf9f5]/60">01 · Monthly Spend</div>
                <div className="text-2xl sm:text-3xl font-serif mt-1 tabular-nums">$3,450</div>
                <div className="text-xs text-[#faf9f5]/65 mt-1">Paid directly to Meta on Scott’s card</div>
              </div>
              <div>
                <div className="text-xs text-[#faf9f5]/60">02 · $500K+ Leads</div>
                <div className="text-2xl sm:text-3xl font-serif mt-1 tabular-nums">17–30</div>
                <div className="text-xs text-[#faf9f5]/65 mt-1">Target $110–$180 qualified CPL</div>
              </div>
              <div>
                <div className="text-xs text-[#faf9f5]/60">03 · Booked &amp; Showed</div>
                <div className="text-2xl sm:text-3xl font-serif mt-1 tabular-nums">5–10 calls</div>
                <div className="text-xs text-[#faf9f5]/65 mt-1">25–35% book rate · 75–80% show</div>
              </div>
              <div>
                <div className="text-xs text-emerald-300">04 · Closed Clients</div>
                <div className="text-2xl sm:text-3xl font-serif mt-1 tabular-nums text-emerald-300">
                  1–2 / mo
                </div>
                <div className="text-xs text-[#faf9f5]/75 mt-1">
                  1 Complete ($60K) = 17× TCV return
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-[#faf9f5]/[0.07] border border-[#faf9f5]/12 px-4 py-3 text-xs text-[#faf9f5]/85 leading-relaxed">
              <strong className="text-[#faf9f5]">Bottom line:</strong> One signed Complete client ($10K/mo × 6 months = $60K) delivers nearly 3× cash-on-cash in Month 1 alone and covers over a full year of ad spend. Every Starter ($9K) or Dedicated RevOps ($15K) retainer is pure upside.
            </div>
          </div>

          {/* What's Actually Left for Scott to Flip the Switch */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
                All We Need From Scott to Flip Ads On
              </div>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-emerald-950/[0.06] text-emerald-800 self-start sm:self-auto">
                DNS, Cal.com &amp; Email Automation Already Live
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] space-y-1.5">
                <div className="text-xs font-semibold text-[#141413]">
                  1. 2-Min Screen Share: Link @thescottleese IG + Billing Card
                </div>
                <p className="text-xs text-[#6b665e] leading-relaxed">
                  Connect Instagram (227K) to the Meta Business Portfolio so ads run under Scott’s real identity, and add Scott’s billing card to the Meta Ad Account so media bills direct with zero markup.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] space-y-1.5">
                <div className="text-xs font-semibold text-[#141413]">
                  2. Optional 15-Min Zoom (Not Required to Launch)
                </div>
                <p className="text-xs text-[#6b665e] leading-relaxed">
                  We can launch Day 1 using our 8 refreshed static creatives + 5 captioned YouTube client clips already cut and ready. Optionally record 3 raw 60-second operator clips whenever you have 15 minutes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 04: PROPOSED PARTNERSHIP & CUT */}
        <section id="partnership" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                04 · Proposed Partnership &amp; Cut
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                Two ways to structure my cut
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              Zero upfront build bill for everything already shipped. Pick pure performance or a lower revenue share with a small monthly base.
            </p>
          </div>

          {/* 3 Foundational Deal Principles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                title: '$0 Upfront Build Fee',
                text: 'The full scottleese.com rebuild, /audit funnel, /admin CRM, email sequences, and 13 ad concepts are already built at $0 upfront.',
              },
              {
                title: 'Zero Ad Spend Markup',
                text: 'Scott pays Meta (and LinkedIn, if added) directly on his card. Every ad dollar goes straight into media.',
              },
              {
                title: 'Paid on Cash Collected',
                text: 'Invoiced monthly strictly on cash that clears, backed by shared UTM + CRM attribution right inside /admin.',
              },
            ].map((p) => (
              <div
                key={p.title}
                className="bg-[#f0eee6] rounded-xl border border-[#141413]/[0.08] p-4 space-y-1"
              >
                <div className="text-xs font-semibold text-[#141413]">{p.title}</div>
                <p className="text-xs text-[#3d3a34] leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>

          {/* Side-by-Side Option A vs Option B Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Option A */}
            <div
              onClick={() => setSelectedOption('A')}
              className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all cursor-pointer ${
                selectedOption === 'A'
                  ? 'bg-[#141413] text-[#faf9f5] ring-2 ring-[#141413]'
                  : 'bg-white text-[#141413] border border-[#141413]/[0.12] hover:border-[#141413]/35'
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-mono uppercase tracking-[0.1em] ${
                      selectedOption === 'A' ? 'text-[#faf9f5]/70' : 'text-[#6b665e]'
                    }`}
                  >
                    Option A · Pure Performance
                  </span>
                  <span
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                      selectedOption === 'A'
                        ? 'bg-[#faf9f5] text-[#141413]'
                        : 'bg-[#f0eee6] text-[#141413]'
                    }`}
                  >
                    Recommended · $0 Base
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-serif tabular-nums">$0</span>
                    <span
                      className={`text-sm ${
                        selectedOption === 'A' ? 'text-[#faf9f5]/70' : 'text-[#6b665e]'
                      }`}
                    >
                      / month base retainer
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-2 leading-relaxed ${
                      selectedOption === 'A' ? 'text-[#faf9f5]/75' : 'text-[#6b665e]'
                    }`}
                  >
                    Zero fixed overhead while scaling. Ryan only gets paid when attributed revenue closes and collects.
                  </p>
                </div>

                <div
                  className={`space-y-3 pt-4 border-t ${
                    selectedOption === 'A' ? 'border-[#faf9f5]/15' : 'border-[#141413]/[0.09]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">Paid Ads / Funnel Advisory &amp; RevOps</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          selectedOption === 'A' ? 'text-[#faf9f5]/65' : 'text-[#6b665e]'
                        }`}
                      >
                        Starter ($3K), RevOps ($5K), Complete ($10K/mo) · Initial term (10% on renewals while active)
                      </div>
                    </div>
                    <div className="text-2xl font-serif tabular-nums shrink-0">20%</div>
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">Site-Sourced Recruiting, Speaking &amp; Sponsors</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          selectedOption === 'A' ? 'text-[#faf9f5]/65' : 'text-[#6b665e]'
                        }`}
                      >
                        Net-new deals initiated via /talent, /speaking, /media, or paid funnel
                      </div>
                    </div>
                    <div className="text-2xl font-serif tabular-nums shrink-0">15%</div>
                  </div>
                </div>
              </div>

              <div
                className={`pt-4 border-t text-xs flex items-center justify-between ${
                  selectedOption === 'A'
                    ? 'border-[#faf9f5]/15 text-[#faf9f5]/80'
                    : 'border-[#141413]/[0.09] text-[#6b665e]'
                }`}
              >
                <span>Example: 1 Complete ($60K) → $12K Ryan / $48K Scott</span>
                <span className="font-medium">
                  {selectedOption === 'A' ? 'Selected ✓' : 'Compare →'}
                </span>
              </div>
            </div>

            {/* Option B */}
            <div
              onClick={() => setSelectedOption('B')}
              className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all cursor-pointer ${
                selectedOption === 'B'
                  ? 'bg-[#141413] text-[#faf9f5] ring-2 ring-[#141413]'
                  : 'bg-white text-[#141413] border border-[#141413]/[0.12] hover:border-[#141413]/35'
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-mono uppercase tracking-[0.1em] ${
                      selectedOption === 'B' ? 'text-[#faf9f5]/70' : 'text-[#6b665e]'
                    }`}
                  >
                    Option B · Hybrid Partner
                  </span>
                  <span
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                      selectedOption === 'B'
                        ? 'bg-[#faf9f5] text-[#141413]'
                        : 'bg-[#f0eee6] text-[#141413]'
                    }`}
                  >
                    Lower Cut at Scale
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-serif tabular-nums">$2,000</span>
                    <span
                      className={`text-sm ${
                        selectedOption === 'B' ? 'text-[#faf9f5]/70' : 'text-[#6b665e]'
                      }`}
                    >
                      / month operating retainer
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-2 leading-relaxed ${
                      selectedOption === 'B' ? 'text-[#faf9f5]/75' : 'text-[#6b665e]'
                    }`}
                  >
                    Covers ongoing site updates, ad ops, creative testing, email/CRM maintenance, and lowers Ryan’s revenue share.
                  </p>
                </div>

                <div
                  className={`space-y-3 pt-4 border-t ${
                    selectedOption === 'B' ? 'border-[#faf9f5]/15' : 'border-[#141413]/[0.09]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">Paid Ads / Funnel Advisory &amp; RevOps</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          selectedOption === 'B' ? 'text-[#faf9f5]/65' : 'text-[#6b665e]'
                        }`}
                      >
                        Starter ($3K), RevOps ($5K), Complete ($10K/mo) · Initial term (7.5% on renewals while active)
                      </div>
                    </div>
                    <div className="text-2xl font-serif tabular-nums shrink-0">12.5%</div>
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">Site-Sourced Recruiting, Speaking &amp; Sponsors</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          selectedOption === 'B' ? 'text-[#faf9f5]/65' : 'text-[#6b665e]'
                        }`}
                      >
                        Net-new deals initiated via /talent, /speaking, /media, or paid funnel
                      </div>
                    </div>
                    <div className="text-2xl font-serif tabular-nums shrink-0">10%</div>
                  </div>
                </div>
              </div>

              <div
                className={`pt-4 border-t text-xs flex items-center justify-between ${
                  selectedOption === 'B'
                    ? 'border-[#faf9f5]/15 text-[#faf9f5]/80'
                    : 'border-[#141413]/[0.09] text-[#6b665e]'
                }`}
              >
                <span>Example: 1 Complete ($60K) → $9.5K Ryan / $50.5K Scott</span>
                <span className="font-medium">
                  {selectedOption === 'B' ? 'Selected ✓' : 'Compare →'}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Revenue Split Simulator */}
          <div className="bg-white rounded-2xl border border-[#141413]/[0.1] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.12em] text-[#6b665e]">
                  Interactive Deal Math
                </div>
                <h3 className="text-2xl font-serif text-[#141413] mt-0.5">
                  See how the split looks across a single month’s closes
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5 print:hidden">
                <button
                  type="button"
                  onClick={() => applyPreset('conservative')}
                  className="text-xs px-3 py-1.5 rounded-md border border-[#141413]/12 bg-[#faf9f5] hover:bg-[#f0eee6] text-[#141413] transition-colors cursor-pointer"
                >
                  1 Complete
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('steady')}
                  className="text-xs px-3 py-1.5 rounded-md border border-[#141413]/12 bg-[#faf9f5] hover:bg-[#f0eee6] text-[#141413] transition-colors cursor-pointer"
                >
                  Steady Mix
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('flywheel')}
                  className="text-xs px-3 py-1.5 rounded-md border border-[#141413]/12 bg-[#faf9f5] hover:bg-[#f0eee6] text-[#141413] transition-colors cursor-pointer"
                >
                  Full Flywheel
                </button>
              </div>
            </div>

            {/* Steppers */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  label: 'Complete ($60K TCV)',
                  sub: '$10K/mo × 6 mo',
                  value: completeDeals,
                  dec: () => setCompleteDeals((v) => Math.max(0, v - 1)),
                  inc: () => setCompleteDeals((v) => Math.min(6, v + 1)),
                  display: `${completeDeals}`,
                },
                {
                  label: 'RevOps ($15K TCV)',
                  sub: '$5K/mo × 3 mo',
                  value: revopsDeals,
                  dec: () => setRevopsDeals((v) => Math.max(0, v - 1)),
                  inc: () => setRevopsDeals((v) => Math.min(6, v + 1)),
                  display: `${revopsDeals}`,
                },
                {
                  label: 'Starter ($9K TCV)',
                  sub: '$3K/mo × 3 mo',
                  value: starterDeals,
                  dec: () => setStarterDeals((v) => Math.max(0, v - 1)),
                  inc: () => setStarterDeals((v) => Math.min(6, v + 1)),
                  display: `${starterDeals}`,
                },
                {
                  label: 'Site Inbound Deal',
                  sub: 'Speaking / Recruiting / Sponsor',
                  value: siteInboundRevenue,
                  dec: () => setSiteInboundRevenue((v) => Math.max(0, v - 5000)),
                  inc: () => setSiteInboundRevenue((v) => Math.min(100000, v + 5000)),
                  display: formatMoney(siteInboundRevenue),
                },
              ].map((ctrl) => (
                <div
                  key={ctrl.label}
                  className="rounded-xl bg-[#faf9f5] border border-[#141413]/[0.09] p-3.5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#141413]">{ctrl.label}</div>
                    <div className="text-[11px] text-[#6b665e]">{ctrl.sub}</div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={ctrl.dec}
                      aria-label={`Decrease ${ctrl.label}`}
                      className="w-7 h-7 rounded-md bg-white border border-[#141413]/15 hover:bg-[#f0eee6] text-sm font-medium flex items-center justify-center cursor-pointer print:hidden"
                    >
                      −
                    </button>
                    <span className="text-base font-serif font-semibold text-[#141413] tabular-nums">
                      {ctrl.display}
                    </span>
                    <button
                      type="button"
                      onClick={ctrl.inc}
                      aria-label={`Increase ${ctrl.label}`}
                      className="w-7 h-7 rounded-md bg-white border border-[#141413]/15 hover:bg-[#f0eee6] text-sm font-medium flex items-center justify-center cursor-pointer print:hidden"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Visual Proportional Bar */}
            <div className="space-y-2.5 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#141413]">
                  Viewing <span className="underline underline-offset-4">Option {selectedOption}</span>{' '}
                  ({selectedOption === 'A' ? 'Pure Performance' : 'Hybrid Partner'})
                </span>
                <span className="text-[#6b665e] tabular-nums">
                  Total Attributed Contract Value: <strong className="text-[#141413]">{formatMoney(economics.totalRevenue)}</strong>
                </span>
              </div>

              <div className="h-4 w-full rounded-full bg-[#f0eee6] overflow-hidden flex border border-[#141413]/[0.08]">
                <div
                  style={{ width: `${economics.scottPct}%` }}
                  className="bg-[#141413] transition-all duration-300"
                  title="Scott Net Retained"
                />
                <div
                  style={{ width: `${economics.ryanPct}%` }}
                  className="bg-[#8a8275] transition-all duration-300"
                  title="Ryan Cut"
                />
                <div
                  style={{ width: `${economics.adPct}%` }}
                  className="bg-[#d6d0c4] transition-all duration-300"
                  title="Direct Meta Ad Spend"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-4">
                  <div className="flex items-center gap-2 text-xs text-[#6b665e]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#141413]" />
                    <span>Scott Net Retained</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-serif text-[#141413] mt-1 tabular-nums">
                    {formatMoney(economics.activeScottNet)}
                  </div>
                  <div className="text-[11px] text-[#6b665e] mt-0.5 tabular-nums">
                    {economics.totalRevenue > 0
                      ? `${Math.round((economics.activeScottNet / economics.totalRevenue) * 100)}% of total after ads & cut`
                      : 'Add a closed deal above'}
                  </div>
                </div>

                <div className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-4">
                  <div className="flex items-center gap-2 text-xs text-[#6b665e]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#8a8275]" />
                    <span>Ryan’s Total Cut (Opt. {selectedOption})</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-serif text-[#141413] mt-1 tabular-nums">
                    {formatMoney(economics.activeRyan)}
                  </div>
                  <div className="text-[11px] text-[#6b665e] mt-0.5 tabular-nums">
                    Option {selectedOption === 'A' ? 'B' : 'A'} would be{' '}
                    {formatMoney(selectedOption === 'A' ? economics.optBRyan : economics.optARyan)}
                  </div>
                </div>

                <div className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-4">
                  <div className="flex items-center gap-2 text-xs text-[#6b665e]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#d6d0c4]" />
                    <span>Direct Meta Ad Spend</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-serif text-[#141413] mt-1 tabular-nums">
                    {formatMoney(monthlyAdSpend)}
                  </div>
                  <div className="text-[11px] text-[#6b665e] mt-0.5">
                    1-month test budget · Paid straight to Meta
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Attribution & Ownership Guardrails */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
              Clear Attribution &amp; Operating Guardrails (Zero Gray Area)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#3d3a34] leading-relaxed">
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">1. Paid Ads &amp; Funnel Attribution</div>
                <p>
                  Applies to any client entering via Meta/LinkedIn ads (<code className="font-mono text-[#141413]">utm_source</code>, <code className="font-mono text-[#141413]">fbclid</code>, <code className="font-mono text-[#141413]">/audit</code>) or verified Traffic Radar session closing within 180 days.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">2. Site-Sourced Inbound Protection</div>
                <p>
                  Covers net-new Recruiting, Speaking, and Brand Sponsorship deals initiated through scottleese.com. Scott’s existing personal referrals and current brand partners stay 100% Scott’s.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">3. Ongoing Scope Included</div>
                <p>
                  Ryan runs Meta/LinkedIn campaign ops, ad creative refreshes, landing page CRO, Resend email sequences, CAPI feedback, and site updates with zero extra agency retainers.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">4. Full Ownership &amp; Clean Exit</div>
                <p>
                  Scott owns scottleese.com, the Meta Ad Account, Pixel, domain, and lead list 100%. Either side can pause or exit with 30 days notice; active attributed terms finish out cleanly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05: NEXT STEPS */}
        <section className="border-t border-[#141413]/[0.12] pt-10 pb-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-1.5">
                Next Steps
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif tracking-tight text-[#141413]">
                Three steps from brief to live pipeline
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                num: '01',
                title: 'Pick Option A or B',
                detail: 'Align on the split (or tweak any detail on a quick 15-minute call) and lock in simple 1-page terms.',
              },
              {
                num: '02',
                title: 'Link IG & Add Billing Card',
                detail: '2-minute screen share to link @thescottleese Instagram and add your card to the Meta Ad Account. DNS, Cal.com, and email automation are already live.',
              },
              {
                num: '03',
                title: 'Unpause Ads & Track Weekly',
                detail: 'Flip Cold ($100/d) + Warm ($15/d) live and review qualified leads, booked calls, and ROI together in /admin.',
              },
            ].map((s) => (
              <div
                key={s.num}
                className="bg-white rounded-xl border border-[#141413]/[0.1] p-5 space-y-2"
              >
                <span className="text-xs font-mono text-[#6b665e]">{s.num}</span>
                <h3 className="text-lg font-serif text-[#141413]">{s.title}</h3>
                <p className="text-xs text-[#6b665e] leading-relaxed">{s.detail}</p>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-[#141413]/[0.09] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6b665e]">
            <span>Confidential Partner Brief · Prepared for Scott Leese by Ryan Walker</span>
            <a
              href="/admin"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141413] hover:underline underline-offset-4 font-medium print:hidden"
            >
              Open Live /admin Desk →
            </a>
          </div>
        </section>
      </main>

      {/* Lightbox Modal for Ad Creative Inspection */}
      {previewAd && (
        <div
          className="fixed inset-0 z-50 bg-[#141413]/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 print:hidden"
          onClick={() => setPreviewAd(null)}
        >
          <div
            className="bg-[#faf9f5] rounded-2xl max-w-xl w-full overflow-hidden border border-[#141413]/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#141413]/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.1em] text-[#6b665e] truncate">
                  {previewAd.lane} · Destination: {previewAd.destination}
                </div>
                <div className="text-sm font-serif font-medium text-[#141413] truncate">
                  {previewAd.title}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex rounded-md border border-[#141413]/15 bg-white p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPreviewFormat('feed')}
                    className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                      previewFormat === 'feed'
                        ? 'bg-[#141413] text-[#faf9f5] font-medium'
                        : 'text-[#6b665e] hover:text-[#141413]'
                    }`}
                  >
                    1:1 Feed
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewFormat('story')}
                    className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                      previewFormat === 'story'
                        ? 'bg-[#141413] text-[#faf9f5] font-medium'
                        : 'text-[#6b665e] hover:text-[#141413]'
                    }`}
                  >
                    9:16 Story
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewAd(null)}
                  className="text-xs px-2.5 py-1.5 rounded-md border border-[#141413]/15 bg-white hover:bg-[#f0eee6] text-[#141413] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="bg-[#f0eee6] p-4 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewFormat === 'feed' ? previewAd.image : previewAd.storyImage}
                alt={`${previewAd.title} (${previewFormat})`}
                className="max-h-[65vh] w-auto rounded-lg shadow-sm"
              />
            </div>
            <div className="px-5 py-4 text-xs text-[#3d3a34] leading-relaxed">
              {previewAd.angle}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
