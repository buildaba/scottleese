import type { Metadata } from 'next';
import NewsletterForm from '@/components/NewsletterForm';
import NewsletterIssues from './NewsletterIssues';
import { ALL_ARTICLES } from '@/data/articles';

export const metadata: Metadata = {
  title: {
    absolute: 'The Leese Effect Newsletter | Scott Leese',
  },
  description:
    'Weekly sales, GTM, and leadership notes from Scott Leese. Join 4,500+ founders and sales leaders.',
  alternates: {
    canonical: '/newsletter',
  },
};

const valueCards = [
  {
    num: '01',
    title: 'GTM Playbooks',
    details:
      'Proven frameworks on ICP positioning, sales motion design, outbound engines, and enterprise deal velocity.',
  },
  {
    num: '02',
    title: 'Sales Insights',
    details:
      'Real objection handling, cold outreach breakdowns, multi-threading tactics, and honest pipeline inspection.',
  },
  {
    num: '03',
    title: 'Leadership Lessons',
    details:
      'Hiring strong reps, navigating missed quotas, building real accountability, and coaching first-time managers.',
  },
  {
    num: '04',
    title: 'Market Reality',
    details:
      'Shifts in buyer behavior, venture expectations, AI tools that actually hold up, and what is working now.',
  },
];

export default function NewsletterPage() {
  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      {/* Architectural Hero */}
      <section className="pt-32 pb-16 md:pt-44 md:pb-20 px-6 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-5">Every Thursday morning</p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          The Leese Effect
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] mb-10 max-w-2xl mx-auto leading-relaxed">
          Weekly notes on B2B sales, leadership, and scaling from $0 to $25M. Written from 20+ years in the seat.
        </p>

        <div className="mb-14 flex justify-center">
          <NewsletterForm
            variant="hero"
            idPrefix="hero"
            placeholder="you@company.com"
            buttonText="Join Free"
          />
        </div>

        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-6 py-8 border-y border-[#141413]/[0.09]">
          <div>
            <div className="text-2xl sm:text-3xl font-serif text-[#141413]">4,500+</div>
            <div className="text-xs text-[#6b665e] mt-1">Subscribers</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-serif text-[#141413]">{ALL_ARTICLES.length}</div>
            <div className="text-xs text-[#6b665e] mt-1">Published issues</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-serif text-[#141413]">Weekly</div>
            <div className="text-xs text-[#6b665e] mt-1">Thursdays</div>
          </div>
        </div>
      </section>

      {/* What You'll Get — Unboxed 4-Column Grid */}
      <section className="py-20 px-6 max-w-5xl mx-auto">
        <div className="max-w-xl mb-12">
          <p className="text-sm text-[#6b665e] mb-2">Inside every note</p>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
            Straight operator notes—zero filler.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {valueCards.map((card) => (
            <div key={card.title}>
              <div className="text-xs text-[#6b665e] mb-2">{card.num}</div>
              <h3 className="text-xl font-serif text-[#141413] mb-2">{card.title}</h3>
              <p className="text-sm text-[#3d3a34] leading-relaxed">{card.details}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Issues */}
      <section className="py-20 px-6 border-t border-[#141413]/[0.09]">
        <div className="max-w-5xl mx-auto">
          <div className="mb-10">
            <p className="text-sm text-[#6b665e] mb-2">Archive preview</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
              Recent issues
            </h2>
          </div>
          <NewsletterIssues />
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 md:py-28 px-6 border-t border-[#141413]/[0.09]">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight mb-5 text-[#141413]">
            Don&apos;t miss the next issue.
          </h2>
          <p className="text-base sm:text-lg text-[#3d3a34] mb-10 max-w-xl">
            Always free, delivered every Thursday to 4,500+ founders, CROs, and sales leaders.
          </p>
          <NewsletterForm
            variant="bottom"
            idPrefix="bottom"
            placeholder="you@company.com"
            buttonText="Subscribe"
          />
        </div>
      </section>
    </div>
  );
}
