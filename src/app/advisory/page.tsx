import Link from "next/link";
import ContactForm from "./ContactForm";
import VideoTestimonials from "./VideoTestimonials";
import PlanComparisonAccordion from "./PlanComparisonAccordion";
import LogoTicker from "@/components/LogoTicker";
import { getLiveSocialReach } from "@/lib/socialSync";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Advisory, RevOps & GTM Recruiting",
  description:
    "GTM strategy, fractional RevOps, coaching, playbooks, and Scott-vetted sales recruiting for founders and early-stage revenue leaders. 12 unicorns, 15 exits, 200+ companies accelerated.",
  alternates: {
    canonical: "/advisory",
  },
};

const COMPARISON_SECTIONS = [
  {
    category: "Advisory",
    rows: [
      {
        title: "Strategic Discussions",
        desc: "Identify weaknesses in GTM strategy and provide a sounding board to work out ideas.",
        starter: true,
        revops: false,
        complete: true,
        recruiting: false,
      },
      {
        title: "Motivation & Cadence",
        desc: "Help build patterns & practices for stacking wins consistently while being a positive force for you.",
        starter: true,
        revops: false,
        complete: true,
        recruiting: false,
      },
      {
        title: "Network & Outreach",
        desc: "Assist in planning your personal networking strategy and making key introductions.",
        starter: true,
        revops: false,
        complete: true,
        recruiting: false,
      },
    ],
  },
  {
    category: "Coaching",
    rows: [
      {
        title: "Call Reviews & Roleplaying",
        desc: "Help your reps put in the reps they need to have consistently successful sales conversations.",
        starter: true,
        revops: false,
        complete: true,
        recruiting: false,
      },
      {
        title: "One-on-Ones",
        desc: "Help your individual contributors align personal & professional goals in a neutral setting.",
        starter: true,
        revops: false,
        complete: true,
        recruiting: false,
      },
      {
        title: "Leadership Training",
        desc: "Tools to help manage up, across, and down, no matter where you sit on your team.",
        starter: true,
        revops: false,
        complete: true,
        recruiting: false,
      },
    ],
  },
  {
    category: "RevOps",
    rows: [
      {
        title: "Tool Review & Recommendations",
        desc: "We'll dig into your current sales stack and independently assess its effectiveness.",
        starter: false,
        revops: true,
        complete: true,
        recruiting: false,
      },
      {
        title: "CRM Process Design",
        desc: "From sales process tracking to enrichment to account distribution, we've got you covered.",
        starter: false,
        revops: true,
        complete: true,
        recruiting: false,
      },
      {
        title: "Change Management",
        desc: "Making changes to the CRM can be a time-suck, so let us handle your fields, stages, and steps.",
        starter: false,
        revops: true,
        complete: true,
        recruiting: false,
      },
      {
        title: "Reporting & Forecasting",
        desc: "We'll make sure you have all the metrics, pipeline, and forecasts you need to support your team and investors.",
        starter: false,
        revops: true,
        complete: true,
        recruiting: false,
      },
    ],
  },
  {
    category: "Playbooks",
    rows: [
      {
        title: "Defining Your Market",
        desc: "Detailed Ideal Customer Profiles, Buyer Personas, and Competitive Landscape analyses that form the core of your messaging.",
        starter: false,
        revops: false,
        complete: true,
        recruiting: false,
      },
      {
        title: "Meeting & Closing Scripts",
        desc: "Steps to handle every conversation from first call to customer onboarding and beyond.",
        starter: false,
        revops: false,
        complete: true,
        recruiting: false,
      },
      {
        title: "Expectation Alignment",
        desc: "Documents to help make sure teammates are on the same page through every customer handoff.",
        starter: false,
        revops: false,
        complete: true,
        recruiting: false,
      },
    ],
  },
  {
    category: "Recruiting",
    rows: [
      {
        title: "Define Roles",
        desc: "We create all the documentation, Ideal Candidate Profiles, and job descriptions to support every GTM role.",
        starter: false,
        revops: false,
        complete: true,
        recruiting: true,
      },
      {
        title: "Define Success & Scorecards",
        desc: "We set reasonable expectations, comp structures, and interview scorecards for every GTM role.",
        starter: false,
        revops: false,
        complete: true,
        recruiting: true,
      },
      {
        title: "Get It Done (Recruiting)",
        desc: "Curated GTM matchmaking and targeted search across Scott's __SOCIAL_REACH__ operator network for Founding AEs, RevOps, and VPs of Sales.",
        starter: "Add-on",
        revops: "Add-on",
        complete: true,
        recruiting: true,
      },
    ],
  },
];

