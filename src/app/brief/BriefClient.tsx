'use client';

import { useEffect, useState } from 'react';

interface BriefClientProps {
  unlockedViaAdmin?: boolean;
}

type EmailTrackId = 'unbooked' | 'booked' | 'nurture' | 'recruiting';

interface EmailSample {
  id: string;
  timing: string;
  label: string;
  subject: string;
  body: string;
}

interface EmailTrack {
  id: EmailTrackId;
  tabLabel: string;
  count: number;
  summary: string;
  emails: EmailSample[];
}

const EMAIL_TRACKS: EmailTrack[] = [
  {
    id: 'unbooked',
    tabLabel: 'Unbooked Follow-Up',
    count: 5,
    summary:
      'Sent only to qualified $500K+ executives who submit /audit and leave without picking a time. Ends cleanly on Day 14, and cancels automatically once they book.',
    emails: [
      {
        id: '1.1',
        timing: 'Immediate',
        label: 'Email 1 · Speed-to-Lead',
        subject: 'Re: [Company] / Scott Leese',
        body: `Hey [First Name],

Saw what you wrote about [Company]: "[their bottleneck note from /audit]"

If you closed the page before grabbing a time, here's my calendar for a 20-minute call: https://cal.com/scottleese/20min

We'll look at where deals are sticking in your sales motion and what I'd fix first.

If nothing there fits your week, just reply with a couple times that work.

- Scott`,
      },
      {
        id: '1.2',
        timing: '+24 hours',
        label: 'Email 2 · VP Hire Foundation',
        subject: 'before the next sales hire at [Company]',
        body: `Hey [First Name],

VP of Sales tenure at early-stage companies is the lowest in tech.

Most founders assume they hired the wrong person. Usually they handed a good operator an undefined job.

No documented ICP. No real discovery process. A CRM nobody trusts.

The VP misses quota. Gets fired inside a year. The company hires the next one and runs the exact same loop.

I've been the VP who walked into that seat. I've also advised 200+ founders on how to build the foundation first so that doesn't happen.

If you want to talk through where [Company] sits before making the next move, grab 20 minutes here: https://cal.com/scottleese/20min

Or just reply and tell me what's sticking right now.

- Scott`,
      },
      {
        id: '1.3',
        timing: '+72 hours',
        label: 'Email 3 · DataFlik Proof',
        subject: '$2M to $6.9M in six months',
        body: `Hey [First Name],

DataFlik came to us at $2M ARR. Pipeline lived in spreadsheets. Sales calls weren't repeatable. The founder was still carrying too much of the weight.

We cleaned up the CRM stages so the team actually trusted the forecast. We rebuilt discovery and deal inspection. Then we coached the reps live every week until the playbook lived in the team, not just the founder's head.

Six months later, they were on a $6.9M ARR trajectory. Full breakdown here: https://www.scottleese.com/case-studies/dataflik

If you want to look at what's blocking [Company] from making that same jump, here's my calendar: https://cal.com/scottleese/20min

- Scott`,
      },
      {
        id: '1.4',
        timing: '+7 days',
        label: 'Email 4 · Pipeline Diagnostic',
        subject: "5 questions about [Company]'s pipeline",
        body: `Hey [First Name],

Can you answer these five questions about [Company] right now without pulling together three spreadsheets?

1. Where's our pipeline actually coming from?
2. Which deals are truly likely to close this quarter?
3. How long does it take a new customer to go from Closed Won to live?
4. Which customers have renewals coming up in the next 90 days?
5. Where are our biggest expansion opportunities?

If two or more of those take half a day to pull together, you probably have an operations problem.

The default answer is always "we'll hire someone to fix it." That search takes months. The ramp takes more. The problems keep costing you deals the whole time.

My team builds this inside $1M to $25M revenue orgs every week. The work starts right away.

I'm still happy to spend 20 minutes walking through it with you: https://cal.com/scottleese/20min

- Scott`,
      },
      {
        id: '1.5',
        timing: '+14 days',
        label: 'Email 5 · Clean Pause (Final Touch)',
        subject: '[Company]',
        body: `Hey [First Name],

Timing is half of everything when you're running a team and trying to hit a number at the same time.

I won't keep filling up your inbox.

Whenever pipeline, playbooks, or CRM work move back to the top of the list for [Company], my calendar is here: https://cal.com/scottleese/20min

Good luck with the rest of the quarter.

- Scott`,
      },
    ],
  },
  {
    id: 'booked',
    tabLabel: 'Booked Call Prep',
    count: 2,
    summary:
      'Fires automatically once a prospect books on Cal.com (after cancelling any remaining follow-ups) so they show up prepared.',
    emails: [
      {
        id: '2.1',
        timing: 'Immediate',
        label: 'Email 1 · Confirmation & Prep',
        subject: 'confirmed: [Company] / Scott Leese',
        body: `Hey [First Name],

Got our 20 minutes on the books for [Day, Date & Time CT].

To make the most of our time, have three things in mind:

1. Rough current ARR and team headcount (AEs / SDRs).
2. Average deal size and sales cycle length.
3. The main spot where deals stall between first call and closed-won.

If you want a quick look at how we work beforehand, here's a two-minute clip from the DataFlik team: https://www.scottleese.com/audit/confirmed

See you then.

- Scott`,
      },
      {
        id: '2.2',
        timing: '3 hrs before call',
        label: 'Email 2 · Day-Of Reminder',
        subject: 'our call today',
        body: `Hey [First Name],

Looking forward to catching up in a few hours about [Company].

We'll jump straight into what's working, what's stuck, and what to tackle first.

If anything comes up on your end and we need to shift by 30 minutes, just reply here.

- Scott`,
      },
    ],
  },
  {
    id: 'nurture',
    tabLabel: 'Early-Stage & Newsletter',
    count: 4,
    summary:
      'Sent to under-$500K founders filtered out of your calendar and new subscribers to The Leese Effect — straight advice, zero pitch.',
    emails: [
      {
        id: '3.1',
        timing: 'Immediate',
        label: 'Email 1 · Welcome (<$500K Track)',
        subject: 'welcome to The Leese Effect',
        body: `What's up everyone,

Glad you're on The Leese Effect.

Under $500K ARR, hold onto your cash instead of hiring outside consulting retainers. Build the first half-million yourself and use the notes below before you open your first sales req.

A few good places to start:
- Finding the Right VP of Sales: https://www.scottleese.com/blog/finding-the-right-vp-of-sales
- Unrealistic Goals Are Killing Your Sales Team: https://www.scottleese.com/blog/unrealistic-goals-are-killing-your-sales-team
- Books (Addicted to the Process, From Rep to Manager, More Than a Number): https://www.scottleese.com/books

Once you cross $500K ARR and are ready to scale the team, reach back out anytime.

- SL

P.S. Reply "unsubscribe" anytime if you'd rather not get my notes.`,
      },
      {
        id: '3.2',
        timing: '+4 days',
        label: 'Email 2 · 5 Deal Rules',
        subject: '5 rules from the deals I lost',
        body: `What's up everyone,

I took 6 sales orgs from zero to 8 figures. Each one in under three years.

Most of what I know about selling didn't come from the wins. It came from the deals I blew.

Five rules that save founders the most money early on:

1. No means "I need more information." Skip the rebuttal. Ask what they'd need to see to say yes.
2. Watch your own calls. One a week. Start with the ones you lost. The recording doesn't lie.
3. Shut up after the yes. Every sentence you add gives them something new to question.
4. The first one to talk loses. Say the price. Then say nothing.
5. Walk away from bad fit deals. They churn, fill your support queue, and tell other buyers.

Pick one of those five and run it on your next call.

- SL

P.S. Reply "unsubscribe" anytime to opt out.`,
      },
      {
        id: '3.3',
        timing: '+10 days',
        label: 'Email 3 · First AE Comp Discipline',
        subject: 'before you hire your first AE',
        body: `What's up everyone,

I get this exact DM every couple months.

A rep closes a huge deal after a seven-month cycle. Instead of celebrating, the founding team panics because they've never written a commission check that big. They start rationalizing why the rep didn't really earn it.

The math never works. The commission is always cheaper than the fallout.

Before you hire your first AE, sort three things:

1. A comp plan simple enough the rep can explain it to their partner at dinner.
2. Bottoms-up quota tied to what's actually attainable, not a board spreadsheet.
3. The discipline to pay what they earned and stay out of the relationships they built.

If you can't stomach the check, you shouldn't have hired the rep.

More notes like this live on the blog anytime: https://www.scottleese.com/blog

- SL

P.S. Reply "unsubscribe" anytime to opt out.`,
      },
      {
        id: '3.4',
        timing: '+18 days',
        label: 'Email 4 · Advisory & Surf & Sales',
        subject: 'where your sales motion stands',
        body: `What's up everyone,

Two quick things depending on where your team is at right now.

If you've crossed $500K ARR and want hands-on help tightening your playbooks, CRM, or hiring plan, you can see how we work here:
https://www.scottleese.com/advisory

And if you've ever left a 5,000-person conference realizing proximity creates noise instead of real deals, we're taking priority waitlist names for the 2027 Surf & Sales retreat (20 people, real conversations, zero vendor booths):
https://www.scottleese.com/events

What's the hardest part of selling for you right now? Hit reply and let me know.

- SL

P.S. Reply "unsubscribe" anytime to opt out.`,
      },
    ],
  },
  {
    id: 'recruiting',
    tabLabel: 'Recruiting Reply',
    count: 1,
    summary:
      'Instant acknowledgement when a hiring company submits a recruiting request on /talent.',
    emails: [
      {
        id: '4.1',
        timing: 'Immediate',
        label: 'Employer Inquiry Confirmation',
        subject: 'Re: [Company] recruiting / Scott Leese',
        body: `Hey [First Name],

Got your recruiting note for [Company] ([Roles Needed]).

My team is reviewing our active operator bench against your stage and ACV now.

If you want to spend 20 minutes calibrating the scorecard and comp band before we start making intros, grab a slot here: https://cal.com/scottleese/20min

Otherwise expect a direct note back within one business day.

- Scott`,
      },
    ],
  },
];

