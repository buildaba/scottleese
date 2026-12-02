'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fireBrowserMetaEvent } from '@/components/MetaPixel';

const PREP_VIDEOS = [
  {
    name: 'Mark Fleming',
    company: 'DataFlik',
    context: '$2M → $6.9M ARR trajectory in 6 months (Complete Plan)',
    videoId: 'jZFGiWE1738',
    thumbUrl: '/images/site/markfleming-61c13a.png',
    avatarUrl: '/images/site/fleming-4ef712.jpg',
  },
  {
    name: 'Michael Caney',
    company: 'Highway',
    context: 'Scaled from handful to 900+ enterprise customers (Complete Plan)',
    videoId: 'TD7YgfmHN0w',
    thumbUrl: '/images/proof/michael-caney-thumb.jpg',
    avatarUrl: '/images/proof/michael-caney-avatar.jpg',
  },
  {
    name: 'Tony Guarascio',
    company: 'Constrafor',
    context: 'CRO — Contributed to profitability across SMB & enterprise (Complete Plan)',
    videoId: '6cWlGSWhpxI',
    thumbUrl: '/images/site/hqdefault-166f01.jpg',
    avatarUrl: '/images/site/guarascio-63b8d2.jpg',
  },
  {
    name: 'Tom Curee',
    company: 'Qued',
    context: 'CEO — "One of the best ROI decisions we’ve made" (Complete Plan)',
    videoId: 'thkSyCtxbWI',
    thumbUrl: '/images/proof/tom-curee-thumb.jpg',
    avatarUrl: '/images/proof/tom-curee-avatar.jpg',
  },
];

const FORWARDABLE_BRIEF = `Quick heads-up — I booked a 20-minute GTM & RevOps diagnostic with Scott Leese Consulting.

Who they are:
• Rated 4.8/5 on G2 by verified B2B startup clients.
• Scott Leese is a 6x in-house VP of Sales (Main Street Hub 2→200 / ~$175M GoDaddy exit, OutboundEngine +650% growth, Qualia 25→200+ / unicorn) and has advised 200+ startups (12 unicorns, 15 exits — including FiveStars' $317M sale to SumUp).
• Hands-on sales playbooks, dedicated CRM & RevOps architecture, and hiring calibration under one roof (e.g., DataFlik $2M→$6.9M ARR in 6 months; Highway → 900+ enterprise customers).

What we're covering in 20 minutes:
1. Isolate the #1 constraint blocking our next $5M ARR (playbook vs. CRM/RevOps vs. hiring)
2. Pressure-test our next 90-day GTM sequence
3. Decide plainly if we can fix it internally or if hands-on Advisory ($3K–$10K/mo) makes sense

Overview: https://www.scottleese.com/audit`;

