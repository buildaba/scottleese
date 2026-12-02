"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fireBrowserMetaEvent, getCookieValue } from "@/components/MetaPixel";
import { getOrCreateSessionId, sendFirstPartyEngagement } from "@/lib/firstPartyAnalytics";

const INTEREST_OPTIONS = [
  { id: "starter", label: "Starter Advisory", sub: "$3,000/mo · 3-month term · Weekly w/ Scott" },
  { id: "revops", label: "Dedicated RevOps", sub: "$5,000/mo · 3-month term · CRM & Ops Execution" },
  { id: "complete", label: "Complete Fractional GTM", sub: "$10,000/mo · 6-month term · Playbooks, RevOps & Hiring" },
  { id: "recruiting", label: "GTM Recruiting", sub: "Founding AEs, RevOps & First VPs of Sales" },
  { id: "surf_and_sales", label: "Surf & Sales Summit (2027)", sub: "Costa Rica executive retreat & sponsorship waitlist" },
];

const ARR_BANDS = [
  "Under $500K ARR",
  "$500K – $2M ARR",
  "$2M – $10M ARR",
  "$10M – $25M+ ARR",
];

export default function ContactForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [arr, setArr] = useState("$500K – $2M ARR");
  const [selfReportedSource, setSelfReportedSource] = useState("");
  const [bookingEmbedUrl, setBookingEmbedUrl] = useState(
    process.env.NEXT_PUBLIC_BOOKING_URL || ""
  );
  const [submittedDetails, setSubmittedDetails] = useState<{
    name: string;
    email: string;
    company: string;
    arr: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/funnel-settings", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.bookingEmbedUrl) setBookingEmbedUrl(data.bookingEmbedUrl);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isSuccess || !bookingEmbedUrl || !submittedDetails) return;
    const handleEmbedMessage = (event: MessageEvent) => {
      const origin = (event.origin || "").toLowerCase();
      const isCal = origin === "https://cal.com" || origin === "https://app.cal.com";
      const isCalendly = origin === "https://calendly.com";
      if (!isCal && !isCalendly) return;

      const msg = event.data as Record<string, unknown> | null;
      if (!msg || typeof msg !== "object") return;

      const calSuccess =
        isCal &&
        (msg.type === "bookingSuccessful" ||
          msg.type === "bookingSuccessfulV2" ||
          (msg.originator === "CAL" &&
            typeof msg.type === "string" &&
            msg.type.toLowerCase().includes("bookingsuccessful")));
      const calendlySuccess = isCalendly && msg.event === "calendly.event_scheduled";

      if (!calSuccess && !calendlySuccess) return;

      const payload = (msg.data || msg.payload || {}) as Record<string, unknown>;
      const nestedBooking = (payload.booking || {}) as Record<string, unknown>;
      const uid = String(
        payload.uid ||
          nestedBooking.uid ||
          (typeof payload.invitee === "object" && payload.invitee
            ? String((payload.invitee as Record<string, unknown>).uri || "").split("/").pop() || ""
            : "") ||
          ""
      ).trim();

      const params = new URLSearchParams();
      if (submittedDetails.name) params.set("name", submittedDetails.name);
      if (uid) params.set("uid", uid);
      router.push(`/audit/confirmed${params.toString() ? `?${params.toString()}` : ""}`);
    };

    window.addEventListener("message", handleEmbedMessage);
    return () => window.removeEventListener("message", handleEmbedMessage);
  }, [isSuccess, bookingEmbedUrl, submittedDetails, router]);

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const buildPrefilledBookingUrl = (rawUrl: string, forIframe = false): string => {
    if (!rawUrl || !submittedDetails) return rawUrl;
    try {
      const url = new URL(rawUrl);
      if (forIframe && url.hostname.includes("cal.com")) {
        url.searchParams.set("embed", "true");
        url.searchParams.set("layout", "month_view");
      }
      if (submittedDetails.name) url.searchParams.set("name", submittedDetails.name);
      if (submittedDetails.email) url.searchParams.set("email", submittedDetails.email);
      const context = `${submittedDetails.company} (${submittedDetails.arr})`;
      if (url.hostname.includes("calendly.com")) {
        url.searchParams.set("a1", context);
      } else {
        url.searchParams.set("notes", context);
      }
      return url.toString();
    } catch {
      return rawUrl;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    const eventId = `adv_lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const fbp = getCookieValue("_fbp");
    const fbc = getCookieValue("_fbc");

    const nameVal = String(formData.get("name") || "").trim();
    const emailVal = String(formData.get("email") || "").trim();
    const companyVal = String(formData.get("companyName") || "").trim();

    const data = {
      company: companyVal,
      website: formData.get("website"),
      name: nameVal,
      linkedin: formData.get("linkedin"),
      email: emailVal,
      phone: formData.get("phone"),
      arr,
      interests: selectedInterests,
      message: formData.get("message"),
      selfReportedSource: selfReportedSource || undefined,
      fax_number: formData.get("fax_number"),
      eventId,
      fbp,
      fbc,
      sessionId: getOrCreateSessionId(),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const resData = await res.json().catch(() => ({}));
        if (!resData.ignored && !arr.includes("Under $500K")) {
          fireBrowserMetaEvent(
            "Lead",
            {
              content_name: "Advisory Contact Form",
              content_category: selectedInterests.join(",") || "Advisory",
              value: 300,
              currency: "USD",
            },
            eventId
          );
          fireBrowserMetaEvent(
            "QualifiedLead",
            {
              content_name: "Advisory Contact Form",
              content_category: arr,
              value: arr.startsWith("$2M") || arr.startsWith("$10M") ? 10000 : 5000,
              currency: "USD",
            },
            `qual_${resData.id || eventId}`
          );
        }
        setSubmittedDetails({
          name: nameVal,
          email: emailVal,
          company: companyVal,
          arr,
        });
        sendFirstPartyEngagement({
          path: "/advisory",
          event_kind: "interaction",
          event_name: "advisory_form_submitted",
          target_id: selectedInterests[0]?.slice(0, 48).replace(/[^a-zA-Z0-9_-]/g, "_") || "general",
        });
        setIsSuccess(true);
      } else {
        setErrorMsg(
          "Unable to send your request right now. Please try again or email scott@scottleeseconsulting.com."
        );
      }
    } catch {
      setErrorMsg(
        "Network error. Please try again or email scott@scottleeseconsulting.com."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    const showCalendar =
      Boolean(bookingEmbedUrl) &&
      Boolean(submittedDetails) &&
      !submittedDetails!.arr.includes("Under $500K");

    return (
      <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-8 md:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="text-center">
          <div className="inline-block px-3 py-1 rounded-md bg-emerald-50 text-xs font-medium text-emerald-800 mb-4">
            Inquiry received
          </div>
          <h3 className="text-3xl md:text-4xl font-serif tracking-tight text-[#141413] mb-3">
            {showCalendar
              ? `Thanks, ${submittedDetails?.name.split(" ")[0] || "there"} — grab 20 minutes directly.`
              : "Thanks — we got your note."}
          </h3>
          <p className="text-[#3d3a34] text-base max-w-xl mx-auto mb-8">
            {showCalendar
              ? "Your details are pre-filled below. Pick a time directly with Scott—or wait for our email reply within one business day."
              : "We’ll review your details and get back to you within one business day."}
          </p>
        </div>

        {showCalendar && (
          <div className="mb-8">
            <div className="rounded-lg overflow-hidden border border-[#141413]/[0.09] bg-white">
              <iframe
                src={buildPrefilledBookingUrl(bookingEmbedUrl, true)}
                title="Book 20-Min Strategy Call with Scott Leese"
                className="w-full h-[620px] border-0"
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
          </div>
        )}

        <div className="text-center flex flex-wrap items-center justify-center gap-6">
          <Link
            href="/case-studies"
            className="text-sm font-medium text-[#141413] underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413]"
          >
            Read client case studies &rarr;
          </Link>
          <button
            type="button"
            onClick={() => {
              setIsSuccess(false);
              setSelectedInterests([]);
              setSubmittedDetails(null);
            }}
            className="text-sm font-normal text-[#6b665e] hover:text-[#141413] underline underline-offset-4 cursor-pointer"
          >
            Submit another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7 bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-8 md:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
    >
      {/* Invisible anti-bot honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="fax_number">Fax Number</label>
        <input type="text" id="fax_number" name="fax_number" tabIndex={-1} autoComplete="off" />
      </div>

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
            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] placeholder-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors"
            placeholder="Jane Doe"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-medium text-[#3d3a34] mb-2">
            Work Email *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] placeholder-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors"
            placeholder="jane@acmecorp.com"
          />
        </div>

        <div>
          <label htmlFor="companyName" className="block text-xs font-medium text-[#3d3a34] mb-2">
            Company Name *
          </label>
          <input
            type="text"
            id="companyName"
            name="companyName"
            required
            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] placeholder-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors"
            placeholder="Acme Corp"
          />
        </div>

        <div>
          <label htmlFor="arrBand" className="block text-xs font-medium text-[#3d3a34] mb-2">
            Current ARR *
          </label>
          <select
            id="arrBand"
            value={arr}
            onChange={(e) => setArr(e.target.value)}
            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413] transition-colors"
          >
            {ARR_BANDS.map((band) => (
              <option key={band} value={band}>
                {band}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="website" className="block text-xs font-medium text-[#6b665e] mb-2">
            Company Website (Optional)
          </label>
          <input
            type="text"
            id="website"
            name="website"
            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] placeholder-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors"
            placeholder="acmecorp.com"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-xs font-medium text-[#6b665e] mb-2">
            Direct Phone (Optional)
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] placeholder-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors"
            placeholder="+1 (555) 000-0000"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="linkedin" className="block text-xs font-medium text-[#6b665e] mb-2">
            LinkedIn Profile (Optional)
          </label>
          <input
            type="text"
            id="linkedin"
            name="linkedin"
            className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] placeholder-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors"
            placeholder="linkedin.com/in/yourprofile"
          />
        </div>
      </div>

      {/* Multi-select Interest Options */}
      <div>
        <label className="block text-xs font-medium text-[#3d3a34] mb-3">
          What can we help with? (Select all that apply)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {INTEREST_OPTIONS.map((option) => {
            const isSelected = selectedInterests.includes(option.id);
            return (
              <button
                type="button"
                key={option.id}
                onClick={() => toggleInterest(option.id)}
                className={`text-left p-4 rounded-lg border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? "bg-[#141413] text-[#faf9f5] border-[#141413]"
                    : "bg-[#faf9f5] text-[#141413] border-[#141413]/12 hover:border-[#141413]/30"
                }`}
              >
                <div>
                  <div className="font-medium text-sm">{option.label}</div>
                  <div className={`text-xs mt-1 ${isSelected ? "text-white/70" : "text-[#6b665e]"}`}>
                    {option.sub}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center text-[10px] shrink-0 ${
                    isSelected ? "border-white bg-white text-[#141413]" : "border-[#141413]/20"
                  }`}
                >
                  {isSelected ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6b665e] mb-3">
          How did you first find Scott? (Optional)
        </label>
        <div className="flex flex-wrap gap-2">
          {["ChatGPT / AI", "Perplexity", "Google", "LinkedIn", "YouTube", "Podcast", "Referral"].map(
            (src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSelfReportedSource((prev) => (prev === src ? "" : src))}
                className={`px-3 py-1.5 rounded-md text-xs border transition-colors cursor-pointer ${
                  selfReportedSource === src
                    ? "bg-[#141413] text-[#faf9f5] border-[#141413]"
                    : "bg-[#faf9f5] text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/35"
                }`}
              >
                {src}
              </button>
            )
          )}
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-medium text-[#6b665e] mb-2">
          Quick context (Optional — team size, CRM, or 90-day goal)
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] placeholder-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors resize-y"
          placeholder="Tell us where you are today and what you're trying to fix in the next 90 days..."
        ></textarea>
      </div>

      {errorMsg && <p className="text-xs text-[#9f1239]">{errorMsg}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3.5 px-6 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium transition-colors disabled:opacity-50 text-sm cursor-pointer"
      >
        {isSubmitting
          ? "Sending..."
          : bookingEmbedUrl
          ? "Continue to Open 20-Min Times →"
          : "Send Request →"}
      </button>

      <div className="pt-1 text-center text-xs text-[#111111]/50 font-light">
        Looking for{' '}
        <Link href="/speaking" className="underline underline-offset-4 hover:text-[#111111]">
          SKO Keynotes
        </Link>
        ,{' '}
        <Link href="/events" className="underline underline-offset-4 hover:text-[#111111]">
          Surf &amp; Sales Costa Rica
        </Link>
        , or{' '}
        <Link href="/media" className="underline underline-offset-4 hover:text-[#111111]">
          Brand Sponsorships
        </Link>
        ?
      </div>
    </form>
  );
}
