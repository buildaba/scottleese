'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { fireBrowserMetaEvent } from '@/components/MetaPixel';

interface ProofVideoItem {
  name: string;
  role: string;
  company: string;
  metricTag: string;
  quote: string;
  videoId: string;
  thumbUrl: string;
  avatarUrl: string;
}

const CONSULTING_PROOF_VIDEOS: ProofVideoItem[] = [
  {
    name: 'Mark Fleming',
    role: 'COO & CRO',
    company: 'DataFlik',
    metricTag: '$2M → $6.9M ARR in 6 mo',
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
    quote:
      'Scott and his team directly contributed to our path to profitability, helping us run everything from faster transactional deals to slower enterprise sales cycles.',
    videoId: '6cWlGSWhpxI',
    thumbUrl: '/images/site/hqdefault-166f01.jpg',
    avatarUrl: '/images/site/guarascio-63b8d2.jpg',
  },
];

const CONFIRMED_REVIEWS = [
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
];

const PRE_CALL_OBJECTIONS = [
  {
    num: '01',
    q: 'Should we wait until we finish the projects we are already working on?',
    a: "Most founders we speak with already have ten initiatives in motion. The issue is rarely effort; it is working on six things in the wrong sequence. Our 20-minute diagnosis isolates the single constraint actually capping revenue so you stop spending quarters on lower-impact fixes.",
  },
  {
    num: '02',
    q: 'Can we push this a quarter or two until things calm down?',
    a: "Waiting another quarter on a messy CRM or founder-dependent sales motion just compounds missed quota and unreliable board numbers. Most teams burn far more runway carrying one wrong hire or another flat quarter than fixing the foundation now.",
  },
  {
    num: '03',
    q: 'I am not sure if our sales team is ready yet.',
    a: "If you are past $500K ARR with proven customer demand, you are in the exact window where building the system matters most. You do not wait until you have 15 reps to document discovery and clean up the CRM; you build the process first so new hires actually ramp.",
  },
  {
    num: '04',
    q: 'What if our CRM and pipeline data are a complete mess right now?',
    a: "Almost every team we work with comes in running pipeline out of shadow spreadsheets and a cluttered HubSpot or Salesforce instance. DataFlik came in at $2M ARR on spreadsheets. Rebuilding stages, routing, and board forecasting is literally JM Wilke's core job inside your stack.",
  },
  {
    num: '05',
    q: 'What if we already have a VP of Sales, agency, or fractional advisor?',
    a: "An outbound agency can generate meetings, but it cannot fix discovery, close rates, CRM hygiene, or forecasting. If you already have a VP or Head of Sales running solo without RevOps or a documented playbook, we arm them with the CRM architecture, call coaching bandwidth, and an operator sounding board so they hit plan faster.",
  },
];

const CONFIRMED_FAQS = [
  {
    q: 'What actually happens on this 20-minute call?',
    a: "No slide deck and no scripted pitch. We look at where your team is today (ARR, ACV, headcount, CRM), pinpoint whether growth is stalling on playbook, RevOps hygiene, or hiring order, and give you a straight read on what to fix first. If you can handle it internally, we tell you how. If stepping in makes sense, we walk through scope.",
  },
  {
    q: 'If we work together, what do we actually walk away owning?',
    a: "You own 100% of what we build inside your company. That includes your written discovery, demo, and closing playbooks, clean CRM pipeline stages and lead routing, one board-ready forecast dashboard, and 30/60/90 hiring scorecards. You are building permanent company IP, not renting a black box.",
  },
  {
    q: 'Is this right for our company size and B2B market?',
    a: "Size: if you are under $500K ARR and still proving product-market fit, hold onto your cash for now. Between $500K and $25M+ ARR is our core strike zone. Markets we have scaled across include B2B SaaS, SalesTech & GTM AI, FinTech & InsurTech, PropTech & Real Estate, Logistics & Supply Chain, Construction Tech, Vertical SaaS, SMB & Local Platforms, HRTech & Workforce, and Data, CX & MarTech across both high-velocity SMB and mid-market/enterprise motions.",
  },
  {
    q: 'How do retainers and contract terms work?',
    a: "Three transparent monthly scopes with short initial terms: Starter Advisory ($3,000/mo, 3-month term), Dedicated RevOps ($5,000/mo, 3-month term), and Complete GTM & RevOps ($10,000/mo, 6-month term). You work directly with Scott Leese and JM Wilke, with zero equity dilution, and after the initial term teams stay only if the ROI is obvious.",
  },
];

