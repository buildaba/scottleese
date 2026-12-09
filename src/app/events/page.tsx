import Link from "next/link";
import { getLiveSocialReach } from "@/lib/socialSync";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "The Surf & Sales Summit — Playa Grande, Costa Rica",
  description:
    "The Surf & Sales Summit in Playa Grande, Costa Rica. All-inclusive sales leadership retreat (starting at $3,950) and official B2B event sponsorships ($15K–$45K).",
  alternates: {
    canonical: "/events",
  },
};

const SPONSORSHIP_TIERS = [
  {
    tier: "Big Wave Legend",
    price: "$45,000",
    availability: "1 available · Category exclusive",
    featured: true,
    description:
      "Title-level category exclusivity with a 1-hour workshop slot, multi-seat immersion with 20 decision-makers, and a full month of Surf & Sales Podcast + social distribution.",
    perks: [
      "Category exclusivity for the entire summit",
      "Lead a 1-hour keynote or interactive workshop",
      "Up to 3 attendee seats included at $2,000/seat",
      "Two 1-on-1 coaching sessions with all 3 founders",
      "Sponsor 1 month of The Surf & Sales Podcast + Stack Spotlight",
      "Host the Welcome Happy Hour & co-host the Beach Bonfire",
      "Dedicated LinkedIn & Instagram campaign across __SOCIAL_REACH__ reach",
    ],
  },
  {
    tier: "Pipeline Charger",
    price: "$30,000",
    availability: "4 available · Workshop partner",
    featured: false,
    description:
      "Lead an interactive session in Costa Rica, embed two team members in the cohort, and sponsor 4 episodes of The Surf & Sales Podcast.",
    perks: [
      "Lead a 1-hour interactive training or workshop",
      "Up to 2 attendee seats at $2,500/seat",
      "Two 1-on-1 coaching sessions per attendee with all 3 founders",
      "Sponsor 4 episodes of The Surf & Sales Podcast + Stack Spotlight",
      "Ongoing access to the private global S&S Alumni community",
      "Website billing + LinkedIn & Instagram highlight posts",
    ],
  },
  {
    tier: "Local Shredder",
    price: "$15,000",
    availability: "6 available · Community partner",
    featured: false,
    description:
      "Put a member of your team directly in the lineup with 20 sales leaders, backed by podcast sponsorship and social amplification.",
    perks: [
      "1 attendee seat in a shared room at $3,000",
      "Individual 1-on-1 coaching session with all 3 founders",
      "Sponsor 1 week (min. 2 episodes) of The Surf & Sales Podcast",
      "Ongoing access to the private S&S Alumni community",
      "Logo & billing on surfandsales.com + thank-you LinkedIn & IG posts",
    ],
  },
];

const ALA_CARTE_SPONSORSHIPS = [
  {
    name: "Beverage / Open Bar Sponsor",
    price: "$5,000",
    detail: "Brand recognition across daily sunset happy hours & Casa Serena open bar",
  },
  {
    name: "Additional Sponsor Seat",
    price: "$3,295",
    detail: "Per additional team member added to an active sponsorship package",
  },
  {
    name: "Farewell Dinner & Jungle Adventure",
    price: "$3,000",
    detail: "Co-host the final evening Zipline Canopy Tour & Private Ranch BBQ",
  },
  {
    name: "Podcast Stack Spotlight",
    price: "$1,500",
    detail: "5-minute product spotlight or founder interview on The Surf & Sales Podcast",
  },
];

const WORKSHOP_TOPICS = [
  "Talking Story: Winning Hearts & Minds",
  "Future-Proofing Your Sales Career",
  "Mastering Internal Politics & Managing Up",
  "Nearbound & Go-To-Network Sales 101",
  "Scaling Without Failing ($0 → $25M)",
  "LinkedIn & Social Selling Master Class",
  "Stock Option & Comp De-Mystification",
  "Mental Health, Resilience & Side Hustles",
];

