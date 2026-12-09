"use client";

import { useState } from "react";
import Link from "next/link";
import appearancesData from "@/data/podcast_appearances.json";
import { getOrCreateSessionId } from "@/lib/firstPartyAnalytics";

interface PodcastAppearance {
  title: string;
  show: string;
  guests?: string;
  audioUrl: string;
  imageUrl: string;
}

const ALL_APPEARANCES: PodcastAppearance[] = appearancesData as PodcastAppearance[];

const NOTABLE_GUESTS = [
  { name: "Sharon Lechter", desc: "Co-author of Rich Dad Poor Dad" },
  { name: "Mark Kerr", desc: "2x UFC Heavyweight Champion & subject of A24's The Smashing Machine" },
  { name: "Johnjay & Rich", desc: "Nationally syndicated iHeartMedia morning show hosts" },
  { name: "Chris Dottie", desc: "Managing Director & CEO, Hays Europe" },
  { name: "Mick Ebeling", desc: "Founder & CEO, Not Impossible Labs" },
  { name: "Billy Gibbons", desc: "Emmy-winning journalist & storyteller" },
];

export default function PodcastClient({
  currentPage = 1,
  pageSize = 24,
  totalReachPlus = "417.9K+",
}: {
  currentPage?: number;
  pageSize?: number;
  totalReachPlus?: string;
}) {
  const [formData, setFormData] = useState({ name: "", email: "", story: "", fax_number: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeEpisode, setActiveEpisode] = useState<PodcastAppearance | null>(null);

  const isSearching = Boolean(searchQuery.trim());
  const filteredAppearances = ALL_APPEARANCES.filter((item) => {
    if (!isSearching) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.show.toLowerCase().includes(q) ||
      (item.guests && item.guests.toLowerCase().includes(q))
    );
  });

  const totalPages = Math.max(1, Math.ceil(ALL_APPEARANCES.length / pageSize));
  const safePage = Math.min(totalPages, Math.max(1, currentPage));
  const startIdx = (safePage - 1) * pageSize;

  const displayedAppearances =
    isSearching || showAll
      ? filteredAppearances
      : ALL_APPEARANCES.slice(startIdx, startIdx + pageSize);

  const pageHref = (p: number) =>
    p <= 1 ? "/podcast#guest-appearances" : `/podcast?page=${p}#guest-appearances`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "podcast_pitch",
          ...formData,
          sessionId: getOrCreateSessionId(),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setIsSuccess(true);
      setFormData({ name: "", email: "", story: "", fax_number: "" });
    } catch {
      setSubmitError("Unable to submit right now. Please try again or email scott@scottleeseconsulting.com.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pb-24">
      {/* Architectural Hero */}
      <section className="pt-32 pb-16 md:pt-44 md:pb-24 px-6 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-5">
          2 Flagship Shows &middot; 100 Guest Appearances
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          Podcasts &amp; conversations.
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] mb-10 max-w-2xl mx-auto leading-relaxed">
          Co-host of <span className="text-[#141413] font-medium">What&apos;s Your Story?</span> and{" "}
          <span className="text-[#141413] font-medium">The Surf &amp; Sales Podcast</span>—plus 100 guest appearances across top sales and leadership shows.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#shows-hosted"
            className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors"
          >
            Listen to Flagship Shows
          </a>
          <a
            href="#guest-appearances"
            className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
          >
            Browse 100 guest episodes &rarr;
          </a>
        </div>
      </section>

      {/* Two Flagship Shows */}
      <section id="shows-hosted" className="py-20 px-6 border-t border-[#141413]/[0.09] bg-[#f5f4ed] scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12">
            <p className="text-sm text-[#6b665e] mb-2">Shows Scott hosts</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
              Two flagship shows.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-7 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div>
                <div className="text-xs text-[#6b665e] mb-2">
                  Co-hosted with Mike Lindstrom
                </div>
                <h3 className="text-3xl font-serif text-[#141413] mb-3">
                  What&apos;s Your Story?
                </h3>
                <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
                  Unfiltered conversations with extraordinary people—from Sharon Lechter and UFC legend Mark Kerr to Johnjay &amp; Rich, Chris Dottie, and Mick Ebeling.
                </p>
                <div className="mb-6 rounded-lg overflow-hidden">
                  <iframe
                    title="What's Your Story? on Spotify"
                    style={{ borderRadius: "8px" }}
                    src="https://open.spotify.com/embed/show/2UoZ6QQ8w2SKImRgoMPzwW"
                    width="100%"
                    height="352"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#141413]/[0.07] text-sm">
                <a
                  href="https://whatsyourstorypod.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#141413] hover:opacity-70 transition-opacity"
                >
                  whatsyourstorypod.com &rarr;
                </a>
                <a href="#sponsor" className="text-[#6b665e] hover:text-[#141413] transition-colors">
                  Sponsor show
                </a>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-7 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div>
                <div className="text-xs text-[#6b665e] mb-2">
                  Co-hosted with Richard Harris &middot; 300+ episodes
                </div>
                <h3 className="text-3xl font-serif text-[#141413] mb-3">
                  The Surf &amp; Sales Podcast
                </h3>
                <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
                  Straight-talk B2B sales, pipeline, objection handling, and revenue leadership conversations for AEs, VPs of Sales, and founders.
                </p>
                <div className="mb-6 rounded-lg overflow-hidden">
                  <iframe
                    title="Surf and Sales Podcast on Spotify"
                    style={{ borderRadius: "8px" }}
                    src="https://open.spotify.com/embed/show/5oJ9GkVkCiZEQEqCCRpVV4?utm_source=generator"
                    width="100%"
                    height="352"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#141413]/[0.07] text-sm">
                <Link href="/events" className="font-medium text-[#141413] hover:opacity-70 transition-opacity">
                  Explore Surf &amp; Sales Summit &rarr;
                </Link>
                <a href="#sponsor" className="text-[#6b665e] hover:text-[#141413] transition-colors">
                  Sponsor show
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Notable Guests */}
      <section className="py-20 px-6 max-w-5xl mx-auto border-t border-[#141413]/[0.09]">
        <div className="mb-10">
          <p className="text-sm text-[#6b665e] mb-2">What&apos;s Your Story? highlights</p>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
            Notable guests.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {NOTABLE_GUESTS.map((guest) => (
            <div
              key={guest.name}
              className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <h3 className="text-xl font-serif text-[#141413] mb-1.5">{guest.name}</h3>
              <p className="text-xs text-[#3d3a34] leading-relaxed">{guest.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 100 Guest Appearances */}
      <section id="guest-appearances" className="py-20 px-6 border-t border-[#141413]/[0.09] scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-sm text-[#6b665e] mb-2">
                {ALL_APPEARANCES.length} episodes
                {!isSearching && !showAll ? ` · Page ${safePage} of ${totalPages}` : ""}
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
                Guest appearances.
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowAll(false);
                }}
                placeholder="Search episodes, shows, or guests..."
                className="w-full sm:w-72 px-4 py-2.5 rounded-lg text-sm bg-white border border-[#141413]/15 text-[#141413] placeholder:text-[#141413]/35 focus:outline-none focus:border-[#141413]"
              />
              {!isSearching && (
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="shrink-0 px-4 py-2.5 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-xs font-medium text-[#141413] transition-colors cursor-pointer"
                >
                  {showAll ? "Paginated view" : `Show all ${ALL_APPEARANCES.length}`}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedAppearances.map((ep, idx) => {
              const isPlaying = activeEpisode?.audioUrl === ep.audioUrl && activeEpisode?.title === ep.title;
              return (
                <div
                  key={`${ep.show}-${idx}`}
                  className={`rounded-lg border p-5 flex items-start gap-4 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
                    isPlaying
                      ? "bg-[#f0eee6] border-[#141413]/25"
                      : "bg-white border-[#141413]/[0.09] hover:border-[#141413]/25"
                  }`}
                >
                  {ep.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ep.imageUrl}
                      alt={ep.show}
                      loading="lazy"
                      className="w-14 h-14 rounded-md object-cover ring-1 ring-[#141413]/[0.09] shrink-0"
                    />
                  )}
                  <div className="flex flex-col justify-between h-full w-full min-w-0">
                    <div>
                      <div className="text-xs text-[#6b665e] mb-1 truncate">{ep.show}</div>
                      <h3 className="text-base font-serif text-[#141413] leading-snug mb-2">
                        {ep.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-4 pt-2 border-t border-[#141413]/[0.07] text-xs">
                      <button
                        type="button"
                        onClick={() => setActiveEpisode(ep)}
                        className="font-medium text-[#141413] hover:opacity-70 transition-opacity cursor-pointer"
                      >
                        {isPlaying ? "● Playing" : "▶ Play"}
                      </button>
                      <a
                        href={ep.audioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#6b665e] hover:text-[#141413] transition-colors ml-auto"
                      >
                        Audio ↗
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {!isSearching && !showAll && totalPages > 1 && (
            <nav
              aria-label="Guest Appearances Pagination"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              {safePage > 1 && (
                <Link
                  href={pageHref(safePage - 1)}
                  rel="prev"
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] transition-colors"
                >
                  &larr; Previous
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => {
                const active = p === safePage;
                return (
                  <Link
                    key={p}
                    href={pageHref(p)}
                    aria-current={active ? "page" : undefined}
                    className={`w-9 h-9 rounded-lg text-xs font-medium inline-flex items-center justify-center border transition-colors ${
                      active
                        ? "bg-[#141413] text-[#faf9f5] border-[#141413]"
                        : "bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/35 hover:text-[#141413]"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
              {safePage < totalPages && (
                <Link
                  href={pageHref(safePage + 1)}
                  rel="next"
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] transition-colors"
                >
                  Next &rarr;
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      {/* Sponsor + Guest Pitch */}
      <section id="sponsor" className="py-20 px-6 border-t border-[#141413]/[0.09] scroll-mt-20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-7 sm:p-8">
            <p className="text-xs text-[#6b665e] mb-2">Podcast sponsorships</p>
            <h2 className="text-3xl font-serif text-[#141413] mb-3">
              Sponsor the shows.
            </h2>
            <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
              Reach founders, CROs, and business leaders across What&apos;s Your Story? and The Surf &amp; Sales Podcast.
            </p>
            <ul className="space-y-3 text-sm text-[#3d3a34] mb-8">
              <li>✓ Host-read pre-roll &amp; mid-roll integrations</li>
              <li>✓ Logo placement &amp; show-note links</li>
              <li>✓ Short-form video clips across {totalReachPlus} reach</li>
              <li>✓ Executive interview or roundtable slot</li>
            </ul>
            <a
              href="mailto:scott@scottleeseconsulting.com?subject=Podcast%20Sponsorship%20Inquiry"
              className="inline-block px-6 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] text-sm font-medium transition-colors"
            >
              Request Sponsor Kit
            </a>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-[#141413]/[0.09] bg-white p-7 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <p className="text-xs text-[#6b665e] mb-2">Guest &amp; booking desk</p>
            <h2 className="text-3xl font-serif text-[#141413] mb-2">
              Book Scott as a guest—or pitch your story.
            </h2>
            <p className="text-sm text-[#3d3a34] mb-7">
              Want Scott on your podcast, or have a remarkable story for What&apos;s Your Story?
            </p>

            {isSuccess ? (
              <div className="text-center py-8">
                <h3 className="text-2xl font-serif mb-2 text-[#141413]">Pitch received</h3>
                <p className="text-sm text-[#3d3a34] mb-6">
                  We&apos;ll review your note and reach out if it&apos;s a fit.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSuccess(false)}
                  className="text-sm font-medium text-[#141413] underline underline-offset-4 cursor-pointer"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="block text-xs font-medium text-[#3d3a34] mb-2">Name *</label>
                    <input
                      type="text"
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs font-medium text-[#3d3a34] mb-2">Email *</label>
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="story" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Your Podcast / Your Story *
                  </label>
                  <textarea
                    id="story"
                    rows={3}
                    value={formData.story}
                    onChange={(e) => setFormData({ ...formData, story: e.target.value })}
                    required
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="podcast_fax">Fax</label>
                  <input
                    id="podcast_fax"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.fax_number}
                    onChange={(e) => setFormData({ ...formData, fax_number: e.target.value })}
                  />
                </div>
                {submitError && <p className="text-xs text-[#9f1239]">{submitError}</p>}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-[#141413] text-[#faf9f5] py-3.5 text-sm font-medium hover:bg-[#2c2b28] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Sending..." : "Submit Inquiry →"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Sticky Bottom In-Page Audio Player */}
      {activeEpisode && (
        <div className="fixed bottom-4 left-4 right-4 z-50 max-w-5xl mx-auto rounded-xl bg-[#141413] text-[#faf9f5] border border-white/15 shadow-2xl px-4 md:px-6 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {activeEpisode.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeEpisode.imageUrl}
                  alt={activeEpisode.show}
                  className="w-11 h-11 rounded-md object-cover shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="text-xs text-white/60 truncate">
                  {activeEpisode.show}
                </div>
                <div className="text-sm font-serif text-white truncate">
                  {activeEpisode.title}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <audio
                key={activeEpisode.audioUrl}
                src={activeEpisode.audioUrl}
                controls
                autoPlay
                className="h-9 w-full md:w-72"
              />
              <a
                href={activeEpisode.audioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs text-white/75 hover:text-white rounded-md border border-white/20 px-3 py-1.5"
              >
                Open ↗
              </a>
              <button
                type="button"
                onClick={() => setActiveEpisode(null)}
                className="shrink-0 text-xs text-white/60 hover:text-white px-2 py-1 rounded-md hover:bg-white/10 cursor-pointer"
                title="Close Player"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