interface SystemBlock {
  num: string;
  tag: string;
  title: string;
  plainSummary: string;
  bullets: string[];
  routes?: Array<{ label: string; href: string }>;
}

const SYSTEMS_BUILT: SystemBlock[] = [
  {
    num: '01',
    tag: 'Your Complete Website',
    title: 'One Unified Home at scottleese.com',
    plainSummary:
      'Replaces five scattered sites and Linktree with one fast home covering every way you make money.',
    bullets: [
      'Advisory & RevOps pricing ($3K / $5K / $10K) plus 6 full client case studies (DataFlik, Highway, FiveStars, Constrafor, Qued, RSI)',
      'Working pages & inquiry forms for Recruiting (/talent — both hiring teams and job seekers), 12-slide Speaking Deck (/speaking), 2026 Sponsor Media Kit (/media), Surf & Sales (/events), Milos Ventures (/invest), and About (/about)',
      '153 searchable essays (/blog), 100 playable podcast appearances (/podcast), your 3 books (/books), branded /links bio hub, clean Google/AI search setup, and 30+ old-link redirects ready whenever you forward scottleeseconsulting.com',
    ],
    routes: [
      { label: '/', href: '/' },
      { label: '/advisory', href: '/advisory' },
      { label: '/case-studies', href: '/case-studies' },
      { label: '/talent', href: '/talent' },
      { label: '/speaking', href: '/speaking' },
      { label: '/media', href: '/media' },
      { label: '/events', href: '/events' },
      { label: '/invest', href: '/invest' },
      { label: '/links', href: '/links' },
      { label: '/blog', href: '/blog' },
    ],
  },
  {
    num: '02',
    tag: 'Paid Ads Page & Filter',
    title: 'Focused Landing Page & Calendar Protection',
    plainSummary:
      'A distraction-free page built specifically for ad clicks so only real buyers unlock your calendar.',
    bullets: [
      'Headline automatically matches whichever ad the visitor clicked (sales playbook, CRM/RevOps, VP/CRO, or track record)',
      'Fast 2-step form sits right near the top of the page and checks role and company revenue before showing open times',
      'Only $500K+ Founders, CEOs, CROs & VPs see your calendar; under-$500K founders and job seekers route cleanly to books, newsletter, or Recruiting so neither your calendar nor ad spend gets wasted',
    ],
    routes: [
      { label: '/audit', href: '/audit' },
      { label: '/audit/confirmed', href: '/audit/confirmed' },
    ],
  },
  {
    num: '03',
    tag: 'Automatic Follow-Up Emails',
    title: 'Plain-Text Follow-Up & Show-Up System',
    plainSummary:
      'Verified directly on scottleese.com so short plain-text notes in your voice land in the main inbox instead of spam.',
    bullets: [
      'Qualified leads who leave without booking get 5 short plain-text follow-ups over 14 days, ending cleanly on a no-pressure pause note',
      'Booked prospects get an instant confirmation with 3 prep bullets plus a 3-hour day-of reminder (and auto-cancel of remaining follow-ups once the 60-second Cal.com link is connected)',
      'Under-$500K signups and newsletter readers automatically get 4 straight-talk notes from The Leese Effect, and /talent hiring requests get an instant reply',
    ],
  },
  {
    num: '04',
    tag: 'Built-In Calendar & Alerts',
    title: 'On-Page Booking & Instant Lead Notifications',
    plainSummary:
      'Your 20-minute Cal.com calendar sits right inside the page so qualified founders book in seconds without bouncing between tabs.',
    bullets: [
      'Live calendar (cal.com/scottleese/20min) pre-fills their name, email, company, and main bottleneck automatically',
      'After booking, prospects land on a clean prep page with 3 short prep bullets, DataFlik & Highway client clips, and a ready slot for an optional 90-second pre-call video from you',
      'Every new lead, call booking, speaking request, sponsor inquiry, or recruiting submission emails both of us immediately so nothing sits unseen',
    ],
  },
  {
    num: '05',
    tag: 'Smart Ad Tracking',
    title: 'Ad Tracking That Doesn’t Get Blocked',
    plainSummary:
      'Tracks clicks, leads, and booked calls directly from the site’s backend so iPhone privacy settings and ad blockers don’t blind your ads.',
    bullets: [
      'Remembers which ad, social post, Google search, or AI tool (ChatGPT / Perplexity) brought each visitor for 180 days, even if they come back weeks later',
      'Only sends positive signals to Meta for $500K+ decision-makers — under-$500K signups and job seekers never throw off your ad targeting',
      'When a deal closes ($9K / $15K / $60K), logging it in one click teaches Meta to hunt for more real buyers like them',
    ],
  },
  {
    num: '06',
    tag: 'Your Control Center',
    title: 'Private /admin Hub & Traffic Radar',
    plainSummary:
      'One private workspace you can open anytime with a 1-click email link (no password to remember) to see every inquiry across your business.',
    bullets: [
      'Every Advisory lead, Recruiting match, Speaking request, Brand Sponsor inquiry, and Newsletter subscriber organized in one view, with spam-bot protection on every form',
      'Live Traffic Radar showing which companies and pages are getting attention and which link brought each lead in',
      'Simple Settings tab to drop in a pre-call video, update your booking link, or inspect campaign data anytime without touching code',
    ],
    routes: [{ label: '/admin', href: '/admin' }],
  },
];