export default function EventsPage() {
  const social = getLiveSocialReach();
  const sponsorshipTiers = SPONSORSHIP_TIERS.map((tier) => ({
    ...tier,
    perks: tier.perks.map((p) => p.replace("__SOCIAL_REACH__", social.totalPlus)),
  }));
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "The Surf & Sales Summit 2027",
    startDate: "2027-11-01",
    endDate: "2027-11-05",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: "Playa Grande",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Playa Grande",
        addressRegion: "Guanacaste",
        addressCountry: "CR",
      },
    },
    organizer: {
      "@type": "Person",
      name: "Scott Leese",
      url: "https://www.scottleese.com",
    },
    description:
      "All-inclusive sales leadership and founder summit in Playa Grande, Costa Rica hosted by Scott Leese & the Surf & Sales team.",
    offers: {
      "@type": "Offer",
      url: "https://www.scottleese.com/events",
      price: "3950",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />

      {/* Architectural Hero */}
      <section data-track-section="events_hero" className="pt-32 pb-16 md:pt-44 md:pb-24 px-6 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-5">
          Playa Grande, Costa Rica &middot; Capped at 20 leaders per cohort
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          Big is out. Go small or stay home.
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] mb-10 max-w-2xl mx-auto leading-relaxed">
          Five days of small-group sales leadership training, 1-on-1 executive coaching, and daily surfing on the Pacific coast of Costa Rica.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#tickets"
            className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors"
          >
            Join the 2027 Priority Waitlist
          </a>
          <a
            href="#sponsorships"
            className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
          >
            Sponsorship prospectus &rarr;
          </a>
        </div>
      </section>

      {/* Individual All-Inclusive Packages + Talk Track */}
      <section id="tickets" data-track-section="events_tickets" className="py-20 md:py-24 px-6 max-w-5xl mx-auto border-t border-[#141413]/[0.09] scroll-mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            <p className="text-sm text-[#6b665e] mb-2">5 days / 4 nights all-inclusive</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight mb-5 text-[#141413]">
              Playa Grande, Costa Rica
            </h2>
            <p className="text-base text-[#3d3a34] leading-relaxed mb-8">
              Co-founded and hosted by Scott Leese, Richard Harris, and Jeff Coleman at Casa Serena and beachfront bungalows. Everything is included—you just book your flight into Liberia International Airport (LIR).
            </p>

            {/* Room Packages */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
              <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div>
                  <div className="text-xs text-[#6b665e] mb-2">Shared beachfront bungalow</div>
                  <div className="text-4xl font-serif text-[#141413] mb-3">$3,950</div>
                  <p className="text-xs text-[#3d3a34] leading-relaxed mb-5">
                    5 days / 4 nights lodging in a shared beachfront bungalow with private bath, pools, meals, coaching, and daily surf instruction.
                  </p>
                </div>
                <div className="text-xs text-[#6b665e] pt-4 border-t border-[#141413]/[0.07]">
                  All-inclusive · Excludes airfare to LIR
                </div>
              </div>

              <div className="bg-[#141413] text-[#faf9f5] rounded-xl p-6 sm:p-7 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-white/60">Private beachfront bungalow</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/15 text-white">
                      Limited
                    </span>
                  </div>
                  <div className="text-4xl font-serif text-white mb-3">$4,950</div>
                  <p className="text-xs text-white/75 leading-relaxed mb-5">
                    Your own private beachfront room for 5 days / 4 nights. Held with a $2,500 deposit until final payment is due.
                  </p>
                </div>
                <div className="text-xs text-white/60 pt-4 border-t border-white/10">
                  $2,500 deposit holds your spot
                </div>
              </div>
            </div>

            <div className="text-xs font-medium text-[#6b665e] mb-4">
              Included in every ticket
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#3d3a34] mb-9">
              <li>✓ 5 days / 4 nights beachfront lodging at Casa Serena</li>
              <li>✓ Private transport to/from Liberia Airport (LIR)</li>
              <li>✓ All chef-prepared meals, drinks, and snacks</li>
              <li>✓ Daily sales workshops &amp; peer-led seminars</li>
              <li>✓ Daily surf instruction for all levels + boards</li>
              <li>✓ 1-on-1 coaching during &amp; after the retreat</li>
              <li>✓ Final night zipline canopy tour &amp; ranch BBQ</li>
              <li>✓ Lifetime access to the S&amp;S Alumni community</li>
            </ul>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/advisory#contact"
                className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors"
              >
                Reserve Your Spot
              </Link>
              <a
                href="mailto:scott@surfandsales.com?subject=Surf%20%26%20Sales%20Waitlist"
                className="text-sm font-medium text-[#3d3a34] hover:text-[#141413] transition-colors"
              >
                Email scott@surfandsales.com &rarr;
              </a>
            </div>
          </div>

          {/* Right Column: Talk Track + Alumni Quotes */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#f0eee6] border border-[#141413]/[0.08] rounded-xl p-7">
              <p className="text-xs text-[#6b665e] mb-2">Expense via L&amp;D</p>
              <h3 className="text-2xl font-serif text-[#141413] mb-4">
                How to get your company to cover it
              </h3>
              <blockquote className="border-l-2 border-[#141413]/25 pl-4 py-1 text-sm font-serif text-[#141413] leading-relaxed mb-5">
                &ldquo;Imagine learning just one thing from VPs who have been there—making your team 1% more effective. At $5M ARR, that&apos;s $50,000 in recurring revenue.&rdquo;
              </blockquote>
              <p className="text-xs text-[#3d3a34] leading-relaxed mb-6">
                No 5,000-person hotel lobby or vendor booths—just 4–5 hours of daily sales training, 1-on-1 coaching, and 20 peers.
              </p>
              <a
                href="mailto:scott@surfandsales.com?subject=Surf%20%26%20Sales%20Company%20Invoice%20Request"
                className="block w-full py-2.5 px-5 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 text-center text-sm font-medium text-[#141413] transition-colors"
              >
                Request Company Invoice &rarr;
              </a>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-6 sm:p-7 space-y-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div>
                <p className="text-sm font-serif text-[#141413] leading-relaxed mb-2.5">
                  &ldquo;Within 10 minutes of starting Scott&apos;s LinkedIn exercise, I got an inbound lead from a CEO right in my backyard in Denver. Got an ROI in 10 minutes that will pay for the entire trip.&rdquo;
                </p>
                <div className="text-xs text-[#6b665e]">Mary Grothe · CEO, Sales BQ</div>
              </div>
              <div className="pt-5 border-t border-[#141413]/[0.07]">
                <p className="text-sm font-serif text-[#141413] leading-relaxed mb-2.5">
                  &ldquo;There are account executives here, CEOs, founders, and everyone walks away with something applicable from every single session. Surf &amp; Sales has nailed it.&rdquo;
                </p>
                <div className="text-xs text-[#6b665e]">Claire Morris · VP Operations, Homeward</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sponsorships */}
      <section id="sponsorships" data-track-section="events_sponsorships" className="py-20 md:py-24 px-6 border-t border-[#141413]/[0.09] bg-[#f5f4ed] scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="max-w-2xl">
              <p className="text-sm text-[#6b665e] mb-2">Event sponsorships</p>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight mb-3 text-[#141413]">
                Partner with the Surf &amp; Sales community.
              </h2>
              <p className="text-base text-[#3d3a34] leading-relaxed">
                60% of attendees are senior sales leaders (VPs, CROs, Founders) who make GTM buying decisions; 40% are top performers. Embed your team directly in the cohort alongside podcast and social reach across {social.totalPlus} followers.
              </p>
            </div>
            <a
              href="https://www.surfandsales.com/s/Sponsorship-Prospectus-4.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 px-5 py-2.5 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 text-sm font-medium text-[#141413] transition-colors"
            >
              Download PDF Prospectus ↗
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            {sponsorshipTiers.map((pkg) => (
              <div
                key={pkg.tier}
                className={
                  pkg.featured
                    ? "bg-[#141413] text-[#faf9f5] rounded-xl p-7 sm:p-8 flex flex-col justify-between shadow-md"
                    : "bg-white rounded-xl border border-[#141413]/[0.09] p-7 sm:p-8 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                }
              >
                <div>
                  <div
                    className={`text-xs mb-2 ${
                      pkg.featured ? "text-white/60" : "text-[#6b665e]"
                    }`}
                  >
                    {pkg.availability}
                  </div>
                  <div className="flex items-baseline justify-between gap-3 mb-3">
                    <h3 className="text-2xl font-serif">{pkg.tier}</h3>
                    <span className="text-2xl font-serif shrink-0">{pkg.price}</span>
                  </div>
                  <p
                    className={`text-sm leading-relaxed mb-7 ${
                      pkg.featured ? "text-white/75" : "text-[#3d3a34]"
                    }`}
                  >
                    {pkg.description}
                  </p>
                  <ul
                    className={`space-y-2.5 text-sm mb-8 ${
                      pkg.featured ? "text-white/85" : "text-[#3d3a34]"
                    }`}
                  >
                    {pkg.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <span className={pkg.featured ? "text-white/55" : "text-[#6b665e]"}>✓</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/media#contact"
                  className={
                    pkg.featured
                      ? "block w-full py-3 px-5 rounded-lg bg-[#faf9f5] text-[#141413] hover:bg-white text-center text-sm font-medium transition-colors"
                      : "block w-full py-3 px-5 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-center text-sm font-medium text-[#141413] transition-colors"
                  }
                >
                  Inquire About {pkg.tier}
                </Link>
              </div>
            ))}
          </div>

          {/* A La Carte Options */}
          <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#141413]/[0.07]">
              <div>
                <p className="text-xs text-[#6b665e] mb-1">À la carte add-ons</p>
                <h3 className="text-xl font-serif text-[#141413]">
                  Experience &amp; podcast sponsorships
                </h3>
              </div>
              <a
                href="mailto:scott@surfandsales.com?subject=Surf%20%26%20Sales%20Sponsorship%20Inquiry"
                className="text-sm font-medium text-[#3d3a34] hover:text-[#141413] transition-colors"
              >
                Contact scott@surfandsales.com &rarr;
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {ALA_CARTE_SPONSORSHIPS.map((item) => (
                <div key={item.name}>
                  <div className="text-xl font-serif text-[#141413] mb-1">{item.price}</div>
                  <div className="text-sm font-medium text-[#141413] mb-1">{item.name}</div>
                  <p className="text-xs text-[#3d3a34] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum & Co-Hosts */}
      <section data-track-section="events_curriculum" className="py-20 md:py-24 px-6 border-t border-[#141413]/[0.09]">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6">
              <p className="text-sm text-[#6b665e] mb-2">Curriculum</p>
              <h3 className="text-3xl font-serif text-[#141413] mb-4">
                Tailored workshops for every cohort.
              </h3>
              <p className="text-sm text-[#3d3a34] leading-relaxed mb-7">
                Every retreat is customized around the 20 leaders in the room, including special Alumni Weeks, Founder&apos;s Sessions, and the Portugal Eurosummit.
              </p>
              <ul className="divide-y divide-[#141413]/[0.07] border-y border-[#141413]/[0.07]">
                {WORKSHOP_TOPICS.map((topic) => (
                  <li key={topic} className="py-3.5 text-sm text-[#141413]">
                    {topic}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <p className="text-sm text-[#6b665e] mb-2">Your hosts</p>
              <h3 className="text-3xl font-serif text-[#141413] mb-6">
                Co-hosts in Playa Grande.
              </h3>
              <div className="space-y-4">
                {[
                  {
                    name: "Scott Leese",
                    role: "6x Sales Leader · 5x Founder · 3x Author",
                    bio: "Strategic advisor to 200+ companies (12 unicorns, 15 exits), Founder of Scott Leese Consulting & Milos Ventures.",
                    img: "/images/scott-portrait.jpg",
                  },
                  {
                    name: "Richard Harris",
                    role: "Author of The Seller's Journey · 4x Salesforce Top Influencer",
                    bio: "20+ years of SaaS sales training helping teams build repeatable revenue and genuine human connection.",
                    img: "https://images.squarespace-cdn.com/content/v1/5a4c11fa64b05ff55fa03564/e8b5f5aa-7799-409f-a536-6209813d2476/2024-09-17+LinkedIn+05190.jpg",
                  },
                  {
                    name: "Jeff Coleman",
                    role: "CEO, Eli Technologies · Former Obama Campaign Deputy Field Director",
                    bio: "Two-decade founder, sales and growth leader, and investor focused on clean energy fintech and purposeful teams.",
                    img: "https://images.squarespace-cdn.com/content/v1/5a4c11fa64b05ff55fa03564/c026d117-4729-4653-8fde-580641be59a6/Jeff_Coleman_Headshot.jpg",
                  },
                ].map((host) => (
                  <div
                    key={host.name}
                    className="bg-white rounded-lg border border-[#141413]/[0.09] p-5 flex items-start gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={host.img}
                      alt={host.name}
                      className="w-14 h-14 rounded-full object-cover ring-1 ring-[#141413]/10 shrink-0"
                    />
                    <div>
                      <h4 className="text-lg font-serif text-[#141413]">{host.name}</h4>
                      <div className="text-xs text-[#6b665e] mb-1.5">{host.role}</div>
                      <p className="text-xs text-[#3d3a34] leading-relaxed">
                        {host.bio}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
