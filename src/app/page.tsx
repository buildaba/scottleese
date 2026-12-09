import type { Metadata } from 'next';
import Link from 'next/link';
import LogoTicker from '@/components/LogoTicker';
import NewsletterForm from '@/components/NewsletterForm';
import HomeOutcomesStrip from '@/components/HomeOutcomesStrip';
import { ALL_ARTICLES } from '@/data/articles';
import { getLiveSocialReach } from '@/lib/socialSync';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

const WORLDS = [
  {
    href: '/advisory',
    title: 'Advisory & RevOps',
    desc: 'GTM strategy, sales playbooks, coaching, and hands-on CRM execution for startups scaling to $25M.',
  },
  {
    href: '/talent',
    title: 'Recruiting',
    desc: 'Curated GTM talent network and search for Founding AEs, RevOps leaders, and first VPs of Sales.',
  },
  {
    href: '/speaking',
    title: 'Speaking & SKOs',
    desc: 'Unfiltered keynotes on sales leadership, resilience, and building repeatable revenue engines.',
  },
  {
    href: '/events',
    title: 'Surf & Sales Summit',
    desc: 'Intimate 20-person sales leadership retreat in Playa Grande, Costa Rica.',
  },
  {
    href: '/invest',
    title: 'Milos Ventures',
    desc: 'Backing frontier AI, robotics, defense, and energy startups alongside Co-GP Taylor Leese.',
  },
  {
    href: '/media',
    title: 'Media & Podcasts',
    desc: "__SOCIAL_REACH__ audience, What's Your Story?, three bestselling books, and B2B brand partnerships.",
  },
];

const HOME_QUOTES = [
  {
    quote:
      "Scott's direct and transparent approach led to a complete transformation within six months. He worked closely with all levels of our team—even getting on the phones to identify gaps. His contributions were crucial in our $317M sale.",
    name: 'Matt Curl',
    role: 'COO, Apollo.io (formerly FiveStars)',
    avatar: '/images/site/1516538554307-4915bc.jpg',
  },
  {
    quote:
      'Scott has been an advisor for over 4 years now. He is always there when we need him, and his advice is grounded in years of real-life experience scaling early-stage sales teams.',
    name: 'Dave Kennett',
    role: 'Founder & CEO, Replayz IQ',
    avatar: '/images/site/1732334672921-ee2c13.jpg',
  },
  {
    quote:
      'After six months with Scott Leese Consulting, we have a systemised sales framework and process. As a founder I now feel confident we are set up to scale from $1M to $10M and beyond.',
    name: 'Christie Wood',
    role: 'Founder & CEO, handdii',
    avatar: null,
  },
];