const FUNNEL_STEPS = [
  {
    step: '01',
    title: 'Click & Remember',
    sub: 'Ads, LinkedIn & 406.5K Organic',
    detail:
      'When someone clicks an ad, LinkedIn post, or IG bio link, the site remembers where they came from for 180 days, even across repeat visits.',
  },
  {
    step: '02',
    title: 'Quick Fit Filter',
    sub: 'scottleese.com/audit',
    detail:
      'A fast 2-step form right near the top asks role and revenue. Only $500K+ Founders, CEOs, CROs & VPs unlock your calendar.',
  },
  {
    step: '03',
    title: 'Book Right On Page',
    sub: 'Cal.com + Instant Alert',
    detail:
      'Qualified executives pick a 20-minute slot right on the page, land on a short prep screen, and trigger an instant email alert.',
  },
  {
    step: '04',
    title: 'Automatic Follow-Up',
    sub: 'Plain-Text Emails',
    detail:
      'If they leave without booking, 5 short plain-text notes in your voice follow up over 14 days and stop cleanly.',
  },
  {
    step: '05',
    title: 'Feed Wins Back',
    sub: 'Smarter Ad Targeting',
    detail:
      'Marking a client Closed Won in /admin sends that real deal value back to Meta so ads get sharper every month.',
  },
];

interface AdPreview {
  id: string;
  lane: 'New Audience (Cold)' | 'Follow-Up (Warm)';
  title: string;
  angle: string;
  image: string;
  storyImage: string;
  destination: string;
}

const AD_PREVIEWS: AdPreview[] = [
  {
    id: 'ad-13',
    lane: 'New Audience (Cold)',
    title: 'DataFlik $2M → $6.9M Photo Proof',
    angle:
      'Real executive room photo of Scott paired with verified client outcomes (DataFlik, Highway, FiveStars) leading straight to /audit.',
    image: '/images/ads/ad-13-scott-portrait-dataflik-proof-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-13-scott-portrait-dataflik-proof-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-05',
    lane: 'New Audience (Cold)',
    title: 'Field Note: Process Before Quota',
    angle:
      'Calls out the exact $2M–$10M founder wall: premature VP hires, broken CRM stages, and advisors who hand over decks.',
    image: '/images/ads/ad-05-notes-process-before-quota-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-05-notes-process-before-quota-story-9x16.png?v=2',
    destination: '/audit?angle=playbook',
  },
  {
    id: 'ad-07',
    lane: 'New Audience (Cold)',
    title: 'Verified Operating Track Record',
    angle:
      'Separates 6x in-house VP runs (Main Street Hub, OutboundEngine, Qualia) and FiveStars $317M exit from career consultants.',
    image: '/images/ads/ad-07-track-record-ledger-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-07-track-record-ledger-story-9x16.png?v=2',
    destination: '/audit?angle=track-record',
  },
  {
    id: 'ad-10',
    lane: 'Follow-Up (Warm)',
    title: '4.8/5 Verified G2 Proof',
    angle:
      'Follows site visitors with independent third-party founder quotes on speed, repeatable sales process, and recruiting network.',
    image: '/images/ads/ad-10-g2-verified-reviews-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-10-g2-verified-reviews-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-12',
    lane: 'New Audience (Cold)',
    title: 'For Newly Hired VPs & CROs',
    angle:
      'Speaks directly to VPs of Sales handed a 90-day board number with a messy CRM and zero documented process.',
    image: '/images/ads/ad-12-vp-sales-building-plane-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-12-vp-sales-building-plane-story-9x16.png?v=2',
    destination: '/audit?angle=vp-leader',
  },
  {
    id: 'ad-06',
    lane: 'New Audience (Cold)',
    title: 'Why Your First VP of Sales Failed',
    angle:
      'Blunt operator truth on why hiring a “VP of Spreadsheets” before documenting the playbook burns 12 months of runway.',
    image: '/images/ads/ad-06-linkedin-vp-hire-post-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-06-linkedin-vp-hire-post-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-02',
    lane: 'Follow-Up (Warm)',
    title: 'Matt Curl · $317M FiveStars Exit',
    angle:
      'Direct quote from Apollo.io COO Matt Curl on Scott’s 6-month hands-on transformation ahead of FiveStars’ $317M acquisition.',
    image: '/images/ads/ad-02-matt-curl-proof-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-02-matt-curl-proof-story-9x16.png?v=2',
    destination: '/audit',
  },
  {
    id: 'ad-08',
    lane: 'Follow-Up (Warm)',
    title: '4-Year Client Retention Proof',
    angle:
      'Warm proof highlighting Replayz IQ (4+ year client) and Fundbox CRO Basile Senesi for founders still weighing fit.',
    image: '/images/ads/ad-08-retargeting-4yr-retention-feed-1x1.png?v=2',
    storyImage: '/images/ads/ad-08-retargeting-4yr-retention-story-9x16.png?v=2',
    destination: '/audit',
  },
];

interface VideoClipPreview {
  id: string;
  client: string;
  speaker: string;
  headline: string;
  summary: string;
  videoSrc: string;
  thumbSrc: string;
}

