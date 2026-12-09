"use client";

import { useState } from "react";
import Image from "next/image";
import { getOrCreateSessionId } from "@/lib/firstPartyAnalytics";
import { useLiveSocialReach } from "@/hooks/useLiveSocialReach";

const PORTFOLIO_CHAPTERS = [
  { slide: 1, label: "Cover" },
  { slide: 3, label: "Introduction" },
  { slide: 4, label: "Track Record" },
  { slide: 5, label: "Keynotes" },
  { slide: 6, label: "Past Stages" },
  { slide: 7, label: "Video I", isVideo: true },
  { slide: 8, label: "Video II", isVideo: true },
  { slide: 9, label: "Video III", isVideo: true },
  { slide: 10, label: "Video IV", isVideo: true },
  { slide: 12, label: "Booking Info" },
];

const PAST_STAGES = [
  { name: "Salesforce Dreamforce", badge: "2x Keynote" },
  { name: "Google", badge: "Enterprise GTM" },
  { name: "HubSpot", badge: "Revenue Leadership" },
  { name: "IBM", badge: "Global Sales Org" },
  { name: "Rainmaker", badge: "Featured Speaker" },
  { name: "Surf & Sales Summit", badge: "Founder & Host" },
  { name: "50+ High-Growth SKOs", badge: "Series A to Public" },
];

const KEYNOTE_TOPICS = [
  {
    num: "01",
    title: "Building Scalable Sales Teams from Scratch",
    desc: "How to move from founder-led chaos to repeatable consistency—hiring, process, and accountability from hire #1 to #50.",
    audience: "CROs, VPs of Sales & scaling revenue orgs",
  },
  {
    num: "02",
    title: "Resilience & Mental Toughness in Sales",
    desc: "From 4 years in hospitals and 9 surgeries to 6x sales leader. An unfiltered talk on pressure, burnout, and turning adversity into an edge.",
    audience: "Frontline reps & full SKO audiences",
  },
  {
    num: "03",
    title: "Go-To-Network: The Modern Sales Motion",
    desc: "Why cold outbound alone is broken—and how to build trust-based, community-led, and network-driven pipeline that converts.",
    audience: "GTM teams & enterprise sellers",
  },
  {
    num: "04",
    title: "From Zero to $25M ARR",
    desc: "The real playbook for scaling early-stage startups through their hardest inflection points—graduating from founder-led sales and installing an operating rhythm that lasts.",
    audience: "Founders, CEOs, boards & VC summits",
  },
];