export default function Home() {
  const social = getLiveSocialReach();
  return (
    <div className="flex flex-col w-full bg-[#faf9f5] text-[#141413]">
      {/* Architectural Editorial Hero */}
      <section data-track-section="home_hero" className="pt-28 pb-16 md:pt-40 md:pb-24 px-6">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm text-[#6b665e] mb-5">
                6x VP of Sales &middot; Strategic GTM Advisor &middot; Austin, TX
              </p>
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.06] text-[#141413]">
                I take startups from zero to $25M.
              </h1>
              <p className="text-lg sm:text-xl text-[#3d3a34] mb-9 max-w-xl leading-relaxed font-normal">
                Advisor and fractional operator to{' '}
                <span className="text-[#141413] font-medium">200+</span> B2B startups—including{' '}
                <span className="text-[#141413] font-medium">12 unicorns</span> and{' '}
                <span className="text-[#141413] font-medium">15 exits</span>.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/advisory"
                  data-track-cta="home_hero_work_with_me"
                  className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors"
                >
                  Work With Me
                </Link>
                <Link
                  href="/case-studies"
                  data-track-cta="home_hero_case_studies"
                  className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
                >
                  Read client outcomes &rarr;
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-square max-w-sm lg:max-w-none mx-auto rounded-xl overflow-hidden bg-[#f0eee6] ring-1 ring-[#141413]/[0.09]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/scott-portrait.jpg"
                  alt="Scott Leese"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Single Calm Logo Row */}
      <div className="border-t border-black/[0.06]">
        <LogoTicker label="Trusted by leadership teams at" />
      </div>

      {/* Selected Client Outcomes */}
      <HomeOutcomesStrip />

      {/* What I Do — Unboxed Editorial Index */}
      <section data-track-section="home_services" className="py-20 md:py-28 border-t border-black/[0.08]">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="mb-10">
            <p className="text-sm text-[#111111]/45 mb-2">Where I spend my time</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#111111]">
              What I Do
            </h2>
          </div>

          <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {WORLDS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group py-7 sm:py-8 flex flex-col md:flex-row md:items-baseline justify-between gap-2 md:gap-8 hover:opacity-75 transition-opacity"
              >
                <h3 className="text-2xl sm:text-3xl font-serif text-[#111111] md:w-1/3 shrink-0">
                  {item.title}
                </h3>
                <p className="text-base text-[#111111]/60 font-light leading-relaxed flex-1">
                  {item.desc.replace('__SOCIAL_REACH__', social.totalPlus)}
                </p>
                <span className="hidden md:inline-block text-lg text-[#111111]/35 group-hover:text-[#111111] group-hover:translate-x-1 transition-all shrink-0">
                  &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Real Voices — Clean Unboxed Quotes */}
      <section data-track-section="home_endorsements" className="py-20 md:py-28 border-t border-black/[0.08]">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
            <div>
              <p className="text-sm text-[#111111]/45 mb-2">From founders &amp; operators</p>
              <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#111111]">
                Don&apos;t take my word for it.
              </h2>
            </div>
            <Link
              href="/case-studies#endorsements"
              className="text-sm font-medium text-[#111111]/70 hover:text-[#111111] transition-colors shrink-0"
            >
              Read more client stories &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {HOME_QUOTES.map((q) => (
              <blockquote key={q.name} className="flex flex-col">
                <p className="text-lg font-serif leading-relaxed text-[#141413] mb-7">
                  &ldquo;{q.quote}&rdquo;
                </p>
                <footer className="mt-auto flex items-center gap-3.5">
                  {q.avatar ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={q.avatar}
                      alt={q.name}
                      className="w-10 h-10 rounded-full object-cover ring-1 ring-[#141413]/10 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#f0eee6] ring-1 ring-[#141413]/10 flex items-center justify-center text-xs font-serif text-[#3d3a34] shrink-0">
                      {q.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-medium text-[#141413]">{q.name}</div>
                    <div className="text-xs text-[#6b665e]">{q.role}</div>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* The Leese Effect — Tailored Surface Card */}
      <section data-track-section="home_newsletter" className="py-12 md:py-16 px-6">
        <div className="container mx-auto max-w-5xl">
          <div className="rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-8 sm:p-10 md:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="max-w-md">
              <p className="text-sm text-[#6b665e] mb-2">The Leese Effect</p>
              <h2 className="text-2xl sm:text-3xl font-serif tracking-tight text-[#141413] mb-3">
                Straight notes on sales leadership, every Thursday.
              </h2>
              <p className="text-sm text-[#3d3a34] leading-relaxed">
                Read by 4,500+ founders, CROs, and VPs of Sales—or{' '}
                <Link
                  href="/blog"
                  className="text-[#141413] font-medium underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413]"
                >
                  browse {ALL_ARTICLES.length} past essays
                </Link>
                .
              </p>
            </div>
            <div className="w-full lg:w-auto lg:min-w-[380px]">
              <NewsletterForm
                variant="compact"
                idPrefix="home-capture"
                placeholder="you@company.com"
                buttonText="Subscribe"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section data-track-section="home_closing_cta" className="py-24 md:py-32 px-6">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif mb-6 tracking-tight text-[#141413]">
            Ready to build a repeatable sales engine?
          </h2>
          <p className="text-lg sm:text-xl text-[#3d3a34] mb-10">
            Tell me where things are sticking and we&apos;ll figure out the fastest path forward.
          </p>
          <Link
            href="/advisory#contact"
            data-track-cta="home_closing_work_with_me"
            className="inline-block px-7 py-3.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors"
          >
            Work With Me
          </Link>
        </div>
      </section>
    </div>
  );
}