const VIDEO_CLIPS: VideoClipPreview[] = [
  {
    id: 'clip-01',
    client: 'DataFlik',
    speaker: 'Mark Fleming',
    headline: '$2M → $6.9M ARR in 6 Months',
    summary:
      'Captioned warm retargeting clip from Mark Fleming covering how CRM cleanup, discovery, and weekly coaching scaled DataFlik.',
    videoSrc: '/videos/ads/clip-01-dataflik-2m-to-69m-feed-1x1.mp4',
    thumbSrc: '/images/site/markfleming-61c13a.png',
  },
  {
    id: 'clip-02',
    client: 'Highway',
    speaker: 'Michael Caney',
    headline: 'Handful → 900+ Enterprise Clients',
    summary:
      'Captioned warm clip on getting past founder-led sales, fixing dirty CRM data, and scaling enterprise adoption.',
    videoSrc: '/videos/ads/clip-02-highway-900-enterprise-feed-1x1.mp4',
    thumbSrc: '/images/proof/michael-caney-thumb.jpg',
  },
  {
    id: 'clip-03',
    client: 'Constrafor',
    speaker: 'Tony Guarascio (CRO)',
    headline: 'SMB Velocity to Enterprise Profitability',
    summary:
      'Captioned clip from Constrafor CRO Tony Guarascio on how hands-on GTM work contributed directly to profitability.',
    videoSrc: '/videos/ads/clip-03-constrafor-enterprise-profitability-feed-1x1.mp4',
    thumbSrc: '/images/site/hqdefault-166f01.jpg',
  },
  {
    id: 'clip-04',
    client: 'Qued',
    speaker: 'Tom Curee (CEO)',
    headline: '“Best ROI Decision We’ve Made”',
    summary:
      'Captioned founder clip on going from figuring it out ad-hoc to running a repeatable sales system.',
    videoSrc: '/videos/ads/clip-04-qued-best-roi-decision-feed-1x1.mp4',
    thumbSrc: '/images/proof/tom-curee-thumb.jpg',
  },
  {
    id: 'clip-05',
    client: 'Right-Sized Inventory',
    speaker: 'Michael Worden (CEO)',
    headline: 'Full 6-Month Front-End GTM Rebuild',
    summary:
      'Captioned CEO clip highlighting Scott’s no-BS coaching style and willingness to stand behind the work as a live reference.',
    videoSrc: '/videos/ads/clip-05-rsi-full-gtm-rebuild-feed-1x1.mp4',
    thumbSrc: '/images/site/hqdefault-1--44ef56.jpg',
  },
];