function ConfirmedInner() {
  const searchParams = useSearchParams();
  const attendeeName = (
    searchParams.get('name') ||
    searchParams.get('invitee_full_name') ||
    searchParams.get('invitee_first_name') ||
    ''
  ).trim();
  const firstName = attendeeName ? attendeeName.split(/\s+/)[0] : '';
  const providerBookingId = (
    searchParams.get('uid') ||
    searchParams.get('booking_id') ||
    searchParams.get('invitee_uuid') ||
    ''
  ).trim();

  const [confirmedVideoUrl, setConfirmedVideoUrl] = useState('');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const firedScheduleRef = useRef(false);

  useEffect(() => {
    fetch('/api/funnel-settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.confirmedVideoUrl) setConfirmedVideoUrl(data.confirmedVideoUrl);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (firedScheduleRef.current) return;
    // Unified deterministic event_id matches /api/webhooks/booking and /api/meta/capi
    const eventId = providerBookingId
      ? `schedule:${providerBookingId}`
      : `schedule:confirmed:${Date.now()}`;

    let attempts = 0;
    const tryFire = () => {
      if (firedScheduleRef.current) return true;
      if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
        firedScheduleRef.current = true;
        fireBrowserMetaEvent(
          'Schedule',
          {
            content_name: 'Executive GTM Strategy Call Confirmed',
            content_category: 'Advisory',
            value: 1500,
            currency: 'USD',
          },
          eventId
        );
        return true;
      }
      return false;
    };

    if (tryFire()) return;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (tryFire() || attempts >= 24) {
        window.clearInterval(timer);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [providerBookingId]);

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(FORWARDABLE_BRIEF);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 3000);
    } catch {
      setCopiedBrief(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pt-28 pb-24">
      <div className="container mx-auto px-6 max-w-3xl">
        {/* Confirmation Header */}
        <header className="mb-12 pb-10 border-b border-[#141413]/[0.09]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="inline-flex items-center gap-2 text-xs text-emerald-800 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-700 inline-block" />
              <span>Call Confirmed &middot; Check Your Calendar Invite</span>
            </div>
            <a
              href="https://www.g2.com/products/scott-leese-consulting/reviews"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#3d3a34] bg-white rounded-md border border-[#141413]/12 px-3 py-1"
            >
              ★★★★★ 4.8/5 on G2
            </a>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif tracking-tight text-[#141413] leading-[1.08] mb-5">
            {firstName ? `You’re locked in, ${firstName}.` : 'You’re locked in.'}
          </h1>
          <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed">
            Your calendar invite is on the way. We&apos;ll spend the full 20 minutes diagnosing your sales process, CRM, and hiring roadmap. Here&apos;s how to get the most out of the call.
          </p>
        </header>

        {/* Optional 60-Second Pre-Call Video from Scott */}
        {confirmedVideoUrl && (
          <section className="mb-12">
            <div className="text-xs text-[#6b665e] font-medium mb-3">
              Quick 60-second note from Scott before we talk
            </div>
            <div className="aspect-video w-full bg-[#141413] rounded-lg border border-[#141413]/12 overflow-hidden">
              <iframe
                src={confirmedVideoUrl}
                title="Scott Leese — Before Our Call"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </section>
        )}

        {/* 3-Point Pre-Call Prep */}
        <section className="mb-10 bg-white rounded-xl border border-[#141413]/[0.09] p-7 sm:p-9 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-[#6b665e] mb-2">5-minute prep</div>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-6">
            Three numbers to have handy for our call
          </h2>
          <div className="space-y-6 text-sm sm:text-base text-[#3d3a34] leading-relaxed">
            <div className="flex gap-4 pb-5 border-b border-[#141413]/[0.07]">
              <span className="font-serif text-xl text-[#6b665e] shrink-0">01</span>
              <div>
                <div className="font-medium text-[#141413] mb-1">
                  Current ARR, ACV &amp; rough monthly pipeline
                </div>
                <p>
                  Ballpark figures are fine—we just want to know whether your bottleneck is top-of-funnel volume, discovery conversion, or deal slippage.
                </p>
              </div>
            </div>
            <div className="flex gap-4 pb-5 border-b border-[#141413]/[0.07]">
              <span className="font-serif text-xl text-[#6b665e] shrink-0">02</span>
              <div>
                <div className="font-medium text-[#141413] mb-1">
                  Current sales &amp; RevOps headcount
                </div>
                <p>
                  Who is closing deals today (founder, AEs, or a sales leader) and what CRM stack you&apos;re running.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="font-serif text-xl text-[#6b665e] shrink-0">03</span>
              <div>
                <div className="font-medium text-[#141413] mb-1">
                  Your #1 90-day priority
                </div>
                <p>
                  If we only fixed one thing in the next quarter—playbook, RevOps cleanup, or hiring your next Founding AE / VP—what moves the needle fastest?
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#141413]/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#6b665e]">
            <span>
              Need to reschedule? Use your calendar invite or email{' '}
              <a
                href="mailto:scott@scottleeseconsulting.com"
                className="underline text-[#141413] font-medium"
              >
                scott@scottleeseconsulting.com
              </a>
              .
            </span>
            <Link
              href="/case-studies"
              className="underline text-[#141413] font-medium shrink-0"
            >
              Browse Client Case Studies &rarr;
            </Link>
          </div>
        </section>

        {/* Forwardable Executive Brief */}
        <section className="mb-12 rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <div className="text-xs text-[#6b665e] mb-1">
                Looping in a co-founder, CRO, or CFO?
              </div>
              <h3 className="text-xl font-serif text-[#141413]">
                Forwardable executive brief
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCopyBrief}
              className="px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer shrink-0 transition-colors"
            >
              {copiedBrief ? 'Copied to Clipboard ✓' : 'Copy Slack / Email Brief'}
            </button>
          </div>
          <p className="text-xs text-[#3d3a34] leading-relaxed">
            Copy a concise 6-line summary of Scott Leese Consulting&apos;s verifiable track record, our 20-minute diagnostic agenda, and transparent retainer range so your leadership team arrives aligned.
          </p>
        </section>

        {/* Quiet Proof Block: FiveStars $317M + Replayz 4-Year Retention */}
        <section className="mb-14 py-8 border-y border-[#141413]/[0.09] space-y-8">
          <div>
            <blockquote className="text-lg sm:text-xl font-serif text-[#141413] leading-relaxed mb-4">
              &ldquo;Scott&apos;s direct &amp; transparent approach led to a complete transformation within six months. He worked closely with all levels of our team, providing critical feedback &amp; tangible steps, even getting on the phones to identify gaps. His contributions were crucial in our $317M sale of FiveStars to SumUp.&rdquo;
            </blockquote>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/proof/matt-curl.jpg"
                alt="Matt Curl"
                className="w-10 h-10 rounded-full object-cover border border-[#141413]/10"
              />
              <div className="text-xs">
                <div className="font-medium text-[#141413]">Matt Curl</div>
                <div className="text-[#6b665e]">COO, Apollo.io (formerly FiveStars)</div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#141413]/[0.09]">
            <blockquote className="text-base font-serif text-[#141413] leading-relaxed mb-3">
              &ldquo;Scott has been an advisor for Replayz for over 4 years now. He is always there when we need him, and his advice has proven to be super valuable. His approach is thoughtful and guided by his many years of super-relevant real-life experience.&rdquo;
            </blockquote>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/site/1732334672921-ee2c13.jpg"
                alt="Dave Kennett"
                className="w-9 h-9 rounded-full object-cover border border-[#141413]/10"
              />
              <div className="text-xs">
                <div className="font-medium text-[#141413]">Dave Kennett</div>
                <div className="text-[#6b665e]">Founder &amp; CEO, Replayz IQ (4+ Year Client)</div>
              </div>
            </div>
          </div>
        </section>

        {/* Short Founder & Sales Leader Clips */}
        <section className="mb-12">
          <div className="text-sm text-[#6b665e] mb-4">
            Worth a 2-minute watch before our call
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {PREP_VIDEOS.map((vid) => {
              const isPlaying = playingVideoId === vid.videoId;
              return (
                <div key={vid.videoId} className="rounded-lg bg-white border border-[#141413]/[0.09] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="relative aspect-video rounded-md bg-[#141413] mb-3.5 overflow-hidden">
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
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                          <div className="w-11 h-11 rounded-full bg-white/95 text-[#141413] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                            <span className="ml-0.5 text-sm">▶</span>
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={vid.avatarUrl}
                      alt={vid.name}
                      className="w-8 h-8 rounded-full object-cover border border-[#141413]/10"
                    />
                    <div>
                      <div className="text-sm font-serif text-[#141413] leading-tight">
                        {vid.name}, {vid.company}
                      </div>
                      <div className="text-xs text-[#6b665e]">{vid.context}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="text-center pt-4">
          <Link
            href="/blog"
            className="inline-flex items-center px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
          >
            Browse Scott&apos;s Field Notes &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuditConfirmedPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#faf9f5] pt-32 text-center" />}>
      <ConfirmedInner />
    </Suspense>
  );
}
