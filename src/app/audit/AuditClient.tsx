'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  fireBrowserMetaEvent,
  getCookieValue,
  setBrowserMetaUserData,
} from '@/components/MetaPixel';
import { usePageEngagement } from '@/hooks/usePageEngagement';
import { getOrCreateSessionId } from '@/lib/firstPartyAnalytics';

export interface AuditClientProps {
  initialAngle: string;
  initialUtmSource: string;
  initialUtmCampaign: string;
  initialUtmContent: string;
  initialVslUrl: string;
  initialBookingUrl: string;
  initialServerDate: string;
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
    eyebrow: 'For $500K–$25M ARR B2B Founders & Sales Leaders',
    h1: "Build a sales org that doesn't depend on your calendar.",
    lead: "You've built something real. Paying customers, real revenue, and a product people stick with. The problem is that closing still runs through you, your CRM numbers turn into guesswork, and handing sales off to a hire without a written process just burns runway.",
  },
  revops: {
    eyebrow: 'Scott Leese Consulting · Dedicated RevOps & CRM Design',
    h1: 'Stop bringing spreadsheet guesswork to board meetings.',
    lead: "You have real pipeline and reps in seats, but you still can't pull a number you trust without asking three people. Shadow spreadsheets take over, leads slip through cracks, and leadership walks into the boardroom with three different forecasts.",
  },
  playbook: {
    eyebrow: 'Scott Leese Consulting · Sales Playbooks & Process',
    h1: 'Turn what only you can sell into a process your team can close.',
    lead: "Founder-led sales is the best way to get to your first few million. The problem is handing it off without micromanaging. Until what closes deals leaves your head and becomes a written process backed by clean CRM stages, hiring more reps just burns cash.",
  },
  'vp-leader': {
    eyebrow: 'For VPs of Sales & CROs ($2M–$25M ARR)',
    h1: "Ninety days to build the playbook, fix the CRM, and hit the board's number.",
    lead: "You didn't build the product you're selling, yet you have a few short months to write the plan, train the reps, clean up the CRM, and hit quota. Whether you've scaled teams before or just stepped into the seat, we've built this exact engine 200+ times.",
  },
  'track-record': {
    eyebrow: '6x In-House VP of Sales · 200+ Startups · 12 Unicorns · 15 Exits',
    h1: 'Operators who carried the quota. Not textbook advisors.',
    lead: 'Before advising 200+ startups, Scott built sales orgs from scratch at Main Street Hub (2 to 200 reps), OutboundEngine (+650% growth), and Qualia (25 to 200+ team, unicorn).',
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

const VERIFIED_CLIENT_LOGOS = [
  { name: 'Qualia', src: '/images/logos/qualia-5f33b3.svg' },
  { name: 'Salesforce', src: '/images/logos/salesforce-080f12.svg' },
  { name: 'HubSpot', src: '/images/logos/hubspot-157416.svg' },
  { name: 'Gong', src: '/images/logos/gong-f8975e.svg' },
  { name: 'Outreach', src: '/images/logos/outreach-4b0910.svg' },
  { name: 'Salesloft', src: '/images/logos/salesloft-30d733.svg' },
  { name: 'Notion', src: '/images/logos/notion-a3f61a.svg' },
  { name: 'Google', src: '/images/logos/google-f4d5b7.svg' },
  { name: 'FiveStars', src: '/images/logos/fivestars-894826.svg' },
  { name: 'Spiff', src: '/images/logos/spiff-d515df.svg' },
  { name: 'Jasper', src: '/images/logos/jasper-77c7bc.svg' },
  { name: 'Lavender', src: '/images/logos/lavender-4b058d.svg' },
];

const SYMPTOMS_LIST = [
  'Every big deal still sits in limbo until you jump on the Zoom to close it.',
  'You take a week off and come back to stalled deals because nobody runs the call like you do.',
  "You know roughly what's in your pipeline. You couldn't pull a number you trust today without asking three people.",
  'Every rep sells the product a slightly different way, so close rates swing month to month.',
  "You're staring at a $350K VP of Sales offer and hoping they figure it out without you micromanaging.",
  'You have ten things to fix, and no clarity on which one actually moves revenue first.',
];

const FOUNDER_HEAD_NODES = [
  { num: '01', label: 'Discovery Instinct', sub: 'Unwritten questions only you know to ask' },
  { num: '02', label: 'Pricing Exceptions', sub: 'Custom terms approved deal by deal' },
  { num: '03', label: 'Objection Handling', sub: 'Tribal pushback answers reps guess at' },
  { num: '04', label: 'Late-Stage Rescue', sub: 'Big deals stall until you join the Zoom' },
  { num: '05', label: 'Shadow Forecasts', sub: 'True deal health lives outside the CRM' },
  { num: '06', label: 'Ad-Hoc Hiring', sub: 'Bringing on reps before defining the job' },
];

const SERVICE_PILLARS = [
  {
    num: '01',
    title: 'Advisory · Where strategy gets sharp',
    desc: 'Direct weekly strategic discussions with Scott to spot weaknesses in your GTM strategy, build consistent weekly cadence, and tap direct executive introductions from his network.',
  },
  {
    num: '02',
    title: 'Playbooks · How your team sells',
    desc: 'Get what closes deals out of your head into a written ICP, buyer personas, competitive landscape, outbound and demo scripts, objection handling, closing steps, and CS handoffs.',
  },
  {
    num: '03',
    title: 'RevOps · How your pipeline runs',
    desc: 'Hands-on CRM process design and management led by JM Wilke: lead routing, enrichment, opportunity stages, account distribution, stack cleanup, and investor-ready reporting and forecasts.',
  },
  {
    num: '04',
    title: 'Coaching · How reps and leaders execute',
    desc: 'Meeting recording reviews, roleplaying, 1-on-1s, sequence creation, and leadership coaching helping founders manage leaders and leaders manage reps.',
  },
  {
    num: '05',
    title: 'Recruiting · How you hire the right team',
    desc: 'Ideal candidate profiles, job descriptions, hiring scorecards, candidate sourcing, interview calibration, and onboarding across AEs, SDRs, CS/AM, managers, and revenue leaders.',
  },
];

const NINETY_DAY_DELIVERABLES = [
  'Written Ideal Customer Profile, buyer personas, and competitive positioning your whole team shares.',
  'Documented outbound, demo, objection-handling, and closing scripts built from your real winning calls.',
  'CRM stages, lead routing, enrichment, and account distribution rebuilt by JM Wilke inside your stack.',
  'Sales metrics, pipeline efficiency, and investor-ready forecasts replacing shadow spreadsheets.',
  'Weekly meeting recording reviews, roleplaying, 1-on-1s, and leadership coaching directly with Scott.',
  'Ideal candidate profiles, role scorecards, sourcing, and interview calibration before your next AE or VP hire.',
  '100% company-owned playbooks, scripts, and CRM systems that stay with your business permanently.',
];

interface ClientVideoItem {
  name: string;
  role: string;
  company: string;
  metricTag: string;
  plan: string;
  pullQuote: string;
  quote: string;
  videoId: string;
  thumbUrl: string;
  avatarUrl: string;
}

const CLIENT_VIDEOS: ClientVideoItem[] = [
  {
    name: 'Mark Fleming',
    role: 'COO & CRO',
    company: 'DataFlik',
    metricTag: '$2M → $6.9M ARR in 6 mo',
    plan: 'Complete Plan',
    pullQuote: 'From spreadsheets to a $6.9M ARR trajectory in 6 months.',
    quote:
      'We came in around $2M ARR running pipeline out of spreadsheets. Within six months of building the process and CRM with Scott and his team, we were on a $6.9M ARR trajectory.',
    videoId: 'jZFGiWE1738',
    thumbUrl: '/images/site/markfleming-61c13a.png',
    avatarUrl: '/images/site/fleming-4ef712.jpg',
  },
  {
    name: 'Michael Caney',
    role: 'Leadership',
    company: 'Highway',
    metricTag: '900+ Enterprise Accounts',
    plan: 'Complete Plan',
    pullQuote: 'From a handful of customers to 900+ enterprise accounts.',
    quote:
      'We went from a handful of customers to over 900 enterprise accounts. Fixing our sales process and CRM hygiene gave us the foundation to scale and raise cleanly.',
    videoId: 'TD7YgfmHN0w',
    thumbUrl: '/images/proof/michael-caney-thumb.jpg',
    avatarUrl: '/images/proof/michael-caney-avatar.jpg',
  },
  {
    name: 'Tony Guarascio',
    role: 'CRO',
    company: 'Constrafor',
    metricTag: 'Path to Profitability',
    plan: 'Complete Plan',
    pullQuote: 'Directly contributed to our path to profitability.',
    quote:
      'Scott and his team directly contributed to our path to profitability, helping us run everything from faster transactional deals to slower enterprise sales cycles.',
    videoId: '6cWlGSWhpxI',
    thumbUrl: '/images/site/hqdefault-166f01.jpg',
    avatarUrl: '/images/site/guarascio-63b8d2.jpg',
  },
  {
    name: 'Tom Curee',
    role: 'CEO',
    company: 'Qued',
    metricTag: 'Founder-Led → Repeatable',
    plan: 'Complete Plan',
    pullQuote: "One of the best ROI decisions we've made.",
    quote:
      "One of the best ROI decisions we've made. We went from figuring it out as we went to having a repeatable sales system and a CRM we actually trust.",
    videoId: 'thkSyCtxbWI',
    thumbUrl: '/images/proof/tom-curee-thumb.jpg',
    avatarUrl: '/images/proof/tom-curee-avatar.jpg',
  },
  {
    name: 'Michael Worden',
    role: 'CEO',
    company: 'Right-Sized Inventory',
    metricTag: '6-Mo Full GTM Rebuild',
    plan: 'Complete Plan',
    pullQuote: "Scott doesn't pull punches.",
    quote:
      "Scott doesn't pull punches. Inside six months we rebuilt our entire front-end GTM engine and CRM execution into something we could actually scale.",
    videoId: 'Y7dMCxwg4no',
    thumbUrl: '/images/site/hqdefault-1--44ef56.jpg',
    avatarUrl: '/images/site/1744260521433-24c0e0.jpg',
  },
];

const B2B_VERTICALS = [
  'B2B SaaS',
  'SalesTech & GTM AI',
  'FinTech & InsurTech',
  'PropTech & Real Estate',
  'Logistics & Supply Chain',
  'Construction Tech',
  'Vertical SaaS',
  'SMB & Local Platforms',
  'HRTech & Workforce',
  'Data, CX & MarTech',
  'High-Velocity SMB',
  'Mid-Market & Enterprise',
  'Seed to Series B',
];

const VERIFIED_REVIEWS = [
  {
    quote:
      'After six months with Scott Leese Consulting, we have a systemised sales framework and process. As a founder I now feel confident we are set up to scale from $1M to $10M and beyond.',
    name: 'Christie Wood',
    role: 'CEO, handdii',
    source: '6-Month Client',
  },
  {
    quote:
      'Scott has been an advisor for over 4 years now. He is always there when we need him, and his advice is grounded in years of real-life experience scaling early-stage sales teams.',
    name: 'Dave Kennett',
    role: 'Founder & CEO, Replayz IQ',
    source: '4+ Year Client',
  },
  {
    quote:
      "Scott Leese's impact on Fundbox's growth trajectory cannot be overstated. As an early go-to-market consultant, Scott played a pivotal role in shaping our sales strategy during a critical phase of our development.",
    name: 'Basile Senesi',
    role: 'CRO, Arc (ex-Fundbox)',
    source: 'Advisory Client',
  },
  {
    quote:
      "Highly recommend him if you're looking for someone to come in, call out what's broken quickly, then outline the playbook to grow your business.",
    name: 'Justin Jay Johnson',
    role: 'Co-Founder & CRO, Synopsis',
    source: 'Consulting Client',
  },
  {
    quote:
      'Scott Leese was pivotal in transforming our approach to sales and marketing. His ability to pinpoint and attract the right customers accelerated our growth and solidified our market position.',
    name: 'Mike Smalls',
    role: 'Founder, Hoopla (acq. Raydiant)',
    source: 'Advisory Client',
  },
  {
    quote:
      'Scott helped me define our GTM strategy, messaging, and operational rigor. There are few people in the early-stage startup game that I can confidently say make such a positive impact consistently.',
    name: 'Mike Furlong',
    role: 'Founder, Fractal',
    source: 'Advisory Client',
  },
  {
    quote:
      'Scott is one of the best salespeople I ever had the privilege to work with. He has helped and continues helping with coaching and developing our Sales Department.',
    name: 'Svetlozar Zurkov',
    role: 'Founder & CEO, Svetness',
    source: 'Consulting Client',
  },
  {
    quote:
      'It will take you no more than a 5 minute conversation to understand all the hype behind this guy. The easiest thing to say about Scott is that he flat-out gets results.',
    name: 'Logan Creque',
    role: 'Chief Revenue Officer',
    source: 'Former Direct Report',
  },
  {
    quote:
      "Under his guidance I was able to achieve my most significant career accomplishment to date in opening and growing Main Street Hub's Manhattan office to the most productive in the company.",
    name: 'Paul Kline',
    role: 'VP of Sales, Coverdash (ex-Main Street Hub)',
    source: 'Former Direct Report',
  },
  {
    quote:
      'Scott came into our new sales organization and immediately provided impact on day one. He provided hands-on training on the Addicted to the Process methodology which we implemented into our playbook and scripts.',
    name: 'Trung Nguyen',
    role: 'Enterprise GTM Executive',
    source: 'Former Direct Report',
  },
  {
    quote:
      'When I thought good was great, Scott helped me to shift my perspective and set the bar at new heights. I highly recommend Scott to any organization that needs explosive growth.',
    name: 'Brandon Cohen',
    role: 'VP of Americas, Supermetrics',
    source: 'Former Colleague',
  },
  {
    quote:
      "Scott is a charismatic sales leader who refuses to fail. Having been in the trenches with him for years, building and scaling a SaaS business, I've seen his expertise first-hand.",
    name: 'Jon Robertson',
    role: 'Ashby · 1st Sales Hire at Qualia',
    source: 'Former Direct Report',
  },
  {
    quote:
      'Scott has the rare ability to cut straight to the heart of an issue, combined with the fortitude to hold his ground until the issue is resolved.',
    name: 'Jon Spangler',
    role: 'Startups @ AWS',
    source: 'Former Colleague',
  },
  {
    quote:
      'His innate ability to identify superior sales tactics has resulted in a multitude of innovative implementations that have given our company a competitive edge.',
    name: 'Stephanie Max',
    role: 'Sr. Director of Product Management, Meta',
    source: 'Former Colleague',
  },
  {
    quote:
      'It is obvious that Scott can scale a company and that he will lead a team to crush any quota thrown at them.',
    name: 'Maddisen Philbrick',
    role: 'Director, Global Customer Success, Braze',
    source: 'Former Colleague',
  },
  {
    quote:
      'I was lucky enough to work beside Scott during his last months at Main Street Hub. Any company that can bring him in will be extremely lucky.',
    name: 'Tien Nguyen',
    role: 'VP of Global Alliances & Channel, Workiva',
    source: 'Former Direct Report',
  },
  {
    quote:
      'The thing I liked best was he just got down to it. He was always available to answer questions and that helped me move the needle faster.',
    name: 'Verified B2B Founder',
    role: 'Client Review',
    source: 'Verified G2 Review',
  },
  {
    quote:
      'Scott has a deep rolodex and was able to tap people he knows to help us hire better and faster. Paired with feedback and conducting interviews, it was a great way to find very strong talent.',
    name: 'Verified G2 Client',
    role: 'Hiring & Advisory',
    source: 'Verified G2 Review',
  },
];

const EXECUTIVE_FAQ = [
  {
    q: 'Do we actually work directly with Scott, or get handed off after onboarding?',
    a: "You work directly with Scott on weekly GTM calls, live call reviews, playbooks, and hiring calibration. When dedicated CRM and RevOps execution is part of your scope, our in-house RevOps operators build directly inside your stack alongside him. Nobody hands you slides and disappears.",
  },
  {
    q: 'How is this different from reading your books or hiring a solo advisor?',
    a: "The books give you the frameworks. This is the frameworks built directly inside your company. Most solo advisors only talk theory on Zoom, so great talk tracks die inside a messy CRM. My team handles sales leadership and hands-on CRM execution together.",
  },
  {
    q: 'What do we actually walk away with after 90 days?',
    a: "You own 100% of what we build. That includes your written discovery, demo, and closing playbooks, clean CRM stages and lead routing, board-ready pipeline forecasting, and 30/60/90 hiring scorecards. You're building permanent company IP, not renting a black box.",
  },
  {
    q: 'Are we locked into a 12-month contract?',
    a: "No. Starter Advisory ($3,000/mo) and Dedicated RevOps ($5,000/mo) run on a 3-month initial term. Complete GTM & RevOps ($10,000/mo) runs on a 6-month term. After that, teams only stay if the ROI is obvious.",
  },
  {
    q: 'Does this work for mid-market and enterprise sales, or only high-velocity SMB?',
    a: "Both. Clients like Highway (900+ enterprise accounts) and Constrafor (transactional velocity through slow-moving enterprise deals to profitability) use this exact system for complex multi-stakeholder deals as well as faster SaaS motions.",
  },
  {
    q: 'We already have a VP of Sales or Head of Sales. Will this step on their toes?',
    a: "Not at all. Stepping into an early-stage VP or CRO seat without RevOps or a documented playbook is a brutal solo job. We arm your sales leader with the CRM foundation, call coaching bandwidth, and an operator sounding board so they hit the board's number faster.",
  },
  {
    q: 'How does recruiting and interview calibration work if we need to hire?',
    a: "We write the 30/60/90 scorecard, design the comp plan, tap Scott's direct operator network for Founding AEs, RevOps, and sales leaders, and sit in on finalist interviews. You'll hire proven builders matched to your exact ACV and stage.",
  },
  {
    q: 'Who is this not a fit for?',
    a: "Pre-PMF startups under $500K ARR, companies looking for an outsourced cold-calling agency, or teams wanting a theoretical report without changing how they run calls and manage their CRM.",
  },
];

function parseServerUtcDate(isoDate: string): Date {
  const safe = /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : '2026-01-01';
  return new Date(`${safe}T12:00:00Z`);
}

function getPreviewWeekdays(isoDate: string) {
  const days: { dow: string; day: number; month: string }[] = [];
  const d = parseServerUtcDate(isoDate);
  d.setUTCDate(d.getUTCDate() + 1);
  while (days.length < 5) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) {
      days.push({
        dow: d.toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        day: d.getUTCDate(),
        month: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      });
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return days;
}

export default function AuditClient({
  initialAngle,
  initialUtmSource,
  initialUtmCampaign,
  initialUtmContent,
  initialVslUrl,
  initialBookingUrl,
  initialServerDate,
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
  const [modalVideo, setModalVideo] = useState<ClientVideoItem | null>(null);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [earlyEmail, setEarlyEmail] = useState('');
  const [earlySent, setEarlySent] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');

  // Fast 2-Step Qualification State (auto-advances Step 1 -> Step 2 on selection)
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState('');
  const [arr, setArr] = useState('');
  const [primaryBottleneck, setPrimaryBottleneck] = useState(BOTTLENECK_OPTIONS[0]);
  const [company, setCompany] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [showOptionalPrep, setShowOptionalPrep] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formStarted, setFormStarted] = useState(false);
  const [submittedState, setSubmittedState] = useState<
    null | 'qualified' | 'early_stage' | 'candidate'
  >(null);
  const [error, setError] = useState('');

  // Subtle newsletter toggle for visitors not ready today
  const [showSoftNewsletter, setShowSoftNewsletter] = useState(false);
  const [softEmail, setSoftEmail] = useState('');
  const [softStatus, setSoftStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');

  const previewWeekdays = useMemo(() => getPreviewWeekdays(initialServerDate), [initialServerDate]);
  const isDirectVideoFile = /\.(mp4|webm|mov)(\?.*)?$/i.test(vslEmbedUrl);

  // Close video lightbox on Escape
  useEffect(() => {
    if (!modalVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalVideo]);

  // Auto-redirect to /audit/confirmed on Cal.com / Calendly embed booking completion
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
        form_id: 'audit_executive_briefing_v5',
        page_type: 'paid_landing',
      });
    }
  };

  const advanceStep1 = (nextRole: string, nextArr: string) => {
    if (!nextRole || !nextArr) return;
    setError('');
    trackFunnelStep('step1_started', { role: nextRole, arr: nextArr });
    if (nextRole.toLowerCase().includes('looking for')) {
      trackInteraction('audit_candidate_branch', { targetId: 'step1' });
      setSubmittedState('candidate');
      return;
    }
    if (nextArr.includes('Under $500K')) {
      trackInteraction('audit_early_stage_branch', { targetId: 'step1' });
      setSubmittedState('early_stage');
      return;
    }
    trackFormStartOnce();
    trackFunnelStep('step2_reached', { role: nextRole, arr: nextArr });
    setStep(2);
  };

  const handleStep1Continue = () => {
    if (!role || !arr) {
      setError('Select both your role and current ARR to continue.');
      return;
    }
    advanceStep1(role, arr);
  };

  const handleEarlyStageCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!earlyEmail.trim()) return;
    setEarlySent('submitting');
    try {
      const fbp = getCookieValue('_fbp');
      const fbc = getCookieValue('_fbc');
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
          company,
          companyWebsite,
          linkedinUrl,
          role,
          arr,
          primaryBottleneck,
          notes,
          sourceFunnel: '/audit',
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
        const nameParts = name.trim().split(/\s+/);
        setBrowserMetaUserData({
          em: email,
          fn: nameParts[0] || '',
          ln: nameParts.slice(1).join(' '),
          external_id: data.audit.id,
        });
        fireBrowserMetaEvent(
          'Lead',
          { content_category: arr, value: 250, currency: 'USD' },
          eventId
        );
        fireBrowserMetaEvent(
          'QualifiedLead',
          { content_category: arr, value: data.audit.capiValue || 500, currency: 'USD' },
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

  const openVideoModal = (vid: ClientVideoItem) => {
    trackInteraction('proof_video_play', { targetId: vid.videoId });
    setModalVideo(vid);
  };

  const orderedCarousel = [
    ...CLIENT_VIDEOS.slice(carouselIdx),
    ...CLIENT_VIDEOS.slice(0, carouselIdx),
  ];
  const visibleReviews = showAllReviews ? VERIFIED_REVIEWS : VERIFIED_REVIEWS.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] overflow-x-clip">
      {/* TOP OPERATOR STRIP (Hidden on mobile to keep H1 + CTA comfortably above the fold) */}
      <div className="hidden sm:block pt-[68px] bg-[#f0eee6] border-b border-[#141413]/[0.08]">
        <div className="mx-auto px-4 sm:px-6 py-2.5 max-w-5xl flex items-center justify-center gap-2 text-xs text-[#3d3a34] text-center">
          <span className="w-2 h-2 rounded-full bg-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-medium text-[#141413]">Hands-On B2B GTM &amp; RevOps</strong>
            {' '}&middot; For $500K–$25M ARR Teams &middot; 2–3 new clients per month
          </span>
        </div>
      </div>

      {/* BLOCK 1: Light Editorial Hero + Single-Focus CTA + Operating Ledger */}
      <header
        data-track-section="hero"
        className="pt-[88px] sm:pt-14 pb-12 sm:pb-16 border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-4xl">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#6b665e] bg-[#f0eee6] border border-[#141413]/[0.08] rounded-full px-3.5 py-1 mb-5">
              {heroCopy.eyebrow}
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-[3.5rem] font-serif tracking-tight text-[#141413] leading-[1.06] mb-5">
              {heroCopy.h1}
            </h1>

            {/* Optional Above-the-Fold VSL Slot (renders automatically once real video URL is set in /admin Tab 08) */}
            {vslEmbedUrl && (
              <div className="mb-7 text-left">
                <div className="aspect-video w-full bg-[#141413] rounded-xl border border-[#141413]/15 overflow-hidden shadow-[0_12px_32px_rgba(20,20,19,0.08)]">
                  {isDirectVideoFile ? (
                    <video
                      src={vslEmbedUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <iframe
                      src={vslEmbedUrl}
                      title="Scott Leese: Executive GTM & RevOps Briefing"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b665e]">
                  <span>
                    Executive briefing: why B2B revenue stalls between $1M and $25M, and how we fix
                    it.
                  </span>
                  <span>Controls &amp; scrubbing enabled</span>
                </div>
              </div>
            )}

            <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed mb-7 max-w-2xl mx-auto">
              {heroCopy.lead}
            </p>

            {/* Single Focused Primary CTA + Direct Trust Micro-Proof Underneath */}
            <div className="flex flex-col items-center gap-3 mb-10">
              <a
                href="#talk"
                onClick={() => trackInteraction('hero_cta_click', { targetId: 'hero_book' })}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm sm:text-base font-medium transition-colors shadow-[0_4px_14px_rgba(20,20,19,0.12)]"
              >
                Book a 20-Min GTM Diagnosis &darr;
              </a>
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#6b665e]">
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1 text-[#141413] font-medium hover:underline underline-offset-4"
                >
                  <span className="text-amber-600" aria-hidden="true">
                    ★★★★★
                  </span>
                  <span>4.8/5 on G2</span>
                </a>
                <span>&middot;</span>
                <span>200+ startups advised</span>
                <span>&middot;</span>
                <span>12 unicorns &middot; 15 exits</span>
                <span>&middot;</span>
                <span>2–3 new clients/mo</span>
              </div>
            </div>
          </div>

          {/* 4-Card Verified Operating Track Record */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {VERIFIED_LEDGER.map((item) => (
              <div
                key={item.company}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-4 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="text-[11px] text-[#6b665e] mb-1">{item.tag}</div>
                  <div className="font-serif text-base sm:text-lg text-[#141413] leading-tight">
                    {item.company}
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-[#141413] mt-1">
                    {item.metric}
                  </div>
                </div>
                <p className="text-[11px] text-[#6b665e] leading-snug mt-2">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* VERIFIED CLIENT & PARTNER LOGO BAND (Immediate Proof Bridge Below Hero) */}
      <section
        data-track-section="client_logos"
        aria-label="Verified companies scaled, advised, and partnered with"
        className="py-8 sm:py-10 bg-white border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6b665e] text-center mb-6">
            Teams scaled, advised, and partnered with
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-6 sm:gap-x-8 gap-y-6 items-center justify-items-center">
            {VERIFIED_CLIENT_LOGOS.map((logo) => (
              <div
                key={logo.name}
                title={logo.name}
                className="flex items-center justify-center h-8 w-full opacity-60 hover:opacity-100 transition-opacity duration-200"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo.src}
                  alt={logo.name}
                  className="h-6 sm:h-7 w-auto max-w-[112px] object-contain select-none mix-blend-multiply"
                  loading="eager"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BLOCK 2: The 6-Symptom Mirror + Visual "Founder's Head" Bottleneck Diagram */}
      <section
        data-track-section="symptoms"
        className="py-14 sm:py-20 bg-[#f5f4ed] border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
              The real bottleneck
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12]">
              You&apos;re still the best closer in your company. That&apos;s the problem.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-7">
            {/* Left: Visual "Inside Your Head" Architecture Diagram */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-[#141413]/[0.10] p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[#6b665e]">
                    Why growth stalls past $1M ARR
                  </span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#f0eee6] text-[#141413]">
                    Single point of failure
                  </span>
                </div>

                {/* Hub Node */}
                <div className="rounded-lg bg-[#f5f4ed] border border-[#141413]/15 px-4 py-3 text-center mb-4">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b665e]">
                    Everything that closes deals lives inside
                  </div>
                  <div className="font-serif text-lg sm:text-xl text-[#141413] mt-0.5">
                    The Founder&apos;s Head
                  </div>
                </div>

                {/* 6 Dependency Spokes */}
                <div className="grid grid-cols-2 gap-2.5">
                  {FOUNDER_HEAD_NODES.map((node) => (
                    <div
                      key={node.num}
                      className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.09] p-3"
                    >
                      <div className="text-[10px] font-semibold text-[#6b665e] tracking-wider">
                        {node.num}
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-[#141413] leading-snug mt-0.5">
                        {node.label}
                      </div>
                      <div className="text-[11px] text-[#6b665e] leading-snug mt-1">
                        {node.sub}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#141413]/[0.07] text-xs text-[#3d3a34]">
                Until this leaves your head and becomes a company-owned system,{' '}
                <strong className="font-medium text-[#141413]">
                  you&apos;re scaling your calendar, not the company.
                </strong>
              </div>
            </div>

            {/* Right: 6-Symptom Checklist Card */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-[#141413]/[0.10] p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-4">
                  Typical symptoms between $1M and $25M ARR
                </div>
                <ul className="space-y-4">
                  {SYMPTOMS_LIST.map((symptom) => (
                    <li
                      key={symptom}
                      className="flex items-start gap-3 text-sm sm:text-[15px] text-[#2d2b27] leading-relaxed"
                    >
                      <span
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#141413] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[#141413]/[0.08] text-sm text-[#141413] leading-relaxed">
                <strong className="font-medium">Those aren&apos;t six separate problems.</strong>{' '}
                They&apos;re what happens when a B2B team outgrows founder-led selling. Fix the one
                constraint capping growth first, and the rest gets much simpler.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 3: The Four Systems + Inline Real Client Proof Clips (Hormozi 2-Column Split) */}
      <section
        data-track-section="four_systems"
        className="py-14 sm:py-20 border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Heading + 2 Real Clickable Client Clips */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
                Our five services
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.1] mb-3">
                Five pillars. Built directly inside your company.
              </h2>
              <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed mb-6">
                Great talk tracks die inside a messy CRM. Clean reporting won&apos;t save weak
                calls. We find which part of your sales engine is capping growth right now and build
                the fix with you across Advisory, Playbooks, RevOps, Coaching, and Recruiting.
              </p>

              {/* 2 Featured Client Proof Video Triggers Directly Alongside the 5 Pillars */}
              <div className="grid grid-cols-2 gap-3">
                {CLIENT_VIDEOS.slice(0, 2).map((vid) => (
                  <button
                    key={vid.videoId}
                    type="button"
                    onClick={() => openVideoModal(vid)}
                    className="group text-left bg-white rounded-xl border border-[#141413]/[0.10] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:border-[#141413]/35 transition-colors cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] bg-[#141413] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={vid.thumbUrl}
                        alt={`${vid.name}, ${vid.company}`}
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-300"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-white/95 text-[#141413] flex items-center justify-center shadow">
                          <span className="ml-0.5 text-xs">▶</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-[11px] font-semibold text-[#141413] leading-tight">
                        {vid.metricTag}
                      </div>
                      <div className="text-[11px] text-[#6b665e] mt-0.5 truncate">
                        {vid.name} &middot; {vid.company}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: 5 Numbered Service Cards (Aligned Verbatim with scottleeseconsulting.com) */}
            <div className="lg:col-span-7 space-y-4">
              {SERVICE_PILLARS.map((sys) => (
                <div
                  key={sys.num}
                  className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="text-xs font-semibold text-[#6b665e] tracking-wider mb-1.5">
                    {sys.num}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif text-[#141413] mb-2">
                    {sys.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed">{sys.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 4: What Your Company Actually Owns After 90 Days (Hormozi Concrete Agenda + Real Visuals) */}
      <section
        data-track-section="deliverables"
        className="py-14 sm:py-20 bg-[#f5f4ed] border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
                Tangible company IP
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12] mb-6">
                What your team actually walks away owning in 90 days.
              </h2>

              <ul className="space-y-3.5">
                {NINETY_DAY_DELIVERABLES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm sm:text-[15px] text-[#2d2b27] leading-relaxed"
                  >
                    <span
                      className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#141413] text-[#faf9f5] text-[11px] shrink-0"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                <a
                  href="#talk"
                  onClick={() =>
                    trackInteraction('deliverables_cta_click', { targetId: 'deliverables_book' })
                  }
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs sm:text-sm font-medium transition-colors"
                >
                  Book a 20-Min GTM Diagnosis &darr;
                </a>
              </div>
            </div>

            {/* Right: Real Stage Photography + 30/60/90 Cadence Cards */}
            <div className="lg:col-span-5 space-y-3.5">
              <div className="rounded-xl overflow-hidden border border-[#141413]/[0.10] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/speaking/slide11-stage1.jpg"
                  alt="Scott Leese working live with B2B founders and sales leaders"
                  className="w-full h-52 object-cover"
                />
                <div className="px-4 py-2.5 text-[11px] text-[#6b665e] bg-white border-t border-[#141413]/[0.07]">
                  Working sessions with founders, CROs, and front-line sales teams.
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-lg bg-white border border-[#141413]/[0.09] p-3.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6b665e]">
                    Days 1–30
                  </div>
                  <div className="text-xs font-medium text-[#141413] mt-1 leading-snug">
                    Audit calls &amp; stop CRM leaks
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-[#141413]/[0.09] p-3.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6b665e]">
                    Days 31–60
                  </div>
                  <div className="text-xs font-medium text-[#141413] mt-1 leading-snug">
                    Written playbook &amp; scorecards
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-[#141413]/[0.09] p-3.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6b665e]">
                    Days 61–90
                  </div>
                  <div className="text-xs font-medium text-[#141413] mt-1 leading-snug">
                    Board forecast &amp; hiring loop
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 5: Peer Qualification Mirror + Silent Objection Killer */}
      <section
        data-track-section="objection_and_peer"
        className="py-14 sm:py-16 border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-4xl space-y-6">
          {/* Peer Mirror */}
          <div className="text-center max-w-2xl mx-auto pb-4">
            <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] leading-tight mb-3">
              Most B2B startups never break past $1M ARR. You already did.
            </h2>
            <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed">
              You already proved product-market fit and got customers to pay. The wall between $1M
              and $25M is completely different. You don&apos;t need motivation or theory. You need
              operators who have built six B2B sales orgs from scratch to eight figures stepping
              directly into your pipeline.
            </p>
          </div>

          {/* Dedicated Silent Objection Callout */}
          <div className="rounded-xl bg-[#f0eee6] border border-[#141413]/[0.09] p-6 sm:p-8">
            <div className="text-xs font-medium text-[#6b665e] mb-2">
              &ldquo;We don&apos;t have time for a big consulting project right now.&rdquo;
            </div>
            <h3 className="text-2xl sm:text-3xl font-serif text-[#141413] leading-tight mb-3">
              Most founders we work with almost pushed this a quarter too.
            </h3>
            <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed max-w-3xl">
              Every founder and VP of Sales we talk to is already buried in active deals, board
              prep, and rep questions. That&apos;s why we don&apos;t hand you homework and vanish.
              Scott and JM step directly into your calls, your CRM, and your hiring loop starting
              Week 1. A sales org that can&apos;t spare 20 minutes this week won&apos;t run without
              you next quarter either.
            </p>
          </div>
        </div>
      </section>

      {/* BLOCK 6: Warm Light Editorial Operator Bio + First-Person Signed Letter Card */}
      <section
        data-track-section="operator_letter"
        className="py-14 sm:py-20 bg-[#f5f4ed] border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-4xl">
          <div className="max-w-2xl mb-8">
            <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
              Who you actually work with
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12] mb-3">
              Direct with Scott Leese and JM Wilke.
            </h2>
            <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed">
              Sales leadership and hands-on Revenue Operations built together inside your company,
              never handed off to junior account managers after onboarding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-[#141413]/[0.10] p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,20,19,0.03)] flex items-start gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-[#141413]/[0.10] shrink-0 bg-[#f0eee6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/scott-portrait.jpg"
                  alt="Scott Leese"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <div className="font-serif text-lg sm:text-xl text-[#141413] leading-tight">
                  Scott Leese
                </div>
                <div className="text-xs font-medium text-[#6b665e] mt-0.5 mb-2.5">
                  Founder &middot; GTM &amp; Sales Leadership
                </div>
                <p className="text-xs sm:text-sm text-[#3d3a34] leading-relaxed">
                  Built six B2B sales orgs from zero to eight figures in-house before advising 200+
                  founders across 12 unicorns and 15 exits. Leads weekly GTM strategy, live call
                  teardowns, playbooks, and executive hiring.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.10] p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,20,19,0.03)] flex items-start gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-[#141413]/[0.10] shrink-0 bg-[#f0eee6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/site/jm-wilke-7bac41.jpg"
                  alt="JM Wilke"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <div className="font-serif text-lg sm:text-xl text-[#141413] leading-tight">
                  JM Wilke
                </div>
                <div className="text-xs font-medium text-[#6b665e] mt-0.5 mb-2.5">
                  VP of Operations &middot; Revenue Operations
                </div>
                <p className="text-xs sm:text-sm text-[#3d3a34] leading-relaxed">
                  Hands-on Revenue Operations leader who steps directly inside your CRM to rebuild
                  pipeline stages, lead routing, data hygiene, and board-grade forecasting so every
                  playbook holds up at scale.
                </p>
              </div>
            </div>
          </div>

          {/* Crisp Elevated White Paper Letter Card with Handwritten SVG Signature */}
          <div className="bg-white text-[#141413] rounded-xl border border-[#141413]/[0.10] p-7 sm:p-10 shadow-[0_6px_24px_rgba(20,20,19,0.05)]">
            <div className="space-y-4 text-sm sm:text-base text-[#2d2b27] leading-relaxed max-w-2xl">
              <p>
                I&apos;ve spent 22 years inside B2B sales orgs, and the same pattern shows up in
                almost every company between $1M and $25M.
              </p>
              <p>
                I don&apos;t show up and hand you fifty things to fix. We find the one thing
                actually holding revenue back, and we build the fix inside your team.
              </p>
              <p>
                DataFlik came in at $2M ARR running pipeline out of spreadsheets. We didn&apos;t
                tell them to go hire ten more reps. We rebuilt their sales process and CRM stages
                around real buyer milestones. Within six months, they were on a $6.9M ARR
                trajectory.
              </p>
              <p>
                FiveStars brought me in ahead of their $317M acquisition by SumUp. I worked directly
                with executives, managers, and front-line reps on the phones to tighten execution
                across the floor. Six months later, the entire sales org looked different.
              </p>
              <p className="font-medium text-[#141413]">
                Different products. Same discipline every time. Build the process before you scale
                headcount. Clean up the CRM before you trust the forecast. That&apos;s the whole
                game.
              </p>
            </div>
            <div className="mt-7 pt-5 border-t border-[#141413]/[0.09] flex flex-wrap items-end justify-between gap-4">
              <div>
                <svg
                  width="172"
                  height="42"
                  viewBox="0 0 220 54"
                  fill="none"
                  aria-label="Scott Leese signature"
                  className="text-[#141413] mb-1"
                >
                  <path
                    d="M18 36 C10 34, 8 22, 18 16 C28 10, 40 16, 32 28 C25 38, 12 42, 26 42 C38 42, 46 28, 52 24 C50 32, 56 36, 62 31 C68 26, 70 14, 72 10 C68 24, 67 36, 76 35 C83 34, 86 24, 92 24 C88 32, 95 36, 102 30 M64 20 L84 18 M116 14 C112 24, 110 36, 116 37 C124 38, 134 33, 140 27 C136 34, 144 36, 152 29 C158 24, 160 22, 156 29 C153 35, 162 37, 170 30 C176 25, 180 24, 177 31 C175 35, 184 36, 194 28 C200 24, 204 28, 210 26"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="text-xs font-medium text-[#141413]">Scott Leese</div>
                <div className="text-[11px] text-[#6b665e]">
                  Founder, Scott Leese Consulting &middot; 3x Bestselling Author
                </div>
              </div>
              <a
                href="#talk"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium transition-colors"
              >
                Book 20 Minutes &darr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 7: Transparent 3-Column Retainer Pricing + Visual Build-vs-Hire Cost Bars */}
      <section
        data-track-section="scope_and_pricing"
        className="py-14 sm:py-20 border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
              Transparent retainers &middot; No black boxes
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12] mb-3">
              Clear monthly scopes. Keep 100% of what we build.
            </h2>
            <p className="text-sm sm:text-base text-[#3d3a34]">
              Short initial terms so we prove ROI quickly. Pick the tier that matches your actual
              bottleneck on our 20-minute diagnosis call.
            </p>
          </div>

          {/* Visual Build vs. Full-Time Hire Horizontal Cost Bar Chart (Price Anchor Above Tiers) */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.10] p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)] mb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#6b665e]">
                Build vs. full-time executive hire math
              </div>
              <div className="text-xs text-[#6b665e]">
                Starts Week 1 &middot; Zero equity dilution &middot; Keep 100% of the build
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                <div className="sm:col-span-3 text-xs sm:text-sm font-medium text-[#141413]">
                  Full-Time VP of Sales
                </div>
                <div className="sm:col-span-6 h-7 rounded-md bg-[#f5f4ed] overflow-hidden">
                  <div className="h-full w-full bg-[#b91c1c]/80 rounded-md" />
                </div>
                <div className="sm:col-span-3 sm:text-right text-xs sm:text-sm font-semibold text-[#991b1b]">
                  $350,000+ OTE / yr
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                <div className="sm:col-span-3 text-xs sm:text-sm font-medium text-[#141413]">
                  Full-Time RevOps Lead
                </div>
                <div className="sm:col-span-6 h-7 rounded-md bg-[#f5f4ed] overflow-hidden">
                  <div className="h-full w-[48%] bg-[#78716c] rounded-md" />
                </div>
                <div className="sm:col-span-3 sm:text-right text-xs sm:text-sm font-semibold text-[#57534e]">
                  $160,000+ loaded
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                <div className="sm:col-span-3 text-xs sm:text-sm font-semibold text-[#141413]">
                  Scott Leese Consulting
                </div>
                <div className="sm:col-span-6 h-7 rounded-md bg-[#f5f4ed] overflow-hidden">
                  <div className="h-full w-[22%] bg-[#141413] rounded-md" />
                </div>
                <div className="sm:col-span-3 sm:text-right text-xs sm:text-sm font-semibold text-emerald-800">
                  $3K – $10K / mo
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Light Editorial Pricing Grid (Aligned Verbatim with scottleeseconsulting.com/working-with-us) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
            <div className="bg-white rounded-xl border border-[#141413]/[0.10] p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div>
                <div className="min-h-[22px] flex items-center text-xs font-medium text-[#6b665e] mb-1">
                  3-month initial term
                </div>
                <h3 className="text-xl font-serif text-[#141413]">Starter Advisory</h3>
                <div className="mt-3 mb-4 flex items-baseline gap-1">
                  <span className="text-3xl font-serif font-semibold text-[#141413]">$3,000</span>
                  <span className="text-xs text-[#6b665e]">/ month</span>
                </div>
                <p className="text-xs sm:text-sm text-[#3d3a34] leading-relaxed mb-4">
                  One call per week with Scott plus unlimited async work hours focused on Advisory
                  and Coaching.
                </p>
              </div>
              <div className="pt-3.5 border-t border-[#141413]/[0.07] text-xs text-[#6b665e]">
                For founders &amp; sales leaders needing direct strategic support.
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.10] p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div>
                <div className="min-h-[22px] flex items-center text-xs font-medium text-[#6b665e] mb-1">
                  3-month initial term
                </div>
                <h3 className="text-xl font-serif text-[#141413]">Dedicated RevOps</h3>
                <div className="mt-3 mb-4 flex items-baseline gap-1">
                  <span className="text-3xl font-serif font-semibold text-[#141413]">$5,000</span>
                  <span className="text-xs text-[#6b665e]">/ month</span>
                </div>
                <p className="text-xs sm:text-sm text-[#3d3a34] leading-relaxed mb-4">
                  Two calls per week with JM Wilke plus unlimited async work hours for CRM process
                  design, change management, and reporting.
                </p>
              </div>
              <div className="pt-3.5 border-t border-[#141413]/[0.07] text-xs text-[#6b665e]">
                For companies enforcing sales process inside their tools.
              </div>
            </div>

            <div className="bg-[#f0eee6] rounded-xl border-2 border-[#141413] p-6 flex flex-col justify-between shadow-[0_4px_16px_rgba(20,20,19,0.06)]">
              <div>
                <div className="min-h-[22px] flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-medium text-[#3d3a34] whitespace-nowrap">
                    6-month initial term
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#141413] text-[#faf9f5] whitespace-nowrap shrink-0">
                    Most Common
                  </span>
                </div>
                <h3 className="text-xl font-serif text-[#141413]">Complete GTM &amp; RevOps</h3>
                <div className="mt-3 mb-4 flex items-baseline gap-1">
                  <span className="text-3xl font-serif font-semibold text-[#141413]">$10,000</span>
                  <span className="text-xs text-[#3d3a34]">/ month</span>
                </div>
                <p className="text-xs sm:text-sm text-[#2d2b27] leading-relaxed mb-4">
                  Up to three calls per week with Scott &amp; JM plus unlimited async work hours
                  across Advisory, Coaching, Playbooks, RevOps, and Recruiting.
                </p>
              </div>
              <div className="pt-3.5 border-t border-[#141413]/[0.12] text-xs font-medium text-[#141413]">
                Used by DataFlik, Highway, Constrafor &amp; Qued.
              </div>
            </div>
          </div>

          <p className="text-xs text-[#6b665e] text-center max-w-2xl mx-auto">
            <strong className="font-medium text-[#141413]">Not a fit</strong> for pre-PMF startups
            under $500K ARR, teams seeking an outsourced cold-calling agency, or boards wanting
            slides without changing execution.
          </p>
        </div>
      </section>

      {/* BLOCK 8: "In Their Words" Swipeable Client Video Proof Carousel + Matt Curl $317M Receipt */}
      <section
        id="proof"
        data-track-section="client_proof_videos"
        className="py-14 sm:py-20 bg-[#f5f4ed] border-b border-[#141413]/[0.08] scroll-mt-20"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
                In their words
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12]">
                Founders and CROs who ran the playbook.
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous client video"
                onClick={() =>
                  setCarouselIdx((prev) => (prev - 1 + CLIENT_VIDEOS.length) % CLIENT_VIDEOS.length)
                }
                className="w-9 h-9 rounded-full bg-white border border-[#141413]/15 hover:border-[#141413] text-[#141413] flex items-center justify-center text-sm transition-colors cursor-pointer"
              >
                &larr;
              </button>
              <button
                type="button"
                aria-label="Next client video"
                onClick={() => setCarouselIdx((prev) => (prev + 1) % CLIENT_VIDEOS.length)}
                className="w-9 h-9 rounded-full bg-white border border-[#141413]/15 hover:border-[#141413] text-[#141413] flex items-center justify-center text-sm transition-colors cursor-pointer"
              >
                &rarr;
              </button>
            </div>
          </div>

          {/* Featured Matt Curl $317M Pull-Quote */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.10] p-6 sm:p-7 mb-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#141413] text-[#faf9f5] mb-3">
              $317M Acquisition Exit · FiveStars
            </div>
            <blockquote className="text-base sm:text-xl font-serif text-[#141413] leading-relaxed mb-4">
              &ldquo;Scott&apos;s direct &amp; transparent approach led to a complete transformation
              within six months. He worked closely with all levels of our team, providing critical
              feedback &amp; tangible steps, even getting on the phones to identify gaps. His
              contributions were crucial in our $317M sale of FiveStars to SumUp.&rdquo;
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
                <div className="text-[#6b665e]">COO, Apollo.io (formerly CRO, FiveStars)</div>
              </div>
            </div>
          </div>

          {/* 3-Up Visible Video Carousel Grid (Cycles through all 5 clients; opens crisp lightbox on click) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
            {orderedCarousel.slice(0, 3).map((vid) => (
              <div
                key={vid.videoId}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-4 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#f0eee6] text-[#141413] truncate">
                      {vid.metricTag}
                    </span>
                    <span className="text-[11px] text-[#6b665e] whitespace-nowrap shrink-0">
                      {vid.plan}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openVideoModal(vid)}
                    className="group relative aspect-video w-full bg-[#141413] rounded-lg mb-3.5 overflow-hidden block cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={vid.thumbUrl}
                      alt={`${vid.name}, ${vid.company}`}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                      <div className="w-11 h-11 rounded-full bg-white/95 text-[#141413] group-hover:bg-[#141413] group-hover:text-white flex items-center justify-center shadow transition-colors">
                        <span className="ml-0.5 text-sm">▶</span>
                      </div>
                    </div>
                  </button>
                  <div className="font-serif text-sm sm:text-[15px] text-[#141413] leading-snug mb-2">
                    &ldquo;{vid.pullQuote}&rdquo;
                  </div>
                  <p className="text-xs text-[#3d3a34] leading-relaxed mb-4">
                    &ldquo;{vid.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-2.5 pt-3 border-t border-[#141413]/[0.07]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={vid.avatarUrl}
                    alt={vid.name}
                    className="w-7 h-7 rounded-full object-cover ring-1 ring-[#141413]/10"
                  />
                  <div className="text-xs leading-tight">
                    <div className="font-medium text-[#141413]">{vid.name}</div>
                    <div className="text-[#6b665e]">
                      {vid.role}, {vid.company}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Dots + Results Disclaimer */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-1.5">
              {CLIENT_VIDEOS.map((vid, idx) => (
                <button
                  key={vid.videoId}
                  type="button"
                  aria-label={`View ${vid.company} testimonial`}
                  onClick={() => setCarouselIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === carouselIdx ? 'w-6 bg-[#141413]' : 'w-2 bg-[#141413]/20'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] text-[#6b665e] text-center max-w-2xl leading-relaxed">
              Client outcomes reflect specific B2B teams that implemented the full process and CRM
              changes. Results vary depending on market, ACV, product-market fit, and team
              execution.
            </p>
          </div>
        </div>
      </section>

      {/* BLOCK 9: 2-Column Hormozi/iClosed-Style Qualification & Visible Gated Calendar (#talk) */}
      <section
        id="talk"
        data-track-section="booking_form"
        className="py-14 sm:py-20 border-b border-[#141413]/[0.08] scroll-mt-20"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Stage/Vertical Fit Pills + 3-Step Call Agenda */}
            <div className="lg:col-span-5">
              <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
                20-Minute Executive GTM Diagnosis
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.1] mb-4">
                B2B teams at your stage, in markets like yours.
              </h2>
              <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed mb-6">
                Built for founders, CEOs, and VPs of Sales past $500K ARR who want a repeatable
                sales engine instead of hero selling.
              </p>

              {/* What happens on the 20-minute call */}
              <div className="space-y-2.5 mb-7">
                <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-3.5 text-xs sm:text-sm text-[#3d3a34]">
                  <strong className="font-medium text-[#141413]">01. Isolate the constraint:</strong>{' '}
                  Pinpoint whether pipeline is stalling on playbook, CRM hygiene, or hiring order.
                </div>
                <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-3.5 text-xs sm:text-sm text-[#3d3a34]">
                  <strong className="font-medium text-[#141413]">02. Pressure-test 90 days:</strong>{' '}
                  Clarify whether to hire a VP now or wait, and which fixes clean up board numbers.
                </div>
                <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-3.5 text-xs sm:text-sm text-[#3d3a34]">
                  <strong className="font-medium text-[#141413]">03. Straight answer on fit:</strong>{' '}
                  If you can fix it internally, we tell you how. If stepping in makes sense, we
                  outline scope.
                </div>
              </div>

              {/* 14 Specific B2B Vertical & Motion Pills */}
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#6b665e] mb-2.5">
                  B2B markets &amp; motions we&apos;ve scaled
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {B2B_VERTICALS.map((v) => (
                    <span
                      key={v}
                      className="px-2.5 py-1 rounded-md bg-white border border-[#141413]/[0.09] text-[11px] text-[#3d3a34]"
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Fast 2-Step Qualification + Visible Gated Calendar Preview */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-xl border border-[#141413]/[0.12] p-6 sm:p-8 shadow-[0_6px_24px_rgba(20,20,19,0.05)]">
                {submittedState === null ? (
                  <>
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <div className="text-xs text-[#6b665e] font-medium">
                        Step {step} of 2 &middot; Live 20-Min Calendar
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

                    <h3 className="text-xl sm:text-2xl font-serif text-[#141413] mb-1.5">
                      {step === 1
                        ? 'Pick a time below. Quick 2-tap fit check first.'
                        : 'Enter your details to view open 20-minute slots.'}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6b665e] mb-5">
                      {step === 1
                        ? 'Tap your role and current ARR. Qualified teams ($500K+ ARR) see our live calendar right here.'
                        : 'Three quick fields. Your context pre-fills into the calendar immediately below.'}
                    </p>

                    {/* STEP 1 */}
                    {step === 1 && (
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-medium text-[#3d3a34] mb-2">
                            1. Your Role *
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {ROLE_OPTIONS.map((opt) => {
                              const selected = role === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    setRole(opt);
                                    setError('');
                                    if (opt.toLowerCase().includes('looking for')) {
                                      advanceStep1(opt, arr || 'n/a');
                                    } else if (arr) {
                                      advanceStep1(opt, arr);
                                    }
                                  }}
                                  className={`flex items-center justify-between gap-2 text-left px-3.5 py-2.5 rounded-lg text-xs sm:text-sm border transition-colors cursor-pointer ${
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
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {ARR_OPTIONS.map((opt) => {
                              const selected = arr === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    setArr(opt);
                                    setError('');
                                    if (role) {
                                      advanceStep1(role, opt);
                                    }
                                  }}
                                  className={`flex items-center justify-between gap-2 text-left px-3.5 py-2.5 rounded-lg text-xs sm:text-sm border transition-colors cursor-pointer ${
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
                          Continue to Open Times &rarr;
                        </button>
                      </div>
                    )}

                    {/* STEP 2 */}
                    {step === 2 && (
                      <form onSubmit={handleSubmit} className="space-y-4">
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
                          <div className="flex flex-wrap gap-1.5">
                            {BOTTLENECK_OPTIONS.map((opt) => {
                              const selected = primaryBottleneck === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setPrimaryBottleneck(opt)}
                                  className={`px-3 py-1.5 rounded-md text-xs border transition-colors cursor-pointer ${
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

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-[#3d3a34] mb-1">
                              Your Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Full name"
                              className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#3d3a34] mb-1">
                              Work Email *
                            </label>
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="you@company.com"
                              className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#3d3a34] mb-1">
                              Company *
                            </label>
                            <input
                              type="text"
                              required
                              value={company}
                              onChange={(e) => setCompany(e.target.value)}
                              placeholder="Acme Software"
                              className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                            />
                          </div>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => setShowOptionalPrep((v) => !v)}
                            className="text-xs text-[#6b665e] hover:text-[#141413] underline underline-offset-4 cursor-pointer"
                          >
                            {showOptionalPrep
                              ? '− Hide optional prep details'
                              : '+ Add company website, LinkedIn, or quick note (optional)'}
                          </button>
                          {showOptionalPrep && (
                            <div className="mt-3 space-y-3 pt-3 border-t border-[#141413]/[0.07]">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-medium text-[#6b665e] mb-1">
                                    Company Website (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={companyWebsite}
                                    onChange={(e) => setCompanyWebsite(e.target.value)}
                                    placeholder="acme.com"
                                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-[#6b665e] mb-1">
                                    LinkedIn Profile (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={linkedinUrl}
                                    onChange={(e) => setLinkedinUrl(e.target.value)}
                                    placeholder="linkedin.com/in/yourname"
                                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-[#6b665e] mb-1">
                                  Quick Note for Scott (Optional)
                                </label>
                                <textarea
                                  rows={2}
                                  value={notes}
                                  onChange={(e) => setNotes(e.target.value)}
                                  placeholder="e.g. 4 AEs, messy CRM stages, hiring first VP in Q3..."
                                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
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
                            className="px-4 py-3 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] text-sm font-medium cursor-pointer shrink-0"
                          >
                            &larr; Back
                          </button>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer"
                          >
                            {submitting ? 'Loading Live Calendar...' : 'See Open 20-Min Times →'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Visible Gated Calendar Preview (iClosed-Style Conversion Pull on Cal.com) */}
                    <div className="mt-6 pt-5 border-t border-[#141413]/[0.08]">
                      <div className="relative rounded-xl border border-[#141413]/[0.10] bg-[#faf9f5] p-4 overflow-hidden">
                        <div className="opacity-45 select-none pointer-events-none" aria-hidden="true">
                          <div className="flex items-center justify-between text-xs font-medium text-[#141413] mb-3">
                            <span>Upcoming 20-Minute Diagnosis Slots</span>
                            <span className="text-[#6b665e]">Auto-detects your timezone</span>
                          </div>
                          <div className="grid grid-cols-5 gap-2 text-center">
                            {previewWeekdays.map((d) => (
                              <div
                                key={`${d.month}-${d.day}`}
                                className="rounded-lg bg-white border border-[#141413]/10 py-2.5 px-1"
                              >
                                <div className="text-[10px] uppercase text-[#6b665e]">{d.dow}</div>
                                <div className="text-sm font-semibold text-[#141413] mt-0.5">
                                  {d.month} {d.day}
                                </div>
                                <div className="mt-1.5 text-[10px] text-emerald-800 bg-emerald-50 rounded py-0.5">
                                  2 slots
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="absolute inset-0 bg-[#faf9f5]/45 backdrop-blur-[1.5px] flex items-center justify-center p-3">
                          <div className="bg-white border border-[#141413]/15 rounded-lg px-4 py-2 text-xs font-medium text-[#141413] shadow-sm text-center">
                            {step === 1
                              ? 'Select your role and ARR above to view live open times'
                              : 'Enter your name, email & company above to pick a live slot'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : submittedState === 'qualified' ? (
                  <div>
                    <div className="inline-block px-3 py-1 rounded-md bg-emerald-50 text-xs text-emerald-800 font-medium mb-3">
                      Brief received &middot; {company}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-3">
                      Grab 20 minutes directly, {name.split(' ')[0] || name}.
                    </h3>
                    {bookingEmbedUrl ? (
                      <>
                        <p className="text-sm text-[#3d3a34] mb-5">
                          Your details ({primaryBottleneck}) are pre-filled below so we can skip the
                          small talk and dig straight into your bottleneck.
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
                    <h3 className="text-2xl font-serif text-[#141413] mb-3">
                      Looking for your next sales or RevOps seat?
                    </h3>
                    <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
                      This page is for founders and executives looking for Advisory or RevOps.
                      Submit your profile on our Recruiting page so we can match you with startups
                      hiring across Scott&apos;s 200+ startup network.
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
                    <h3 className="text-2xl font-serif text-[#141413] mb-3">
                      Hold onto your cash for now.
                    </h3>
                    <p className="text-sm text-[#3d3a34] leading-relaxed mb-5">
                      Under $500K ARR, you shouldn&apos;t spend $3K&ndash;$10K/month on fractional
                      consulting retainers. Join The Leese Effect newsletter, read Addicted to the
                      Process, and dig through the 156 Field Notes essays. Build your first $500K
                      yourself, then reach back out when it&apos;s time to scale the team.
                    </p>
                    {earlySent === 'done' ? (
                      <div className="mb-5 text-xs font-medium text-emerald-800 bg-emerald-50 rounded-lg px-4 py-3">
                        You&apos;re on The Leese Effect. Check your inbox for a few essays to start
                        with.
                      </div>
                    ) : (
                      <form
                        onSubmit={handleEarlyStageCapture}
                        className="flex flex-col sm:flex-row gap-2.5 mb-5"
                      >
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
                      <p className="text-xs text-[#9f1239] mb-4">
                        Unable to send right now. Explore Scott&apos;s books and field notes
                        directly below.
                      </p>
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
                        156 Field Notes &rarr;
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
              </div>

              {/* Quiet Newsletter Off-Ramp Under Booking Card (keeps bottom CTA strong) */}
              {submittedState === null && (
                <div className="mt-4 text-center">
                  {!showSoftNewsletter ? (
                    <button
                      type="button"
                      onClick={() => setShowSoftNewsletter(true)}
                      className="text-xs text-[#6b665e] hover:text-[#141413] underline underline-offset-4 cursor-pointer"
                    >
                      Not ready for a call this week? Read The Leese Effect newsletter instead
                    </button>
                  ) : softStatus === 'done' ? (
                    <div className="inline-block text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3.5 py-2">
                      Subscribed. Welcome to The Leese Effect.
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSoftSubscribe}
                      className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto"
                    >
                      <input
                        type="email"
                        required
                        value={softEmail}
                        onChange={(e) => setSoftEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full sm:flex-1 bg-white border border-[#141413]/15 rounded-lg px-3.5 py-2 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                      />
                      <button
                        type="submit"
                        disabled={softStatus === 'submitting'}
                        className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium cursor-pointer shrink-0"
                      >
                        {softStatus === 'submitting' ? '...' : 'Subscribe'}
                      </button>
                    </form>
                  )}
                  {softStatus === 'error' && (
                    <p className="text-xs text-[#9f1239] mt-1.5">
                      Please enter a valid work email and try again.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 10: Expandable Verified Reviews Wall ("Don't Take Our Word For It") */}
      <section
        id="reviews"
        data-track-section="verified_reviews"
        className="py-14 sm:py-20 bg-[#f5f4ed] border-b border-[#141413]/[0.08] scroll-mt-20"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
                Don&apos;t take our word for it
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12] mb-2">
                See what founders and CROs are saying.
              </h2>
              <p className="text-sm text-[#3d3a34]">
                Real reviews from founders and sales leaders across 200+ B2B companies.
              </p>
            </div>
            <a
              href="https://www.g2.com/products/scott-leese-consulting/reviews"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#3d3a34] hover:text-[#141413] underline underline-offset-4 shrink-0"
            >
              Read G2 reviews ↗
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {visibleReviews.map((rev) => (
              <blockquote
                key={`${rev.name}-${rev.role}`}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-5 sm:p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs text-amber-600 tracking-tight" aria-hidden="true">
                      ★★★★★
                    </span>
                    <span className="text-[11px] text-[#6b665e] bg-[#faf9f5] border border-[#141413]/[0.08] px-2 py-0.5 rounded">
                      {rev.source}
                    </span>
                  </div>
                  <p className="text-sm text-[#3d3a34] leading-relaxed mb-4">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>
                <footer className="pt-3 border-t border-[#141413]/[0.07] text-xs">
                  <div className="font-medium text-[#141413]">{rev.name}</div>
                  <div className="text-[#6b665e]">{rev.role}</div>
                </footer>
              </blockquote>
            ))}
          </div>

          <div className="text-center space-y-4">
            <button
              type="button"
              onClick={() => {
                trackInteraction('reviews_toggle', {
                  targetId: showAllReviews ? 'collapse' : 'expand',
                });
                setShowAllReviews((v) => !v);
              }}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-white border border-[#141413]/20 hover:border-[#141413] hover:bg-[#f0eee6] text-xs font-medium text-[#141413] transition-colors cursor-pointer"
            >
              {showAllReviews ? 'Show fewer reviews' : 'Show more reviews'}
            </button>
            <p className="text-[11px] text-[#6b665e] max-w-2xl mx-auto leading-relaxed">
              Individual client experiences reflect their specific business stage, market, and
              implementation. Shared as real examples, not a guarantee of specific revenue results.
            </p>
          </div>
        </div>
      </section>

      {/* BLOCK 11: Expanded 8-Question Operator FAQ */}
      <section
        data-track-section="executive_faq"
        className="py-14 sm:py-20 border-b border-[#141413]/[0.08]"
      >
        <div className="mx-auto px-4 sm:px-6 max-w-4xl">
          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-9 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-1.5">
              Questions founders ask before we talk
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-6">
              Straight answers before you book.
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
          </div>
        </div>
      </section>

      {/* BLOCK 12: Clean Warm-Stone Editorial Final CTA Closer (Zero Dark Contrast Wall) */}
      <section data-track-section="final_cta" className="py-16 sm:py-20 bg-[#f0eee6]">
        <div className="mx-auto px-4 sm:px-6 max-w-3xl text-center">
          <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-3">
            For $500K–$25M ARR B2B Teams &middot; Direct With Scott &amp; Our RevOps Team
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.1] mb-4">
            Ready to build a sales org that doesn&apos;t run through your calendar?
          </h2>
          <p className="text-sm sm:text-base text-[#3d3a34] mb-8 max-w-xl mx-auto">
            Answer two quick questions and pick a live 20-minute diagnosis time directly on our
            calendar.
          </p>
          <a
            href="#talk"
            onClick={() => trackInteraction('bottom_cta_click', { targetId: 'final_cta_book' })}
            className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm sm:text-base font-medium transition-colors shadow-[0_4px_14px_rgba(20,20,19,0.12)]"
          >
            Book a 20-Min GTM Diagnosis &uarr;
          </a>
        </div>
      </section>

      {/* Video Lightbox Modal (Hormozi-style crisp modal player for all 5 client videos) */}
      {modalVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${modalVideo.name}, ${modalVideo.company} video testimonial`}
          onClick={() => setModalVideo(null)}
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white rounded-xl overflow-hidden shadow-2xl border border-[#141413]/15"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#141413]/[0.08] bg-[#faf9f5]">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#141413] truncate">
                  {modalVideo.name} &middot; {modalVideo.role}, {modalVideo.company}
                </div>
                <div className="text-[11px] text-[#6b665e]">{modalVideo.metricTag}</div>
              </div>
              <button
                type="button"
                onClick={() => setModalVideo(null)}
                aria-label="Close video"
                className="w-8 h-8 rounded-lg hover:bg-[#141413]/10 text-[#141413] flex items-center justify-center text-lg cursor-pointer shrink-0"
              >
                &times;
              </button>
            </div>
            <div className="aspect-video w-full bg-[#141413]">
              <iframe
                src={`https://www.youtube.com/embed/${modalVideo.videoId}?autoplay=1&rel=0`}
                title={`${modalVideo.name}, ${modalVideo.company}`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