export default function SpeakingPage() {
  const social = useLiveSocialReach();
  const [activeSlide, setActiveSlide] = useState<number>(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    organization: "",
    eventType: "",
    audienceSize: "",
    eventDate: "",
    budgetRange: "",
    details: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          sessionId: getOrCreateSessionId(),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setIsSuccess(true);
      setFormData({
        name: "",
        email: "",
        organization: "",
        eventType: "",
        audienceSize: "",
        eventDate: "",
        budgetRange: "",
        details: "",
      });
    } catch {
      setSubmitError("Unable to submit right now. Please try again or email scott@scottleeseconsulting.com.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeChapter = PORTFOLIO_CHAPTERS.find((c) => c.slide === activeSlide) || PORTFOLIO_CHAPTERS[0];

  return (
    <main className="min-h-screen bg-[#faf9f5] text-[#141413]">
      {/* Architectural Hero */}
      <section data-track-section="speaking_hero" className="pt-32 pb-16 md:pt-44 md:pb-20 px-6 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-5">
          Keynotes &middot; SKOs &middot; Executive Workshops
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          Book Scott to speak.
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] mb-10 max-w-2xl mx-auto leading-relaxed">
          Not just a speaker. A 6x VP of Sales who has lived in the trenches—and knows how to move a room.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <button
            type="button"
            data-track-cta="speaking_request_booking"
            onClick={() => document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" })}
            className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors cursor-pointer"
          >
            Request Booking
          </button>
          <button
            type="button"
            data-track-cta="speaking_explore_portfolio"
            onClick={() => document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" })}
            className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors cursor-pointer"
          >
            Explore speaker portfolio &darr;
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-y border-[#141413]/[0.09]">
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">200+</div>
            <div className="text-xs text-[#6b665e] mt-1">Companies advised</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">15</div>
            <div className="text-xs text-[#6b665e] mt-1">Exits &amp; 12 unicorns</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">3</div>
            <div className="text-xs text-[#6b665e] mt-1">Bestselling books</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">{social.totalPlus}</div>
            <div className="text-xs text-[#6b665e] mt-1">Social reach</div>
          </div>
        </div>
      </section>

      {/* Past Stages */}
      <section data-track-section="speaking_stages" className="py-20 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-14">
          <div className="lg:col-span-7">
            <p className="text-sm text-[#6b665e] mb-2">Past stages</p>
            <h2 className="text-3xl md:text-4xl font-serif tracking-tight text-[#141413] mb-5 leading-tight">
              Tested on the world&apos;s biggest revenue stages.
            </h2>
            <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed mb-5">
              From <strong className="font-medium text-[#141413]">Salesforce Dreamforce (2x)</strong> to{' '}
              <strong className="font-medium text-[#141413]">Google, HubSpot, IBM, Rainmaker</strong>, and dozens of high-growth SKOs, teams bring Scott in when they want real operational command rather than surface-level motivation.
            </p>
            <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed">
              A 6x VP of Sales, 5x Founder, bestselling author, and survivor of a 4-year illness and 9 surgeries—bringing candor, grit, and practical frameworks to every room.
            </p>
            <p className="text-xs sm:text-sm text-[#6b665e] mt-4">
              Published contributor on{' '}
              <a
                href="https://www.salesforce.com/blog/author/scott-leese/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#141413] underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413] transition-colors"
              >
                Salesforce
              </a>{' '}
              and{' '}
              <a
                href="https://www.gong.io/author/scott-leese"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#141413] underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413] transition-colors"
              >
                Gong
              </a>
              .
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-[#191919] ring-1 ring-[#141413]/[0.09]">
              <Image
                src="/speaking/slide11-stage1.jpg"
                alt="Scott Leese delivering a live executive workshop"
                fill
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-[#191919] ring-1 ring-[#141413]/[0.09]">
              <Image
                src="/speaking/slide6-salesforce.png"
                alt="Scott Leese Salesforce Dreamforce speaker"
                fill
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-8 border-t border-[#141413]/[0.09]">
          {PAST_STAGES.map((stage) => (
            <div
              key={stage.name}
              className="px-3.5 py-2 rounded-md bg-white border border-[#141413]/[0.09] text-xs flex items-center gap-2"
            >
              <span className="font-medium text-[#141413]">{stage.name}</span>
              <span className="text-[#6b665e]">&middot; {stage.badge}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Keynote Topics */}
      <section data-track-section="speaking_topics" className="py-20 md:py-24 px-6 border-t border-[#141413]/[0.09] max-w-5xl mx-auto">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[#6b665e] mb-2">Signature talks</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
              Keynote topics
            </h2>
          </div>
          <p className="text-sm text-[#6b665e] max-w-sm">
            Every keynote and workshop is tailored to your ARR stage, team makeup, and quarterly targets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {KEYNOTE_TOPICS.map((topic) => (
            <div
              key={topic.num}
              className="bg-white rounded-lg border border-[#141413]/[0.09] p-7 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div>
                <div className="text-xs text-[#6b665e] mb-3">{topic.num}</div>
                <h3 className="text-2xl font-serif text-[#141413] mb-3">{topic.title}</h3>
                <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
                  {topic.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-[#141413]/[0.07] text-xs text-[#6b665e]">
                Best for: {topic.audience}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Speaker Portfolio Deck */}
      <section id="portfolio" data-track-section="speaking_portfolio" className="py-20 md:py-24 px-6 border-t border-[#141413]/[0.09] bg-[#f5f4ed] scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-sm text-[#6b665e] mb-2">Interactive speaker kit</p>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
                Speaker portfolio &amp; video reels.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-track-cta="speaking_watch_reels"
                onClick={() => setActiveSlide(7)}
                className="px-4 py-2.5 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium hover:bg-[#2c2b28] transition-colors cursor-pointer"
              >
                ▶ Watch video testimonials
              </button>
              <a
                href="https://www.canva.com/design/DAGqnG0SYdE/cizSvUCNXW-BMAc5EF1RzA/view"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 text-[#141413] text-xs font-medium transition-colors"
              >
                Open fullscreen ↗
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            {PORTFOLIO_CHAPTERS.map((chap) => {
              const isActive = activeSlide === chap.slide;
              return (
                <button
                  key={chap.slide}
                  type="button"
                  onClick={() => setActiveSlide(chap.slide)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#141413] text-[#faf9f5] border-[#141413]"
                      : "bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/35 hover:text-[#141413]"
                  }`}
                >
                  {chap.isVideo ? `▶ ${chap.label}` : chap.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#141413]/12 bg-[#141413] shadow-md overflow-hidden">
            <div className="px-5 py-3.5 bg-[#141413] border-b border-white/10 flex flex-wrap items-center justify-between gap-4 text-white/80">
              <span className="text-xs font-medium text-white/90">
                Slide {activeSlide} of 12 &middot; {activeChapter.label}
              </span>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev > 1 ? prev - 1 : 12))}
                  className="px-3 py-1 rounded-md border border-white/20 hover:border-white/60 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  &larr; Prev
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev < 12 ? prev + 1 : 1))}
                  className="px-3 py-1 rounded-md border border-white/20 hover:border-white/60 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  Next &rarr;
                </button>
              </div>
            </div>

            <div className="relative w-full aspect-[16/9] bg-[#191919]">
              <iframe
                key={activeSlide}
                src={`https://www.canva.com/design/DAGqnG0SYdE/cizSvUCNXW-BMAc5EF1RzA/view?embed#${activeSlide}`}
                title="Scott Leese Official Speaker Portfolio & Video Testimonials"
                className="absolute inset-0 w-full h-full border-0"
                allow="fullscreen; autoplay"
                allowFullScreen
                loading="lazy"
              />
            </div>

            <div className="px-5 py-3.5 bg-white border-t border-[#141413]/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6b665e]">
              <span>Click inside slides 7–10 to play unedited client video testimonials.</span>
              <span className="shrink-0">Direct desk: katie@scottleeseconsulting.com</span>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section id="booking" data-track-section="speaking_booking_form" className="py-20 md:py-24 px-6 max-w-3xl mx-auto scroll-mt-20">
        <div className="text-center mb-10">
          <p className="text-sm text-[#6b665e] mb-2">Inquire</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight mb-3 text-[#141413]">
            Request a booking.
          </h2>
          <p className="text-base text-[#3d3a34]">
            Available for keynotes, SKOs, workshops, and executive offsites.
          </p>
        </div>

        <div className="p-7 md:p-10 rounded-xl border border-[#141413]/[0.09] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {isSuccess ? (
            <div className="text-center py-10">
              <h3 className="text-3xl font-serif mb-3 text-[#141413]">Request submitted</h3>
              <p className="text-[#3d3a34] mb-8">
                We&apos;ll be in touch shortly to discuss dates and format.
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
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="organization" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Organization Name *
                  </label>
                  <input
                    type="text"
                    id="organization"
                    name="organization"
                    required
                    value={formData.organization}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="eventDate" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Event Date
                  </label>
                  <input
                    type="date"
                    id="eventDate"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="eventType" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Event Type
                  </label>
                  <select
                    id="eventType"
                    name="eventType"
                    value={formData.eventType}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  >
                    <option value="">Select...</option>
                    <option value="SKO">SKO</option>
                    <option value="Conference">Conference</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Corporate Training">Corporate Training</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="audienceSize" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Audience Size
                  </label>
                  <select
                    id="audienceSize"
                    name="audienceSize"
                    value={formData.audienceSize}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  >
                    <option value="">Select...</option>
                    <option value="Under 50">Under 50</option>
                    <option value="50-200">50–200</option>
                    <option value="200-500">200–500</option>
                    <option value="500+">500+</option>
                    <option value="Virtual">Virtual</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="budgetRange" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Budget Range
                  </label>
                  <select
                    id="budgetRange"
                    name="budgetRange"
                    value={formData.budgetRange}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  >
                    <option value="">Select...</option>
                    <option value="Under $10K">Under $10K</option>
                    <option value="$10K - $25K">$10K – $25K</option>
                    <option value="$25K - $50K">$25K – $50K</option>
                    <option value="$50K+">$50K+</option>
                    <option value="Not sure">Not sure</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="details" className="block text-xs font-medium text-[#3d3a34] mb-2">
                  Additional Details
                </label>
                <textarea
                  id="details"
                  name="details"
                  rows={4}
                  value={formData.details}
                  onChange={handleChange}
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                />
              </div>

              {submitError && <p className="text-xs text-[#9f1239]">{submitError}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-[#141413] text-[#faf9f5] py-3.5 font-medium hover:bg-[#2c2b28] transition-colors disabled:opacity-50 text-sm cursor-pointer"
              >
                {isSubmitting ? "Sending..." : "Submit Booking Request →"}
              </button>
            </form>
          )}
        </div>

        <p className="mt-8 text-center text-[#6b665e] text-sm">
          Direct speaker inquiries:{" "}
          <a href="mailto:katie@scottleeseconsulting.com" className="text-[#141413] underline underline-offset-4">
            katie@scottleeseconsulting.com
          </a>{" "}
          or{" "}
          <a href="mailto:scott@scottleeseconsulting.com" className="text-[#141413] underline underline-offset-4">
            scott@scottleeseconsulting.com
          </a>
        </p>
      </section>
    </main>
  );
}
