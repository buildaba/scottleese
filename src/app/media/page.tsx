"use client";

import { useState } from "react";
import LogoTicker from "@/components/LogoTicker";
import { getOrCreateSessionId } from "@/lib/firstPartyAnalytics";

const CHANNELS = [
  { name: "Instagram", handle: "@thescottleese", stat: "227K", label: "Followers", href: "https://www.instagram.com/thescottleese", external: true },
  { name: "LinkedIn", handle: "linkedin.com/in/scottleese", stat: "136K", label: "Followers", href: "https://www.linkedin.com/in/scottleese/", external: true },
  { name: "TikTok", handle: "@therealscottleese", stat: "31K", label: "Followers", href: "https://www.tiktok.com/@therealscottleese", external: true },
  { name: "X", handle: "@thescottleese", stat: "7.6K", label: "Followers", href: "https://x.com/thescottleese", external: true },
  { name: "Newsletter", handle: "The Leese Effect", stat: "4.5K", label: "Subscribers · 20% open", href: "/newsletter", external: false },
  { name: "YouTube", handle: "@thescottleese", stat: "2.4K", label: "Subscribers", href: "https://www.youtube.com/@thescottleese", external: true },
];

export default function MediaPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    packageInterest: "",
    budgetRange: "",
    message: "",
    fax_number: "",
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
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          sessionId: getOrCreateSessionId(),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setIsSuccess(true);
      setFormData({ name: "", email: "", company: "", packageInterest: "", budgetRange: "", message: "", fax_number: "" });
    } catch {
      setSubmitError("Unable to submit right now. Please try again or email scott@scottleeseconsulting.com.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#faf9f5] text-[#141413]">
      {/* Architectural Hero */}
      <section data-track-section="media_hero" className="pt-32 pb-16 md:pt-44 md:pb-24 px-6 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-5">
          Media Kit &middot; Creator &amp; Brand Partnerships
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          Build something your buyers actually watch.
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] mb-10 max-w-2xl mx-auto leading-relaxed">
          406.5K+ followers and subscribers across six channels—including 227K on Instagram and 136K on LinkedIn, reaching founders, CROs, VPs of Sales, and VCs.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            data-track-cta="media_view_packages"
            onClick={() => document.getElementById("packages")?.scrollIntoView({ behavior: "smooth" })}
            className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors cursor-pointer"
          >
            View Sponsorship Packages
          </button>
          <a
            href="/Scott_Leese_Media_Kit_2026.pdf"
            download="Scott_Leese_Media_Kit_2026.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
          >
            Download 2026 Media Kit (PDF) &darr;
          </a>
        </div>
      </section>

      {/* Audience Breakdown */}
      <section data-track-section="media_audience" className="py-20 px-6 max-w-5xl mx-auto border-t border-[#141413]/[0.09]">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[#6b665e] mb-2">Audience breakdown</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
              406.5K+ total reach.
            </h2>
          </div>
          <p className="text-sm text-[#6b665e]">
            8.7M views on top Instagram Reel &middot; 6.8M on second
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          {CHANNELS.map((ch) => (
            <a
              key={ch.name}
              href={ch.href}
              target={ch.external ? "_blank" : undefined}
              rel={ch.external ? "noopener noreferrer" : undefined}
              className="bg-white rounded-lg border border-[#141413]/[0.09] hover:border-[#141413]/25 transition-colors p-6 flex flex-col justify-between group shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div className="mb-7">
                <div className="text-xs text-[#6b665e] flex items-center justify-between mb-1">
                  <span>{ch.name}</span>
                  <span className="text-[#6b665e] group-hover:text-[#141413] transition-colors">
                    {ch.external ? "↗" : "→"}
                  </span>
                </div>
                <div className="text-sm font-medium text-[#141413]">{ch.handle}</div>
              </div>
              <div>
                <div className="text-4xl sm:text-5xl font-serif tracking-tight text-[#141413] mb-1">
                  {ch.stat}
                </div>
                <div className="text-xs text-[#6b665e]">{ch.label}</div>
              </div>
            </a>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#141413] text-[#faf9f5] p-9 text-center">
            <div className="text-5xl sm:text-6xl font-serif tracking-tight mb-2">8.7M</div>
            <div className="text-sm text-white/70">Views on top Instagram Reel</div>
          </div>
          <div className="rounded-xl bg-[#141413] text-[#faf9f5] p-9 text-center">
            <div className="text-5xl sm:text-6xl font-serif tracking-tight mb-2">6.8M</div>
            <div className="text-sm text-white/70">Views on second Instagram Reel</div>
          </div>
        </div>
      </section>

      {/* Brand Partners */}
      <div className="border-t border-[#141413]/[0.09]">
        <LogoTicker
          label="Brand partners — product integrated into the story, never a dry ad read"
          companies={[
            "Apollo.io",
            "Nooks",
            "Rox",
            "Lavender",
            "Gong",
            "Deel",
            "Orum",
            "Sendoso",
            "Clay",
          ]}
        />
      </div>

      {/* Sponsorship Packages */}
      <section id="packages" data-track-section="media_packages" className="py-20 md:py-24 px-6 max-w-5xl mx-auto border-t border-[#141413]/[0.09] scroll-mt-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm text-[#6b665e] mb-2">2026 rate card</p>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] mb-3">
            Sponsorship packages.
          </h2>
          <p className="text-base text-[#3d3a34]">
            Every partnership is written and delivered in Scott&apos;s own voice with organic story integration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-2">Instagram</div>
            <h3 className="text-2xl font-serif text-[#141413] mb-2">Instagram Reel</h3>
            <p className="text-[#3d3a34] text-sm mb-7 flex-grow">
              One sponsored Reel—product integrated into the story, not a read ad.
            </p>
            <div className="text-xs text-[#6b665e] mb-1">Starting at</div>
            <div className="text-3xl font-serif text-[#141413] mb-5">$6,000</div>
            <a
              href="#contact"
              className="block w-full py-2.5 px-4 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-center text-sm font-medium text-[#141413] transition-colors"
            >
              Inquire
            </a>
          </div>

          <div className="bg-[#141413] text-[#faf9f5] rounded-xl p-6 sm:p-7 flex flex-col shadow-md">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-white/60">Campaign</span>
              <span className="px-2 py-0.5 rounded-md bg-white/15 text-[11px] font-medium text-white">
                Popular
              </span>
            </div>
            <h3 className="text-2xl font-serif text-white mb-2">3 Reel Series</h3>
            <p className="text-white/75 text-sm mb-7 flex-grow">
              Three sponsored Reels across a campaign window for compounding recall.
            </p>
            <div className="text-xs text-white/55 mb-1">Starting at</div>
            <div className="text-3xl font-serif text-white mb-5">$15,000</div>
            <a
              href="#contact"
              className="block w-full py-2.5 px-4 rounded-lg bg-[#faf9f5] text-[#141413] hover:bg-white text-center text-sm font-medium transition-colors"
            >
              Inquire
            </a>
          </div>

          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-2">LinkedIn (136K)</div>
            <h3 className="text-2xl font-serif text-[#141413] mb-2">LinkedIn Post</h3>
            <p className="text-[#3d3a34] text-sm mb-7 flex-grow">
              One sponsored text or carousel post written in Scott&apos;s voice for B2B buyers.
            </p>
            <div className="text-xs text-[#6b665e] mb-1">Starting at</div>
            <div className="text-3xl font-serif text-[#141413] mb-5">$3,000</div>
            <a
              href="#contact"
              className="block w-full py-2.5 px-4 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-center text-sm font-medium text-[#141413] transition-colors"
            >
              Inquire
            </a>
          </div>

          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-2">TikTok (31K)</div>
            <h3 className="text-2xl font-serif text-[#141413] mb-2">TikTok Video</h3>
            <p className="text-[#3d3a34] text-sm mb-7 flex-grow">
              One short-form video integrated naturally into Scott&apos;s TikTok feed.
            </p>
            <div className="text-xs text-[#6b665e] mb-1">Starting at</div>
            <div className="text-3xl font-serif text-[#141413] mb-5">$1,000</div>
            <a
              href="#contact"
              className="block w-full py-2.5 px-4 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-center text-sm font-medium text-[#141413] transition-colors"
            >
              Inquire
            </a>
          </div>
        </div>

        {/* Add-Ons & Annual Partner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-xl border border-[#141413]/[0.09] bg-white p-7 sm:p-8 flex flex-col justify-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <p className="text-xs text-[#6b665e] mb-1">Extensions</p>
            <h3 className="text-2xl font-serif text-[#141413] mb-6">Package add-ons</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-[#141413]/[0.07] pb-4">
                <div>
                  <div className="font-medium text-sm text-[#141413]">The Leese Effect Newsletter</div>
                  <div className="text-xs text-[#6b665e]">One ad slot in the weekly send (4.5K subs)</div>
                </div>
                <span className="font-serif text-xl text-[#141413] shrink-0 ml-4">$250 / ad</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#141413]/[0.07] pb-4">
                <div>
                  <div className="font-medium text-sm text-[#141413]">X Thread or YouTube Integration</div>
                  <div className="text-xs text-[#6b665e]">Add-on across @thescottleese X or YouTube</div>
                </div>
                <span className="font-serif text-xl text-[#141413] shrink-0 ml-4">$750</span>
              </div>
              <p className="text-xs text-[#6b665e] pt-1">
                Speaking and SKO keynotes are quoted separately on the Speaking page.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#6b665e] mb-2">Category exclusivity available</p>
              <h3 className="text-3xl font-serif text-[#141413] mb-3">Annual Brand Partner</h3>
              <p className="text-sm text-[#3d3a34] mb-6 leading-relaxed">
                Year-long omnichannel partnership across Instagram, LinkedIn, TikTok, and The Leese Effect—just like Apollo, Nooks, and Rox.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-6 border-t border-[#141413]/[0.09]">
              <div>
                <div className="text-xs text-[#6b665e]">Starting at</div>
                <div className="text-3xl font-serif text-[#141413]">
                  $25,000 <span className="text-xs font-sans text-[#6b665e]">annualized</span>
                </div>
              </div>
              <a
                href="#contact"
                className="px-6 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] font-medium text-sm transition-colors text-center"
              >
                Become a Partner
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" data-track-section="media_contact_form" className="py-20 md:py-24 px-6 max-w-3xl mx-auto border-t border-[#141413]/[0.09] scroll-mt-20">
        <div className="text-center mb-10">
          <p className="text-sm text-[#6b665e] mb-2">Partnerships</p>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight mb-3 text-[#141413]">
            Work with Scott.
          </h2>
          <p className="text-base text-[#3d3a34]">
            Lock in your campaign window or request a custom Surf &amp; Sales + Creator bundle.
          </p>
        </div>

        <div className="p-7 md:p-10 rounded-xl border border-[#141413]/[0.09] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {isSuccess ? (
            <div className="text-center py-10">
              <h3 className="text-3xl font-serif mb-3 text-[#141413]">Partnership inquiry received</h3>
              <p className="text-sm text-[#3d3a34] mb-7">
                We&apos;ll review your campaign goals and get back to you within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => setIsSuccess(false)}
                className="text-sm font-medium text-[#141413] underline underline-offset-4 cursor-pointer"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="block text-xs font-medium text-[#3d3a34] mb-2">Name *</label>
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
                  <label htmlFor="email" className="block text-xs font-medium text-[#3d3a34] mb-2">Email *</label>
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="company" className="block text-xs font-medium text-[#3d3a34] mb-2">Brand / Company *</label>
                  <input
                    type="text"
                    id="company"
                    name="company"
                    required
                    value={formData.company}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="packageInterest" className="block text-xs font-medium text-[#3d3a34] mb-2">Package</label>
                  <select
                    id="packageInterest"
                    name="packageInterest"
                    value={formData.packageInterest}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  >
                    <option value="">Select package...</option>
                    <option value="Annual Brand Partner ($25K)">Annual Brand Partner ($25K)</option>
                    <option value="3 Reel Series ($15K)">3 Reel Series ($15K)</option>
                    <option value="Single IG Reel ($6K)">Single IG Reel ($6K)</option>
                    <option value="LinkedIn Post ($3K)">LinkedIn Post ($3K)</option>
                    <option value="TikTok Video ($1K)">TikTok Video ($1K)</option>
                    <option value="Creator + Surf & Sales Bundle">Creator + Surf &amp; Sales Bundle</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="budgetRange" className="block text-xs font-medium text-[#3d3a34] mb-2">Budget Range</label>
                  <select
                    id="budgetRange"
                    name="budgetRange"
                    value={formData.budgetRange}
                    onChange={handleChange}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                  >
                    <option value="">Select budget...</option>
                    <option value="$3K - $6K">$3K – $6K</option>
                    <option value="$10K - $15K">$10K – $15K</option>
                    <option value="$25K Annual Partner">$25K+ Annual Partner</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-medium text-[#3d3a34] mb-2">Campaign Details *</label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your product, target launch window, and goals..."
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413] transition-colors"
                />
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="media_fax">Fax</label>
                <input
                  id="media_fax"
                  name="fax_number"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.fax_number}
                  onChange={handleChange}
                />
              </div>

              {submitError && <p className="text-xs text-[#9f1239]">{submitError}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-[#141413] text-[#faf9f5] py-3.5 font-medium text-sm hover:bg-[#2c2b28] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "Sending..." : "Submit Partnership Inquiry →"}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