export default function BriefClient({ unlockedViaAdmin }: BriefClientProps) {
  const [locking, setLocking] = useState(false);
  const [previewAd, setPreviewAd] = useState<AdPreview | null>(null);
  const [previewFormat, setPreviewFormat] = useState<'feed' | 'story'>('feed');
  const [previewVideo, setPreviewVideo] = useState<VideoClipPreview | null>(null);
  const [showAllAds, setShowAllAds] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [activeEmailTrack, setActiveEmailTrack] = useState<EmailTrackId>('unbooked');
  const [reviewedItems, setReviewedItems] = useState<Record<string, boolean>>({});

  const anyModalOpen = Boolean(previewAd || previewVideo || emailModalOpen);

  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewAd(null);
        setPreviewVideo(null);
        setEmailModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [anyModalOpen]);

  const openEmailPreview = (track: EmailTrackId = 'unbooked') => {
    setActiveEmailTrack(track);
    setEmailModalOpen(true);
  };

  const toggleReviewed = (key: string) => {
    setReviewedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const currentEmailTrack =
    EMAIL_TRACKS.find((t) => t.id === activeEmailTrack) || EMAIL_TRACKS[0];

  const handleLock = async () => {
    setLocking(true);
    try {
      await fetch('/api/brief-unlock', { method: 'DELETE' });
      window.location.reload();
    } catch {
      setLocking(false);
    }
  };

  const reviewedCount = Object.values(reviewedItems).filter(Boolean).length;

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
                Scott Leese · Platform &amp; Funnel Brief
              </div>
              <div className="text-[11px] text-[#6b665e] hidden sm:block">
                scottleese.com · Private Overview
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-xs text-[#6b665e]">
            <a href="#built" className="hover:text-[#141413] transition-colors">
              01 What We Built
            </a>
            <a href="#funnel" className="hover:text-[#141413] transition-colors">
              02 How It Works
            </a>
            <a href="#ads" className="hover:text-[#141413] transition-colors">
              03 Paid Ads
            </a>
            <a href="#sign-off" className="hover:text-[#141413] transition-colors">
              04 Sign-Off
            </a>
            <a
              href="#next-steps"
              className="hover:text-[#141413] transition-colors font-medium text-[#141413]"
            >
              05 Next Steps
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
            <h1 className="text-4xl sm:text-5xl md:text-[3.35rem] font-serif tracking-tight text-[#141413] leading-[1.08]">
              What we built, what to sign off on, and options for what’s next.
            </h1>
            <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed font-normal max-w-2xl">
              A plain-English walkthrough of everything now live on{' '}
              <strong className="font-medium text-[#141413]">scottleese.com</strong>, the
              automated emails and paid ads staged behind it, a quick 5-minute brand check for you,
              and a few simple ways we can run this together.
            </p>
          </div>

          {/* 4-Metric High-Signal Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                stat: '16+',
                label: 'Live Pages',
                sub: 'Plus 153 essays, 100 podcasts & 6 case studies',
              },
              {
                stat: '6',
                label: 'Systems Wired In',
                sub: 'Site, calendar filter, emails, booking, ad tracking & admin',
              },
              {
                stat: '13',
                label: 'Launch Ad Assets',
                sub: '8 static image ads + 5 captioned client video clips',
              },
              {
                stat: '1 Deal',
                label: 'Covers ~17 Mos Ads',
                sub: '1 Complete ($60K) vs. ~$3.45K/mo initial test',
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

        {/* SECTION 01: PLAIN-ENGLISH BREAKDOWN OF WHAT WE BUILT */}
        <section id="built" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                01 · What We Built
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                The site and the 6 systems running behind it
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              Not just a website refresh. Every piece needed to capture leads, follow up automatically in your voice, and turn attention into booked calls is already built and live.
            </p>
          </div>

          {/* Before vs Built Now */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#f0eee6] rounded-xl border border-[#141413]/[0.08] p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
                Before
              </div>
              <ul className="space-y-2 text-sm text-[#3d3a34]">
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>Split across 5+ separate sites with broken contact and event forms.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>Basic Linktree sending 227K IG followers off-site with zero lead capture.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>No automated follow-up emails, no calendar filter, and no ad tracking.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#9f1239] font-semibold">×</span>
                  <span>No single place to see incoming advisory, recruiting, speaking, or sponsor deals.</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.12] p-6 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800">
                Live on scottleese.com Now
              </div>
              <ul className="space-y-2 text-sm text-[#141413]">
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>One fast, cohesive site uniting Advisory, Recruiting, Speaking, Events, Investing, and Media in your voice.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>Branded /links bio hub keeping Instagram and LinkedIn followers on your site instead of Linktree.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>Automatic follow-up emails from scott@scottleese.com, your live 20-minute calendar built into the page, and ad tracking that still works through ad blockers.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-emerald-700 font-semibold">✓</span>
                  <span>One private /admin hub showing every lead, booked call, and traffic source — with 1-click email login.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* 6 Plain-English Systems Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SYSTEMS_BUILT.map((sys) => (
              <div
                key={sys.num}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#6b665e]">
                      {sys.num} · {sys.tag}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-950/[0.06] text-emerald-800">
                      Live
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-serif text-[#141413] tracking-tight">
                      {sys.title}
                    </h3>
                    <p className="text-xs text-[#6b665e] mt-1 leading-relaxed">
                      {sys.plainSummary}
                    </p>
                  </div>
                  <ul className="space-y-2 text-xs text-[#3d3a34] pt-1">
                    {sys.bullets.map((b) => (
                      <li key={b} className="flex gap-2 leading-relaxed">
                        <span className="text-[#6b665e] shrink-0">·</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {sys.routes && sys.routes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#141413]/[0.07]">
                    {sys.routes.map((r) => (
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
                )}

                {sys.num === '03' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#141413]/[0.07] print:hidden">
                    <button
                      type="button"
                      onClick={() => openEmailPreview('unbooked')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-[#141413] text-[#faf9f5] hover:bg-[#2c2a26] transition-colors cursor-pointer"
                    >
                      Read all 12 emails →
                    </button>
                    <span className="text-[11px] text-[#6b665e]">
                      100% plain text · edit any line anytime
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 02: VISUAL FUNNEL FLOW */}
        <section id="funnel" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                02 · How It Works
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                How a click becomes a signed client
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              Built to keep bad-fit calls off your calendar, follow up automatically when busy founders drop off, and teach Meta who actually buys.
            </p>
          </div>

          {/* 5-Stage Connected Flow */}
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
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#3d3a34] leading-relaxed">{item.detail}</p>
                    {item.step === '04' && (
                      <button
                        type="button"
                        onClick={() => openEmailPreview('unbooked')}
                        className="text-[11px] font-medium text-[#141413] underline underline-offset-4 hover:opacity-75 transition-opacity cursor-pointer print:hidden"
                      >
                        Preview all emails →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Smart Lead Qualification Split Visual */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#141413]/[0.08] pb-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
                  Built-In Calendar &amp; Budget Protection on /audit
                </div>
                <h3 className="text-xl font-serif text-[#141413] mt-0.5">
                  Right-fit executives get your calendar. Everyone else routes cleanly.
                </h3>
              </div>
              <a
                href="/audit"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-[#141413] hover:underline underline-offset-4 print:hidden"
              >
                Preview /audit ↗
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#141413] text-[#faf9f5] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-300">
                    Qualified · $500K+ Executives
                  </span>
                  <span className="text-[11px] font-mono text-[#faf9f5]/60">Calendar Unlocked</span>
                </div>
                <ul className="space-y-2 text-xs text-[#faf9f5]/85 leading-relaxed">
                  <li>· Founders, CEOs, CROs &amp; VPs of Sales at $500K–$25M+ ARR</li>
                  <li>· Unlocks your 20-minute Cal.com calendar right on the page</li>
                  <li>· Tells Meta we found a real buyer so ads keep finding more like them</li>
                  <li>· Instant email alert + 5 plain-text follow-ups over 14 days if they don’t book immediately</li>
                  <li>· Once booked: sends 3 prep bullets + 3-hour day-of reminder and stops follow-ups</li>
                </ul>
              </div>

              <div className="rounded-lg bg-[#f0eee6] text-[#141413] p-5 space-y-3 border border-[#141413]/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6b665e]">
                    Filtered · Under $500K &amp; Job Seekers
                  </span>
                  <span className="text-[11px] font-mono text-[#6b665e]">Calendar Protected</span>
                </div>
                <ul className="space-y-2 text-xs text-[#3d3a34] leading-relaxed">
                  <li>· Early-stage founders (&lt;$500K) and individual reps looking for roles</li>
                  <li>· Calendar stays hidden; routed cleanly to books, essays, or /talent Recruiting</li>
                  <li>· Never counted as a Meta ad win so your budget stays focused on real buyers</li>
                  <li>· Gets your honest under-$500K advice (“hold onto your cash”) + newsletter notes</li>
                  <li>· Still logged neatly inside /admin under the Filtered tab for full visibility</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 03: PAID ADS PLAN & ASSETS */}
        <section id="ads" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                03 · Paid Ads Plan &amp; Assets
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                Built, verified, and ready to launch
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              Everything is staged inside a dedicated Scott Leese Consulting ad account — strictly paused so not a dollar spends until you give the green light.
            </p>
          </div>

          {/* Infrastructure Status Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                label: 'Meta Business Account',
                detail: 'Dedicated Scott Leese Consulting ad account & Page',
                status: 'Live',
              },
              {
                label: 'Domain & Ad Tracking',
                detail: 'scottleese.com verified · ad-blocker-proof tracking live',
                status: 'Live',
              },
              {
                label: 'Warm Audiences',
                detail: 'Site visitors & engagers automatically grouping (30d–365d)',
                status: 'Live',
              },
              {
                label: 'Launch Campaigns',
                detail: 'Cold ($100/d) + Warm ($15–$25/d) staged',
                status: 'Paused · Ready',
              },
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
              <h3 className="text-xl font-serif text-[#141413]">Meta New Audience (Cold)</h3>
              <p className="text-xs text-[#3d3a34] leading-relaxed">
                Broad US/CA/UK/AU reach where blunt, operator-first ads call out $1M–$25M founders, CEOs, and VPs of Sales. Trained strictly on qualified $500K+ leads.
              </p>
              <div className="pt-2 border-t border-[#141413]/[0.07] text-[11px] text-[#6b665e]">
                Sends clicks straight to <span className="font-mono text-[#141413]">/audit</span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#6b665e]">LANE 02 · LAUNCH</span>
                <span className="text-sm font-serif font-semibold text-[#141413] tabular-nums">
                  $15–$25 / day
                </span>
              </div>
              <h3 className="text-xl font-serif text-[#141413]">Meta Follow-Up (Warm)</h3>
              <p className="text-xs text-[#3d3a34] leading-relaxed">
                Stays in front of site visitors, people who didn’t finish booking, and your 227K IG engagers (once linked) with G2 4.8/5 proof and 5 captioned client clips cut from your YouTube testimonials.
              </p>
              <div className="pt-2 border-t border-[#141413]/[0.07] text-[11px] text-[#6b665e]">
                DataFlik, Highway, Constrafor, Qued &amp; RSI — zero filming needed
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
                Boost your best personal LinkedIn posts surgically to 11–200 employee SaaS CEOs &amp; CROs. Every click lands on /audit and automatically enters low-cost Meta follow-up ads.
              </p>
              <div className="pt-2 border-t border-[#141413]/[0.07] text-[11px] text-[#6b665e]">
                Turns 136K LinkedIn authority into a repeatable ad loop
              </div>
            </div>
          </div>

          {/* Static Image Ads Gallery */}
          <div id="creatives" className="scroll-mt-24 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h3 className="text-xl font-serif text-[#141413]">
                  Static image ads ({showAllAds ? '8' : '4'} of 8 ready)
                </h3>
                <p className="text-xs text-[#6b665e] mt-0.5">
                  Clean editorial look matching scottleese.com. Click any ad to inspect both Feed (1:1) and Story (9:16) versions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllAds((v) => !v)}
                className="text-xs font-medium text-[#141413] hover:opacity-75 underline underline-offset-4 cursor-pointer self-start sm:self-auto print:hidden"
              >
                {showAllAds ? 'Show 4 featured' : 'Show all 8 static ads →'}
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

          {/* 5 Playable Captioned Client Video Clips */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-serif text-[#141413]">
                5 captioned client video clips (ready for warm follow-up ads)
              </h3>
              <p className="text-xs text-[#6b665e] mt-0.5">
                Already cut, framed, and captioned from your existing YouTube testimonials (both 1:1 Feed and 9:16 Story exported). Click any clip to watch.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {VIDEO_CLIPS.map((clip) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => setPreviewVideo(clip)}
                  className="group text-left bg-white rounded-xl border border-[#141413]/[0.09] overflow-hidden hover:border-[#141413]/30 transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-video w-full bg-[#141413] overflow-hidden relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={clip.thumbSrc}
                      alt={`${clip.speaker} — ${clip.client}`}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                      <div className="w-9 h-9 rounded-full bg-white/95 text-[#141413] flex items-center justify-center shadow group-hover:scale-105 transition-transform">
                        <span className="ml-0.5 text-xs">▶</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#6b665e]">
                        {clip.client}
                      </div>
                      <div className="text-xs font-semibold text-[#141413] mt-0.5 leading-snug">
                        {clip.headline}
                      </div>
                    </div>
                    <div className="text-[11px] text-[#6b665e] pt-1 group-hover:text-[#141413] transition-colors">
                      Watch clip →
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
                <div className="text-xs text-[#faf9f5]/65 mt-1">Paid directly to Meta on your card</div>
              </div>
              <div>
                <div className="text-xs text-[#faf9f5]/60">02 · $500K+ Leads</div>
                <div className="text-2xl sm:text-3xl font-serif mt-1 tabular-nums">17–30</div>
                <div className="text-xs text-[#faf9f5]/65 mt-1">Target $110–$180 per qualified lead</div>
              </div>
              <div>
                <div className="text-xs text-[#faf9f5]/60">03 · Booked Calls</div>
                <div className="text-2xl sm:text-3xl font-serif mt-1 tabular-nums">5–10 calls</div>
                <div className="text-xs text-[#faf9f5]/65 mt-1">25–35% book rate · 75–80% show</div>
              </div>
              <div>
                <div className="text-xs text-emerald-300">04 · Closed Clients</div>
                <div className="text-2xl sm:text-3xl font-serif mt-1 tabular-nums text-emerald-300">
                  1–2 / mo
                </div>
                <div className="text-xs text-[#faf9f5]/75 mt-1">
                  1 Complete ($60K) = ~17× return
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-[#faf9f5]/[0.07] border border-[#faf9f5]/12 px-4 py-3 text-xs text-[#faf9f5]/85 leading-relaxed">
              <strong className="text-[#faf9f5]">Bottom line:</strong> One signed Complete client ($10K/mo × 6 months = $60K) nearly triples monthly ad spend in Month 1 alone and covers ~17 months of testing. Starter ($9K) and Dedicated RevOps ($15K) deals stack on top.
            </div>
          </div>

          {/* All We Need From Scott */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.1] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
                All We Need From You to Flip Ads On
              </div>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-emerald-950/[0.06] text-emerald-800 self-start sm:self-auto">
                Domain, Verified Email &amp; Calendar Already Live
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] space-y-1.5">
                <div className="text-xs font-semibold text-[#141413]">
                  1. Quick 3-Min Screen Share (Required to Launch Ads)
                </div>
                <p className="text-xs text-[#6b665e] leading-relaxed">
                  Link @thescottleese Instagram (227K) so ads run under your real profile, add your card directly to Meta (zero markup), and paste 1 booking link into your Cal.com settings so booked calls auto-cancel remaining follow-ups.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] space-y-1.5">
                <div className="text-xs font-semibold text-[#141413]">
                  2. Optional 90-Sec Pre-Call Video (Not Required Day 1)
                </div>
                <p className="text-xs text-[#6b665e] leading-relaxed">
                  We can launch Day 1 using the 8 static ads and 5 client clips above. Whenever you have 2 minutes on your phone, a quick raw “here’s how our 20-minute call works” clip drops right onto /audit/confirmed to lift show-up rates even higher.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 04: REVIEW & SIGN-OFF (SCOPED TO SCOTT'S BRAND LANE) */}
        <section id="sign-off" className="scroll-mt-24 space-y-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                04 · Review &amp; Sign-Off
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                Your 5-minute brand check
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              I’ll handle the conversion filter, tracking, and campaign tuning behind the scenes. Here are the 5 things carrying your name worth a quick look before we flip ads on.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#141413]/[0.1] overflow-hidden">
            <div className="px-5 sm:px-6 py-3.5 bg-[#f0eee6] border-b border-[#141413]/[0.08] flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#141413]">
                Brand-Facing Sign-Off Checklist
              </span>
              <span className="text-[11px] font-mono text-[#6b665e]">
                {reviewedCount} of 5 checked
              </span>
            </div>

            <div className="divide-y divide-[#141413]/[0.08]">
              {/* Item 1 */}
              <div className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleReviewed('site')}
                    aria-label="Mark website review complete"
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center text-[11px] shrink-0 transition-colors cursor-pointer ${
                      reviewedItems.site
                        ? 'bg-[#141413] border-[#141413] text-[#faf9f5]'
                        : 'bg-[#faf9f5] border-[#141413]/25 hover:border-[#141413]'
                    }`}
                  >
                    {reviewedItems.site ? '✓' : ''}
                  </button>
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-[#141413]">
                      1. Website Voice, Bio &amp; Pricing ($3K / $5K / $10K)
                    </div>
                    <p className="text-xs text-[#6b665e] leading-relaxed">
                      Quick skim to make sure your offers, story, and tone feel 100% like you.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 pl-8 md:pl-0 shrink-0">
                  {[
                    { label: 'Home', href: '/' },
                    { label: 'Advisory', href: '/advisory' },
                    { label: 'About', href: '/about' },
                    { label: 'Recruiting', href: '/talent' },
                    { label: 'Links', href: '/links' },
                  ].map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium px-2.5 py-1.5 rounded-md bg-[#faf9f5] hover:bg-[#f0eee6] border border-[#141413]/12 text-[#141413] transition-colors"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              </div>

              {/* Item 2 */}
              <div className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleReviewed('emails')}
                    aria-label="Mark automated emails review complete"
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center text-[11px] shrink-0 transition-colors cursor-pointer ${
                      reviewedItems.emails
                        ? 'bg-[#141413] border-[#141413] text-[#faf9f5]'
                        : 'bg-[#faf9f5] border-[#141413]/25 hover:border-[#141413]'
                    }`}
                  >
                    {reviewedItems.emails ? '✓' : ''}
                  </button>
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-[#141413]">
                      2. All 12 Automated Plain-Text Emails
                    </div>
                    <p className="text-xs text-[#6b665e] leading-relaxed">
                      Confirm you’re good with the tone, the 5-email / 14-day cadence, and replies going to scott@scottleeseconsulting.com.
                    </p>
                  </div>
                </div>
                <div className="pl-8 md:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEmailPreview('unbooked')}
                    className="text-xs font-medium px-3.5 py-2 rounded-md bg-[#141413] hover:bg-[#2c2a26] text-[#faf9f5] transition-colors cursor-pointer"
                  >
                    Read all 12 emails →
                  </button>
                </div>
              </div>

              {/* Item 3 */}
              <div className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleReviewed('ads')}
                    aria-label="Mark ad creatives review complete"
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center text-[11px] shrink-0 transition-colors cursor-pointer ${
                      reviewedItems.ads
                        ? 'bg-[#141413] border-[#141413] text-[#faf9f5]'
                        : 'bg-[#faf9f5] border-[#141413]/25 hover:border-[#141413]'
                    }`}
                  >
                    {reviewedItems.ads ? '✓' : ''}
                  </button>
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-[#141413]">
                      3. 8 Static Ads &amp; 5 Captioned Client Video Clips
                    </div>
                    <p className="text-xs text-[#6b665e] leading-relaxed">
                      Approve the visuals and client quotes before anything runs under @thescottleese.
                    </p>
                  </div>
                </div>
                <div className="pl-8 md:pl-0 shrink-0">
                  <a
                    href="#creatives"
                    className="inline-block text-xs font-medium px-3.5 py-2 rounded-md bg-[#faf9f5] hover:bg-[#f0eee6] border border-[#141413]/15 text-[#141413] transition-colors"
                  >
                    Review 13 ad assets ↑
                  </a>
                </div>
              </div>

              {/* Item 4 */}
              <div className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleReviewed('audit')}
                    aria-label="Mark paid landing page review complete"
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center text-[11px] shrink-0 transition-colors cursor-pointer ${
                      reviewedItems.audit
                        ? 'bg-[#141413] border-[#141413] text-[#faf9f5]'
                        : 'bg-[#faf9f5] border-[#141413]/25 hover:border-[#141413]'
                    }`}
                  >
                    {reviewedItems.audit ? '✓' : ''}
                  </button>
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-[#141413]">
                      4. Paid Ads Page &amp; Post-Booking Screen
                    </div>
                    <p className="text-xs text-[#6b665e] leading-relaxed">
                      Check the 20-minute call framing and prep bullets prospects see right after booking.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 pl-8 md:pl-0 shrink-0">
                  <a
                    href="/audit"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-medium px-2.5 py-1.5 rounded-md bg-[#faf9f5] hover:bg-[#f0eee6] border border-[#141413]/12 text-[#141413] transition-colors"
                  >
                    /audit ↗
                  </a>
                  <a
                    href="/audit/confirmed"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-medium px-2.5 py-1.5 rounded-md bg-[#faf9f5] hover:bg-[#f0eee6] border border-[#141413]/12 text-[#141413] transition-colors"
                  >
                    /audit/confirmed ↗
                  </a>
                </div>
              </div>

              {/* Item 5 */}
              <div className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleReviewed('admin')}
                    aria-label="Mark admin login review complete"
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center text-[11px] shrink-0 transition-colors cursor-pointer ${
                      reviewedItems.admin
                        ? 'bg-[#141413] border-[#141413] text-[#faf9f5]'
                        : 'bg-[#faf9f5] border-[#141413]/25 hover:border-[#141413]'
                    }`}
                  >
                    {reviewedItems.admin ? '✓' : ''}
                  </button>
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-[#141413]">
                      5. Test Your 1-Click /admin Login
                    </div>
                    <p className="text-xs text-[#6b665e] leading-relaxed">
                      Enter scott@scottleeseconsulting.com once to confirm your instant email login works and see where every lead lands.
                    </p>
                  </div>
                </div>
                <div className="pl-8 md:pl-0 shrink-0">
                  <a
                    href="/admin"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-medium px-3.5 py-2 rounded-md bg-[#faf9f5] hover:bg-[#f0eee6] border border-[#141413]/15 text-[#141413] transition-colors"
                  >
                    Open /admin ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="px-5 sm:px-6 py-3.5 bg-[#faf9f5] border-t border-[#141413]/[0.08] text-xs text-[#6b665e] leading-relaxed">
              <strong className="font-medium text-[#141413]">Zero rush on old domains:</strong> whenever you’re ready to point scottleeseconsulting.com over, 30+ old URLs are already mapped to redirect cleanly.
            </div>
          </div>
        </section>

        {/* SECTION 05: OPTIONS FOR NEXT STEPS (MODEL-FIRST, NO HARD PRICES) */}
        <section id="next-steps" className="scroll-mt-24 space-y-8 pb-8">
          <div className="border-t border-[#141413]/[0.12] pt-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#6b665e] mb-2">
                05 · Options for Next Steps
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] text-balance">
                Three simple ways we can run this together
              </h2>
            </div>
            <p className="text-sm text-[#6b665e] max-w-md">
              Everything above is already built with zero upfront bill. Pick whichever model makes the most sense for you and we’ll dial in exact numbers live on a quick call.
            </p>
          </div>

          {/* 3 Clean Model Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Model 1 */}
            <div className="bg-[#141413] text-[#faf9f5] rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#faf9f5]/65">OPTION 01</span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#faf9f5] text-[#141413]">
                    Zero Fixed Overhead
                  </span>
                </div>
                <h3 className="text-2xl font-serif tracking-tight">Pure Performance</h3>
                <p className="text-xs text-[#faf9f5]/80 leading-relaxed">
                  No monthly retainer. You pay Meta directly for ad spend, and I manage the campaigns, fresh creatives, email follow-ups, site updates, and tracking in exchange for a straightforward revenue share on closed deals brought in by the ads and site.
                </p>
              </div>
              <div className="pt-4 border-t border-[#faf9f5]/15 text-xs text-[#faf9f5]/75">
                Best if you want zero monthly agency burn and 100% alignment on closed cash.
              </div>
            </div>

            {/* Model 2 */}
            <div className="bg-white text-[#141413] rounded-2xl border border-[#141413]/[0.12] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#6b665e]">OPTION 02</span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#f0eee6] text-[#141413]">
                    More Upside at Scale
                  </span>
                </div>
                <h3 className="text-2xl font-serif tracking-tight">Hybrid Partner</h3>
                <p className="text-xs text-[#3d3a34] leading-relaxed">
                  A light monthly operating base covering ongoing site updates, campaign management, fresh creatives, and funnel upkeep — paired with a smaller revenue share on closed deals brought in by the ads and site.
                </p>
              </div>
              <div className="pt-4 border-t border-[#141413]/[0.09] text-xs text-[#6b665e]">
                Best if we expect steady volume and you want to keep a larger share of each close.
              </div>
            </div>

            {/* Model 3 */}
            <div className="bg-[#f0eee6] text-[#141413] rounded-2xl border border-[#141413]/[0.09] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#6b665e]">OPTION 03</span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white text-[#6b665e]">
                    Organic First
                  </span>
                </div>
                <h3 className="text-2xl font-serif tracking-tight">Run Organic, Hold Paid Ads</h3>
                <p className="text-xs text-[#3d3a34] leading-relaxed">
                  Keep scottleese.com live as your unified hub for Advisory, Recruiting, Speaking, Media Kit, and automated email capture across your 406.5K+ audience — and wait to turn on Meta ads whenever timing feels right.
                </p>
              </div>
              <div className="pt-4 border-t border-[#141413]/[0.09] text-xs text-[#6b665e]">
                Zero pressure — everything is already staged and ready whenever you want to flip it on.
              </div>
            </div>
          </div>

          {/* 4 Simple Ground Rules */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6b665e]">
              Simple Ground Rules (Regardless of Model)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#3d3a34] leading-relaxed">
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">1. You Own Your Brand &amp; Assets</div>
                <p>
                  Your domain (scottleese.com — transferred to your GoDaddy), Meta Ad Account, ad audience data, and lead list belong 100% to you. I keep the hosting, verified email setup, and site tech running cleanly so you never have to touch it.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">2. Zero Ad Spend Markup</div>
                <p>
                  If we run ads, your card pays Meta directly. Every dollar of media budget goes straight into reaching buyers.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">3. Clear, Shared Credit</div>
                <p>
                  Every lead, traffic source, and booked call is tracked openly inside /admin (sign in anytime with scott@scottleeseconsulting.com). Your personal referrals and existing relationships always stay 100% yours.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#141413]">4. Quick 10-Min Call to Align</div>
                <p>
                  Pick whichever direction feels right, we’ll agree on simple numbers live in 10 minutes, and if we’re flipping ads on, we knock out the 3-minute IG, card, and Cal.com link check together.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#141413]/[0.09] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6b665e]">
            <span>Private Overview · Prepared for Scott Leese by Ryan Walker</span>
            <a
              href="/admin"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141413] hover:underline underline-offset-4 font-medium print:hidden"
            >
              Open Live /admin Dashboard →
            </a>
          </div>
        </section>
      </main>

      {/* Lightbox Modal for Static Ad Creative Inspection */}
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

      {/* Video Player Modal for Captioned Client Clips */}
      {previewVideo && (
        <div
          className="fixed inset-0 z-50 bg-[#141413]/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 print:hidden"
          onClick={() => setPreviewVideo(null)}
        >
          <div
            className="bg-[#faf9f5] rounded-2xl max-w-xl w-full overflow-hidden border border-[#141413]/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#141413]/10 flex items-center justify-between gap-3 bg-white">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.1em] text-[#6b665e] truncate">
                  Warm Follow-Up Clip · {previewVideo.client} ({previewVideo.speaker})
                </div>
                <div className="text-sm font-serif font-medium text-[#141413] truncate">
                  {previewVideo.headline}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                className="text-xs px-2.5 py-1.5 rounded-md border border-[#141413]/15 bg-[#faf9f5] hover:bg-[#f0eee6] text-[#141413] cursor-pointer shrink-0"
              >
                Close
              </button>
            </div>
            <div className="bg-[#141413] flex items-center justify-center">
              <video
                key={previewVideo.id}
                src={previewVideo.videoSrc}
                poster={previewVideo.thumbSrc}
                controls
                playsInline
                autoPlay
                className="max-h-[65vh] w-full"
              />
            </div>
            <div className="px-5 py-4 text-xs text-[#3d3a34] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>{previewVideo.summary}</span>
              <span className="text-[11px] text-[#6b665e] shrink-0">
                1:1 Feed &amp; 9:16 Story ready
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Email Copy Preview Modal */}
      {emailModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141413]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:hidden"
          onClick={() => setEmailModalOpen(false)}
        >
          <div
            className="bg-[#faf9f5] rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden border border-[#141413]/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#141413]/10 bg-white flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6b665e]">
                  Live Automated Emails · Verified on scottleese.com
                </div>
                <h3 className="text-xl font-serif text-[#141413] tracking-tight">
                  Exact plain-text notes sent in your voice
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="text-xs px-3 py-1.5 rounded-md border border-[#141413]/15 bg-[#faf9f5] hover:bg-[#f0eee6] text-[#141413] transition-colors cursor-pointer shrink-0"
              >
                Close
              </button>
            </div>

            {/* Sender Metadata & Track Tabs */}
            <div className="px-5 sm:px-6 py-3 bg-[#f0eee6] border-b border-[#141413]/10 space-y-3 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3d3a34]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>
                    <strong className="font-semibold text-[#141413]">From:</strong> Scott Leese
                    &lt;scott@scottleese.com&gt;
                  </span>
                  <span className="text-[#6b665e]">·</span>
                  <span>
                    <strong className="font-semibold text-[#141413]">Replies go to:</strong>{' '}
                    scott@scottleeseconsulting.com
                  </span>
                </div>
                <span className="text-[#6b665e]">Zero HTML fluff · Editable anytime</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {EMAIL_TRACKS.map((track) => {
                  const isActive = track.id === currentEmailTrack.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => setActiveEmailTrack(track.id)}
                      className={`text-xs px-3 py-1.5 rounded-md border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-[#141413] text-[#faf9f5] border-[#141413] font-medium'
                          : 'bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/30 hover:text-[#141413]'
                      }`}
                    >
                      <span>{track.tabLabel}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isActive
                            ? 'bg-[#faf9f5]/20 text-[#faf9f5]'
                            : 'bg-[#f0eee6] text-[#6b665e]'
                        }`}
                      >
                        {track.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Email Stack */}
            <div className="overflow-y-auto p-5 sm:p-6 space-y-4 flex-1">
              <p className="text-xs text-[#6b665e] leading-relaxed">
                {currentEmailTrack.summary}
              </p>

              <div className="space-y-4">
                {currentEmailTrack.emails.map((email) => (
                  <article
                    key={email.id}
                    className="bg-white rounded-xl border border-[#141413]/[0.1] overflow-hidden"
                  >
                    <div className="px-4 sm:px-5 py-3 bg-[#faf9f5] border-b border-[#141413]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-mono uppercase tracking-[0.06em] px-2 py-0.5 rounded ${
                            email.timing === 'Immediate'
                              ? 'bg-[#141413] text-[#faf9f5]'
                              : 'bg-[#f0eee6] text-[#3d3a34]'
                          }`}
                        >
                          {email.timing}
                        </span>
                        <span className="text-xs font-medium text-[#6b665e]">{email.label}</span>
                      </div>
                      <div className="text-xs text-[#141413]">
                        <span className="text-[#6b665e]">Subject: </span>
                        <span className="font-medium">{email.subject}</span>
                      </div>
                    </div>
                    <div className="px-4 sm:px-5 py-4 text-[13px] leading-[1.65] text-[#2c2a26] whitespace-pre-line font-sans">
                      {email.body}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-6 py-3 border-t border-[#141413]/10 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] text-[#6b665e]">
                Want to adjust timing, cut a touch, or tweak any phrasing? Takes 2 minutes to update before or after launch.
              </span>
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="text-xs font-medium text-[#141413] hover:underline underline-offset-4 cursor-pointer self-end sm:self-auto"
              >
                Done reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
