'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fireBrowserMetaEvent } from '@/components/MetaPixel';

interface PreCallBriefData {
  firstName: string;
  company: string | null;
  arr: string | null;
  primaryBottleneck: string | null;
  bookedSlot: string | null;
  preCallNote: string | null;
  domain: string | null;
  detectedStack: string[];
  recommendedCaseStudy: {
    slug: string;
    company: string;
    headline: string;
    reason: string;
  } | null;
  hypotheses: string[];
}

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
  const leadToken = (searchParams.get('lead') || searchParams.get('vt') || '').trim();

  const [confirmedVideoUrl, setConfirmedVideoUrl] = useState('');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [brief, setBrief] = useState<PreCallBriefData | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [noteStatus, setNoteStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [noteError, setNoteError] = useState('');
  const firedScheduleRef = useRef(false);

  const firstName =
    (attendeeName ? attendeeName.split(/\s+/)[0] : '') || brief?.firstName || '';

  useEffect(() => {
    fetch('/api/funnel-settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.confirmedVideoUrl) setConfirmedVideoUrl(data.confirmedVideoUrl);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!leadToken) return;
    let cancelled = false;
    fetch(`/api/audit/brief?lead=${encodeURIComponent(leadToken)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok && data.brief) {
          setBrief(data.brief as PreCallBriefData);
          if (data.brief.preCallNote) {
            setNoteInput(data.brief.preCallNote);
            setNoteStatus('saved');
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [leadToken]);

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

  const handleSavePreCallNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!leadToken || trimmed.length < 3) {
      setNoteError('Add a quick sentence or metric first.');
      return;
    }
    setNoteStatus('saving');
    setNoteError('');
    try {
      const res = await fetch('/api/audit/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: leadToken, note: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save note.');
      setBrief((prev) => (prev ? { ...prev, preCallNote: trimmed } : prev));
      setNoteStatus('saved');
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not save note right now.');
      setNoteStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pt-28 pb-24">
      <div className="container mx-auto px-6 max-w-3xl">
        {/* Confirmation Header */}
        <header className="mb-12 pb-10 border-b border-[#141413]/[0.09]">
          <div className="inline-flex items-center gap-2 text-xs text-emerald-800 font-medium mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-700 inline-block" />
            <span>Call Confirmed &middot; Check Your Calendar Invite</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif tracking-tight text-[#141413] leading-[1.08] mb-5">
            {firstName ? `You’re locked in, ${firstName}.` : 'You’re locked in.'}
          </h1>
          <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed">
            Your calendar invite is on the way. We&apos;ll spend the full 20 minutes diagnosing your sales process, CRM, and hiring roadmap. Here&apos;s how to get the most out of the call.
          </p>
        </header>

        {/* Personalized Executive Pre-Call Brief (when signed ?lead= token is present) */}
        {brief && (
          <section className="mb-10 bg-white rounded-xl border border-[#141413]/[0.12] p-7 sm:p-9 shadow-[0_2px_8px_rgba(20,20,19,0.04)] space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#141413]/[0.08]">
              <div>
                <div className="text-xs text-[#6b665e] font-medium mb-1">
                  Executive Pre-Call Brief
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] leading-tight">
                  Prepared for {brief.company || 'Your Team'}
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {brief.arr && (
                  <span className="px-2.5 py-1 rounded-md bg-[#141413] text-[#faf9f5] text-xs font-medium">
                    {brief.arr}
                  </span>
                )}
                {brief.primaryBottleneck && (
                  <span className="px-2.5 py-1 rounded-md bg-[#f0eee6] text-[#141413] text-xs">
                    {brief.primaryBottleneck}
                  </span>
                )}
              </div>
            </div>

            {brief.detectedStack.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[#6b665e] mr-1">
                  Public site signals{brief.domain ? ` (${brief.domain})` : ''}:
                </span>
                {brief.detectedStack.map((tool) => (
                  <span
                    key={tool}
                    className="px-2 py-0.5 rounded bg-[#faf9f5] border border-[#141413]/12 text-[#3d3a34] font-medium"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            )}

            {brief.hypotheses.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[#6b665e] uppercase tracking-wider">
                  Working hypotheses to pressure-test on our call
                </div>
                <ul className="space-y-2 text-sm text-[#3d3a34] leading-relaxed">
                  {brief.hypotheses.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] px-4 py-3"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {brief.recommendedCaseStudy && (
              <div className="rounded-lg bg-[#f0eee6]/70 border border-[#141413]/[0.09] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] uppercase tracking-wider text-[#6b665e] font-medium">
                    Closest Client Benchmark &middot; {brief.recommendedCaseStudy.company}
                  </div>
                  <div className="text-sm font-medium text-[#141413]">
                    {brief.recommendedCaseStudy.headline}
                  </div>
                  <p className="text-xs text-[#3d3a34]">
                    {brief.recommendedCaseStudy.reason}
                  </p>
                </div>
                <Link
                  href={`/case-studies/${brief.recommendedCaseStudy.slug}`}
                  className="shrink-0 inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413] text-xs font-medium text-[#141413] transition-colors"
                >
                  Read 2-Min Breakdown &rarr;
                </Link>
              </div>
            )}

            {/* 1-Line Micro-Commitment Pre-Call Input */}
            <form
              onSubmit={handleSavePreCallNote}
              className="pt-4 border-t border-[#141413]/[0.08] space-y-2.5"
            >
              <label
                htmlFor="pre-call-metric-input"
                className="block text-xs font-medium text-[#141413]"
              >
                Send Scott 1 metric or bottleneck you want fixed before we talk (optional)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="pre-call-metric-input"
                  type="text"
                  maxLength={500}
                  value={noteInput}
                  onChange={(e) => {
                    setNoteInput(e.target.value);
                    if (noteStatus === 'saved') setNoteStatus('idle');
                    if (noteError) setNoteError('');
                  }}
                  placeholder="e.g. Demo-to-close is stuck at 14% and Q3 forecast keeps slipping..."
                  className="flex-1 bg-[#faf9f5] border border-[#141413]/16 rounded-lg px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#6b665e] focus:outline-none focus:border-[#141413]"
                />
                <button
                  type="submit"
                  disabled={noteStatus === 'saving'}
                  className="shrink-0 px-4 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] disabled:opacity-50 text-[#faf9f5] text-xs font-medium transition-colors cursor-pointer"
                >
                  {noteStatus === 'saving'
                    ? 'Sending...'
                    : noteStatus === 'saved'
                    ? 'Update Note'
                    : 'Send to Scott'}
                </button>
              </div>
              {noteStatus === 'saved' && (
                <p className="text-xs text-emerald-800 font-medium">
                  ✓ Added straight to Scott&apos;s pre-call brief for {brief.company || 'your call'}.
                </p>
              )}
              {noteError && <p className="text-xs text-[#9f1239]">{noteError}</p>}
            </form>
          </section>
        )}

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
                  Ballpark figures are fine. We just want to know whether your bottleneck is top-of-funnel volume, discovery conversion, or deal slippage.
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
                  If we only fixed one thing in the next quarter (playbook, RevOps cleanup, or hiring your next Founding AE / VP), what moves the needle fastest?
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