const WRITTEN_TESTIMONIALS = [
  {
    quote:
      "Scott's direct and transparent approach led to a complete transformation within six months. He worked closely with all levels of our team, even getting on the phones to identify gaps. His contributions were crucial in our $317M sale of FiveStars to SumUp.",
    name: "Matt Curl",
    role: "COO, Apollo.io (ex-FiveStars)",
    avatar: "/images/site/1516538554307-4915bc.jpg",
  },
  {
    quote:
      "Scott Leese's impact on Fundbox's growth trajectory cannot be overstated. As an early go-to-market consultant, Scott played a pivotal role in shaping our sales strategy during a critical phase of our development.",
    name: "Basile Senesi",
    role: "CRO, Arc (ex-Fundbox)",
    avatar: "/images/site/1729089070983-bfb952.jpg",
  },
  {
    quote:
      "Scott helped me define our GTM strategy, messaging, and operational rigor. There are few people in the early-stage startup game that I can confidently say make such a positive impact consistently.",
    name: "Mike Furlong",
    role: "Founder, Fractal",
    avatar: "/images/site/1660347593740-c214f8.jpg",
  },
];

const PILLARS = [
  {
    num: "01",
    title: "Advisory",
    desc: "A strategic sounding board for GTM bottlenecks, pricing and packaging, board prep, and key executive introductions.",
  },
  {
    num: "02",
    title: "Coaching",
    desc: "Live call reviews, roleplaying, 1-on-1 rep development, and coaching founders to manage their first sales leaders.",
  },
  {
    num: "03",
    title: "Playbooks",
    desc: "Documented ICPs, buyer personas, outbound sequences, demo frameworks, and closing scripts your team owns outright.",
  },
  {
    num: "04",
    title: "RevOps",
    desc: "Hands-on HubSpot and Salesforce architecture, lead routing, stack cleanup, and investor-grade forecasting led by JM Wilke.",
  },
  {
    num: "05",
    title: "Recruiting",
    desc: "Role scorecards, comp plans, and curated introductions to Founding AEs, RevOps leaders, and VPs of Sales from Scott's network.",
  },
];