function ConfirmedInner() {
  const searchParams = useSearchParams();
  const attendeeName = (
    searchParams.get('name') ||
    searchParams.get('invitee_full_name') ||
    searchParams.get('invitee_first_name') ||
    ''
  ).trim();
  const providerBookingId = (
    searchParams.get('uid') ||
    searchParams.get('booking_id') ||
    searchParams.get('invitee_uuid') ||
    ''
  ).trim();

  const [confirmedVideoUrl, setConfirmedVideoUrl] = useState('');
  const [modalVideo, setModalVideo] = useState<ProofVideoItem | null>(null);
  const firedScheduleRef = useRef(false);

  const firstName = attendeeName ? attendeeName.split(/\s+/)[0] : '';
  const isDirectVideoFile = /\.(mp4|webm|mov)(\?.*)?$/i.test(confirmedVideoUrl);

  useEffect(() => {
    fetch('/api/funnel-settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.confirmedVideoUrl) setConfirmedVideoUrl(data.confirmedVideoUrl);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!modalVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalVideo]);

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

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] overflow-x-clip">
      {/* BLOCK 1: Clean Confirmation Header (Zero Distraction, Direct Calendar Note) */}
      <header className="pt-28 sm:pt-32 pb-12 sm:pb-14 border-b border-[#141413]/[0.08]">
        <div className="mx-auto px-4 sm:px-6 max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-3.5 py-1 mb-5">
            <span className="w-2 h-2 rounded-full bg-emerald-700 inline-block" aria-hidden="true" />
            <span>Step 3 &middot; Your Call Is Confirmed</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif tracking-tight text-[#141413] leading-[1.08] mb-4">
            {firstName ? `You're locked in, ${firstName}.` : "You're locked in."}
          </h1>

          <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed max-w-2xl mx-auto mb-6">
            Your calendar invite is on the way. Open your email and click{' '}
            <strong className="font-medium text-[#141413]">Yes</strong> on the invite so the
            meeting link locks onto your schedule.
          </p>

          {/* Optional Short Pre-Call Orientation Video (renders automatically when set in /admin) */}
          {confirmedVideoUrl && (
            <div className="mt-8 mb-6 text-left bg-white rounded-xl border border-[#141413]/[0.10] p-4 sm:p-6 shadow-[0_4px_16px_rgba(20,20,19,0.04)]">
              <div className="text-center mb-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6b665e] mb-1">
                  Important next steps
                </div>
                <p className="text-sm text-[#3d3a34]">
                  Watch this quick 60-second note from Scott to get the most out of our 20 minutes.
                </p>
              </div>
              <div className="aspect-video w-full bg-[#141413] rounded-lg overflow-hidden border border-[#141413]/10">
                {isDirectVideoFile ? (
                  <video
                    src={confirmedVideoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <iframe
                    src={confirmedVideoUrl}
                    title="Scott Leese: Before Your Call"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
            </div>
          )}

          <p className="text-xs text-[#6b665e] max-w-xl mx-auto leading-relaxed">
            No slides or prep deck needed. If something comes up, reschedule directly from your
            calendar invite or email{' '}
            <a
              href="mailto:scott@scottleeseconsulting.com"
              className="underline text-[#141413] font-medium"
            >
              scott@scottleeseconsulting.com
            </a>
            .
          </p>
        </div>
      </header>

      {/* BLOCK 2: Verified Consulting Client Videos + Written Founder Reviews ("What People Are Saying") */}
      <section className="py-14 sm:py-16 bg-[#f5f4ed] border-b border-[#141413]/[0.08]">
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
              What clients are saying
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12] mb-2">
              Real B2B teams who ran this exact playbook.
            </h2>
            <p className="text-sm text-[#3d3a34]">
              Worth a quick watch before we meet. Every client below worked directly with Scott and
              our RevOps team.
            </p>
          </div>

          {/* 3 Complete-Plan Client Video Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
            {CONSULTING_PROOF_VIDEOS.map((vid) => (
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
                      Complete Plan
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalVideo(vid)}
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
                  <p className="text-xs sm:text-sm text-[#2d2b27] leading-relaxed mb-4">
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

          {/* 6 Verified Written Reviews */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            {CONFIRMED_REVIEWS.map((rev) => (
              <blockquote
                key={`${rev.name}-${rev.role}`}
                className="bg-white rounded-xl border border-[#141413]/[0.09] p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-xs text-amber-600 tracking-tight" aria-hidden="true">
                      ★★★★★
                    </span>
                    <span className="text-[11px] text-[#6b665e] bg-[#faf9f5] border border-[#141413]/[0.08] px-2 py-0.5 rounded">
                      {rev.source}
                    </span>
                  </div>
                  <p className="text-sm text-[#3d3a34] leading-relaxed mb-3.5">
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

          <p className="text-[11px] text-[#6b665e] text-center max-w-2xl mx-auto leading-relaxed">
            Client outcomes reflect specific B2B teams that implemented the full process and CRM
            changes. Shared as real examples, not a guarantee of specific revenue results.
          </p>
        </div>
      </section>

      {/* BLOCK 3: "The Questions We Get On Every Call" (5 Post-Booking Objection Killers) */}
      <section className="py-14 sm:py-16 border-b border-[#141413]/[0.08]">
        <div className="mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-2">
              The questions we get on every call
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif tracking-tight text-[#141413] leading-[1.12] mb-2">
              If you were thinking it, someone else asked it.
            </h2>
            <p className="text-sm sm:text-base text-[#3d3a34]">
              Five of the most common things founders wonder before getting on the call, answered
              straight.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRE_CALL_OBJECTIONS.map((item, idx) => (
              <div
                key={item.num}
                className={`bg-white rounded-xl border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
                  idx === PRE_CALL_OBJECTIONS.length - 1 ? 'md:col-span-2' : ''
                }`}
              >
                <div className="text-[11px] font-semibold text-[#6b665e] tracking-wider mb-1.5">
                  {item.num}
                </div>
                <h3 className="text-lg sm:text-xl font-serif text-[#141413] leading-snug mb-2.5">
                  &ldquo;{item.q}&rdquo;
                </h3>
                <p className="text-xs sm:text-sm text-[#3d3a34] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BLOCK 4: 4 Direct Confirmation FAQs */}
      <section className="py-14 sm:py-16 bg-[#f5f4ed]">
        <div className="mx-auto px-4 sm:px-6 max-w-4xl">
          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-9 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider mb-1.5">
              FAQs
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-6">
              Quick answers before we talk.
            </h2>
            <div className="divide-y divide-[#141413]/[0.07] border-t border-[#141413]/[0.07]">
              {CONFIRMED_FAQS.map((item) => (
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

      {/* Video Lightbox Modal */}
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

export default function AuditConfirmedPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#faf9f5] pt-32 text-center" />}>
      <ConfirmedInner />
    </Suspense>
  );
}