export default function AdvisoryPage() {
  const social = getLiveSocialReach();
  const comparisonSections = COMPARISON_SECTIONS.map((sec) => ({
    ...sec,
    rows: sec.rows.map((row) => ({
      ...row,
      desc: row.desc.replace("__SOCIAL_REACH__", social.totalPlus),
    })),
  }));
  const advisoryJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        name: "Scott Leese Consulting",
        url: "https://www.scottleese.com/advisory",
        description:
          "Strategic GTM Advisory, Dedicated HubSpot & Salesforce RevOps, Sales Playbooks, Coaching, and Recruiting for $1M–$25M B2B startups.",
        founder: {
          "@type": "Person",
          name: "Scott Leese",
          url: "https://www.scottleese.com/about",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.8",
          bestRating: "5",
          reviewCount: "18",
        },
        priceRange: "$3,000 - $10,000 / month",
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How much does Scott Leese Consulting cost and what are the terms?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Starter Advisory is $3,000/month (3-month term, 1 weekly call with Scott + unlimited async work hours). Dedicated RevOps is $5,000/month (3-month term, 2 weekly calls + unlimited async hours). Complete GTM & RevOps is $10,000/month (6-month term, up to 3 weekly calls across playbooks, coaching, CRM & hiring + unlimited async hours).",
            },
          },
          {
            "@type": "Question",
            name: "Who actually does the work on an engagement?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Clients work directly with Scott Leese (GTM strategy, playbooks, call reviews, leader coaching, hiring calibration) and VP of Operations JM Wilke (hands-on CRM architecture, routing, and board forecasting)—no junior handoffs.",
            },
          },
          {
            "@type": "Question",
            name: "What stage startups is Scott Leese Consulting built for?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Seed through Series B B2B startups past $500K ARR (sweet spot $1M–$25M ARR) transitioning out of founder-led sales, fixing CRM/forecasting, or hiring Founding AEs and their first VP of Sales.",
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(advisoryJsonLd) }}
      />

      {/* 1. Architectural Hero */}
      <section data-track-section="hero" className="pt-32 pb-16 md:pt-44 md:pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-[#6b665e] mb-5">
            Scott Leese Consulting &middot; 6x VP of Sales &middot; 200+ Founders Advised
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
            12 Unicorns &amp; 15 Exits.
            <br />
            Built from the inside.
          </h1>
          <p className="text-lg sm:text-xl text-[#3d3a34] mb-10 max-w-2xl mx-auto leading-relaxed">
            Hands-on GTM strategy, playbooks, RevOps, and sales recruiting for B2B startups scaling from $500K to $25M ARR.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="#contact"
              className="px-7 py-3.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors"
            >
              Start a Conversation
            </Link>
            <Link
              href="/case-studies"
              className="px-6 py-3.5 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
            >
              Read client case studies &rarr;
            </Link>
          </div>

          <div className="mt-16 pt-10 border-t border-[#141413]/[0.09] grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">200+</div>
              <div className="text-xs text-[#6b665e] mt-1">Startups advised</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">12</div>
              <div className="text-xs text-[#6b665e] mt-1">$1B+ unicorns</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">15</div>
              <div className="text-xs text-[#6b665e] mt-1">Exits</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">6x</div>
              <div className="text-xs text-[#6b665e] mt-1">In-house VP of Sales</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Single Calm Logo Row */}
      <div className="border-t border-[#141413]/[0.07]">
        <LogoTicker label="Teams we've helped build and scale" />
      </div>

      {/* 3. Who We Help + 5 Pillars */}
      <section data-track-section="advisory_who_we_help" className="py-20 md:py-28 border-t border-[#141413]/[0.09] px-6">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl mb-14">
            <p className="text-sm text-[#6b665e] mb-2">How we help</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight text-[#141413]">
              Two sides of the same coin.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
            <div className="bg-[#f0eee6] border border-[#141413]/[0.08] rounded-xl p-8 md:p-10">
              <p className="text-xs font-medium text-[#6b665e] mb-3">For Founders</p>
              <h3 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-4">
                Graduating from founder-led sales
              </h3>
              <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed mb-4">
                Founder-led sales is the best way to get to your first $1M–$3M. The danger is hiring a VP of Sales or Founding AEs before the playbook, discovery process, and CRM actually exist.
              </p>
              <p className="text-sm sm:text-base text-[#141413] font-medium leading-relaxed">
                We help you codify what works so you can hand off revenue without micromanaging—or burning $350K on the wrong hire.
              </p>
            </div>

            <div className="bg-[#f0eee6] border border-[#141413]/[0.08] rounded-xl p-8 md:p-10">
              <p className="text-xs font-medium text-[#6b665e] mb-3">For Revenue Leaders</p>
              <h3 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-4">
                Building the plane while flying it
              </h3>
              <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed mb-4">
                You stepped into a moving company and have to build the playbook, clean up the CRM, set quotas, coach reps, and hit the board number all in a few short quarters.
              </p>
              <p className="text-sm sm:text-base text-[#141413] font-medium leading-relaxed">
                You don&apos;t have to figure it out alone. We&apos;ve built this exact foundation more than 200 times.
              </p>
            </div>
          </div>

          {/* 5 Pillars — Clean Unboxed Grid */}
          <div className="pt-14 border-t border-[#141413]/[0.09]">
            <p className="text-sm text-[#6b665e] mb-2">What we cover</p>
            <h3 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-10">
              Five pillars of GTM execution
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {PILLARS.map((pillar) => (
                <div key={pillar.num}>
                  <div className="text-xs text-[#6b665e] mb-2">{pillar.num}</div>
                  <h4 className="text-xl font-serif text-[#141413] mb-2">{pillar.title}</h4>
                  <p className="text-sm text-[#3d3a34] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Plans & Pricing */}
      <section
        id="pricing"
        data-track-section="pricing_tiers"
        className="py-20 md:py-28 border-t border-[#141413]/[0.09] px-6 scroll-mt-20"
      >
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl mb-14">
            <p className="text-sm text-[#6b665e] mb-2">Plans &amp; Pricing</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight mb-4 text-[#141413]">
              Transparent monthly retainers.
            </h2>
            <p className="text-base sm:text-lg text-[#3d3a34]">
              Work directly with Scott and JM—no junior handoffs, no long-term lock-in beyond your initial term.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            {/* Starter */}
            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-7 sm:p-8 flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="mb-7 pb-7 border-b border-[#141413]/[0.07]">
                <div className="text-xs text-[#6b665e] mb-2">3-month term</div>
                <h3 className="text-2xl font-serif text-[#141413] mb-3">Starter</h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-serif tracking-tight text-[#141413]">$3,000</span>
                  <span className="text-[#6b665e] text-sm">/month</span>
                </div>
                <p className="text-sm text-[#3d3a34] mt-3">
                  Strategic guidance and coaching directly with Scott.
                </p>
              </div>
              <ul className="space-y-3 mb-8 flex-1 text-sm text-[#3d3a34]">
                {[
                  "1 weekly call with Scott",
                  "Unlimited async Slack & email access",
                  "Advisory & strategic sounding board",
                  "Call reviews, roleplaying & 1-on-1s",
                  "Key network & investor intros",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-[#6b665e] mt-0.5">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="#contact"
                data-track-cta="advisory_tier_starter"
                className="block w-full py-3 px-4 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-center text-sm font-medium text-[#141413] transition-colors"
              >
                Get Started
              </Link>
            </div>

            {/* RevOps */}
            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-7 sm:p-8 flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="mb-7 pb-7 border-b border-[#141413]/[0.07]">
                <div className="text-xs text-[#6b665e] mb-2">3-month term</div>
                <h3 className="text-2xl font-serif text-[#141413] mb-3">RevOps</h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-serif tracking-tight text-[#141413]">$5,000</span>
                  <span className="text-[#6b665e] text-sm">/month</span>
                </div>
                <p className="text-sm text-[#3d3a34] mt-3">
                  Hands-on CRM architecture, routing, and reporting with JM.
                </p>
              </div>
              <ul className="space-y-3 mb-8 flex-1 text-sm text-[#3d3a34]">
                {[
                  "2 weekly calls with JM Wilke",
                  "Unlimited async work hours",
                  "HubSpot / Salesforce stage & routing build",
                  "Sales tech stack audit & cleanup",
                  "Board-ready pipeline & forecast reporting",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-[#6b665e] mt-0.5">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="#contact"
                data-track-cta="advisory_tier_revops"
                className="block w-full py-3 px-4 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-center text-sm font-medium text-[#141413] transition-colors"
              >
                Get Started
              </Link>
            </div>

            {/* Complete */}
            <div className="bg-[#141413] text-[#faf9f5] rounded-xl p-7 sm:p-8 flex flex-col shadow-md">
              <div className="mb-7 pb-7 border-b border-white/10">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs text-white/60">6-month term</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/12 text-[11px] font-medium text-[#faf9f5]">
                    Most popular
                  </span>
                </div>
                <h3 className="text-2xl font-serif text-white mb-3">Complete</h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-serif tracking-tight text-white">$10,000</span>
                  <span className="text-white/60 text-sm">/month</span>
                </div>
                <p className="text-sm text-white/75 mt-3">
                  Full fractional GTM leadership across all five pillars.
                </p>
              </div>
              <ul className="space-y-3 mb-8 flex-1 text-sm text-white/85">
                {[
                  "Up to 3 weekly calls with Scott & JM",
                  "Unlimited async work hours",
                  "Advisory, coaching & dedicated RevOps",
                  "Custom sales playbooks & scripts",
                  "Role design, comp plans & hiring support",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-white/60 mt-0.5">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="#contact"
                data-track-cta="advisory_tier_complete"
                className="block w-full py-3 px-4 rounded-lg bg-[#faf9f5] text-[#141413] hover:bg-white text-center text-sm font-medium transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>

          {/* Engagement Rhythm */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-xs text-[#6b665e] mb-1.5">First 90 days</div>
              <h3 className="text-xl font-serif text-[#141413] mb-2">Build the foundation</h3>
              <p className="text-sm text-[#3d3a34] leading-relaxed">
                Documented discovery, demo, and closing playbooks; stage-gated HubSpot or Salesforce routing; clean board forecasts; and hiring scorecards you own outright.
              </p>
            </div>
            <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-xs text-[#6b665e] mb-1.5">Month 4 &amp; beyond</div>
              <h3 className="text-xl font-serif text-[#141413] mb-2">Run it alongside your team</h3>
              <p className="text-sm text-[#3d3a34] leading-relaxed">
                Weekly deal reviews, live call teardowns, leader coaching, continuous RevOps iteration with JM, and direct Slack access for active enterprise deals.
              </p>
            </div>
          </div>

          {/* Quiet Recruiting Callout */}
          <div className="rounded-lg bg-[#f0eee6] border border-[#141413]/[0.08] px-7 py-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl text-[#141413] mb-1">
                Hiring Founding AEs, RevOps, or a VP of Sales?
              </h3>
              <p className="text-sm text-[#3d3a34]">
                Tap Scott&apos;s curated GTM talent network standalone or alongside any advisory retainer.
              </p>
            </div>
            <Link
              href="/talent"
              className="px-5 py-2.5 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 text-sm font-medium text-[#141413] transition-colors shrink-0 text-center"
            >
              Explore Recruiting &rarr;
            </Link>
          </div>

          <PlanComparisonAccordion sections={comparisonSections} />
        </div>
      </section>

      {/* 5. Client Proof (Videos + 3 Clean Quotes) */}
      <section data-track-section="advisory_client_proof" className="py-20 md:py-28 border-t border-[#141413]/[0.09] px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-sm text-[#6b665e] mb-2">Client stories</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight text-[#141413]">
                Real talk from real customers.
              </h2>
            </div>
            <Link
              href="/case-studies"
              className="text-sm font-medium text-[#3d3a34] hover:text-[#141413] transition-colors shrink-0"
            >
              Read written case studies &rarr;
            </Link>
          </div>

          <VideoTestimonials />

          <div className="mt-16 pt-14 border-t border-[#141413]/[0.09] grid grid-cols-1 md:grid-cols-3 gap-10">
            {WRITTEN_TESTIMONIALS.map((t) => (
              <blockquote key={t.name} className="flex flex-col">
                <p className="text-base font-serif text-[#141413] leading-relaxed mb-6">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-auto flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-[#141413]/10 shrink-0"
                  />
                  <div>
                    <div className="text-sm font-medium text-[#141413]">{t.name}</div>
                    <div className="text-xs text-[#6b665e]">{t.role}</div>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Who You Work With */}
      <section data-track-section="who_you_work_with" className="py-20 md:py-28 border-t border-[#141413]/[0.09] px-6 bg-[#f5f4ed]">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm text-[#6b665e] mb-2">Who you work with</p>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
                Directly with Scott &amp; JM.
              </h2>
            </div>
            <Link
              href="/about"
              className="text-sm font-medium text-[#3d3a34] hover:text-[#141413] transition-colors"
            >
              Read our full story &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 md:p-7 flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="aspect-[4/3] w-full rounded-lg overflow-hidden mb-6 bg-[#f0eee6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/scott-portrait.jpg"
                  alt="Scott Leese"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <h3 className="text-2xl font-serif text-[#141413] mb-1">Scott Leese</h3>
              <p className="text-xs text-[#6b665e] mb-4">Founder &amp; CEO</p>
              <p className="text-sm text-[#3d3a34] leading-relaxed">
                6x early-stage sales leader who scaled startups from $0 to $25M ARR in under three years, repeatedly. Part of 15 exits (including Spiff to Salesforce, Main Street Hub to GoDaddy, and FiveStars to SumUp) and 12 unicorns across 200+ companies advised.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 md:p-7 flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="aspect-[4/3] w-full rounded-lg overflow-hidden mb-6 bg-[#f0eee6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/site/jm-wilke-7bac41.jpg"
                  alt="JM Wilke"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <h3 className="text-2xl font-serif text-[#141413] mb-1">JM Wilke</h3>
              <p className="text-xs text-[#6b665e] mb-4">VP of Operations</p>
              <p className="text-sm text-[#3d3a34] leading-relaxed">
                RevOps architect who turns messy startup CRMs into clean, high-velocity revenue systems—covering process design, lead routing, territory planning, stack consolidation, and investor-grade pipeline reporting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ & Contact */}
      <section data-track-section="advisory_faq" className="py-20 border-t border-[#141413]/[0.09] px-6">
        <div className="max-w-3xl mx-auto">
          <p className="text-sm text-[#6b665e] mb-2">Common questions</p>
          <h2 className="text-3xl font-serif tracking-tight mb-8 text-[#141413]">
            Before we get started.
          </h2>
          <div className="rounded-lg border border-[#141413]/[0.09] bg-white divide-y divide-[#141413]/[0.07] px-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <details className="group py-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-sm sm:text-base text-[#111111]">
                <span>How much does Scott Leese Consulting cost and what are the terms?</span>
                <span className="text-lg font-light text-[#111111]/45 group-open:rotate-45 transition-transform shrink-0">+</span>
              </summary>
              <p className="mt-3 text-sm text-[#111111]/65 font-light leading-relaxed">
                Starter Advisory is $3,000/month (3-month term, 1 weekly call with Scott + unlimited async hours). Dedicated RevOps is $5,000/month (3-month term, 2 weekly calls + unlimited async hours). Complete GTM &amp; RevOps is $10,000/month (6-month term, up to 3 weekly calls across playbooks, coaching, CRM &amp; hiring + unlimited async hours).
              </p>
            </details>
            <details className="group py-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-sm sm:text-base text-[#111111]">
                <span>Who actually does the work on an engagement?</span>
                <span className="text-lg font-light text-[#111111]/45 group-open:rotate-45 transition-transform shrink-0">+</span>
              </summary>
              <p className="mt-3 text-sm text-[#111111]/65 font-light leading-relaxed">
                You work directly with Scott Leese (GTM strategy, playbooks, call reviews, leader coaching, hiring calibration) and VP of Operations JM Wilke (hands-on CRM architecture, routing, and board forecasting)—no junior handoffs.
              </p>
            </details>
            <details className="group py-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-sm sm:text-base text-[#111111]">
                <span>What stage startups is Scott Leese Consulting built for?</span>
                <span className="text-lg font-light text-[#111111]/45 group-open:rotate-45 transition-transform shrink-0">+</span>
              </summary>
              <p className="mt-3 text-sm text-[#111111]/65 font-light leading-relaxed">
                Seed through Series B B2B startups past $500K ARR (sweet spot $1M–$25M ARR) transitioning out of founder-led sales, fixing CRM/forecasting, or hiring Founding AEs and their first VP of Sales.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section
        id="contact"
        data-track-section="advisory_contact_form"
        className="py-20 md:py-24 border-t border-black/[0.08] px-6 scroll-mt-20"
      >
        <div id="get-started" className="max-w-3xl mx-auto scroll-mt-24">
          <div className="mb-10">
            <p className="text-sm text-[#111111]/45 mb-2">Get started</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight mb-3 text-[#111111]">
              Want to work together? Let&apos;s talk.
            </h2>
            <p className="text-base sm:text-lg text-[#111111]/60 font-light">
              Share a few details below and we&apos;ll get back to you within one business day.
            </p>
          </div>

          <ContactForm />
        </div>
      </section>
    </div>
  );
}
