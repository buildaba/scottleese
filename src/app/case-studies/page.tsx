import type { Metadata } from 'next';
import Link from 'next/link';
import { CASE_STUDIES } from '@/data/caseStudies';
import ExecutiveEndorsementsLedger from '@/components/ExecutiveEndorsementsLedger';

export const metadata: Metadata = {
  title: 'Client Case Studies ($1M to $25M+ ARR)',
  description:
    'Verified B2B client outcomes from Scott Leese Consulting: DataFlik ($2M to $6.9M ARR in 6 months), FiveStars ($317M exit), Highway (900+ enterprise accounts), Constrafor, Qued, and RSI.',
  alternates: {
    canonical: '/case-studies',
  },
};

export default function CaseStudiesIndexPage() {
  const indexJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Scott Leese Consulting Client Case Studies ($1M to $25M+ ARR)',
        url: 'https://www.scottleese.com/case-studies',
        description:
          'Verified B2B client outcomes across Complete ($10K/mo) and Executive Advisory engagements across 200+ founders advised.',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: CASE_STUDIES.map((study, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `${study.company}: ${study.headlineMetric}`,
            url: `https://www.scottleese.com/case-studies/${study.slug}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.scottleese.com' },
          { '@type': 'ListItem', position: 2, name: 'Case Studies', item: 'https://www.scottleese.com/case-studies' },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pt-32 pb-24 px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(indexJsonLd) }}
      />
      <div className="max-w-5xl mx-auto">
        <header data-track-section="case_studies_hero" className="mb-14">
          <p className="text-sm text-[#6b665e] mb-3">
            Client outcomes &middot; 200+ founders advised &middot; 12 unicorns &amp; 15 exits
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif tracking-tight leading-[1.06] mb-5 text-[#141413]">
            Real numbers from $1M to $25M+ teams.
          </h1>
          <p className="text-base sm:text-lg text-[#3d3a34] max-w-2xl leading-relaxed">
            Every engagement below paired direct sales leadership with hands-on CRM and process execution inside real B2B companies.
          </p>
        </header>

        <div data-track-section="case_studies_grid" className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          {CASE_STUDIES.map((study) => (
            <Link
              key={study.slug}
              href={`/case-studies/${study.slug}`}
              className="group bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 hover:border-[#141413]/25 transition-colors flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#6b665e] mb-4">
                  <span className="font-medium text-[#3d3a34]">{study.shortTag}</span>
                  <span>{study.timeframe}</span>
                </div>
                <h2 className="font-serif text-3xl text-[#141413] mb-1.5">
                  {study.company}
                </h2>
                <div className="text-base font-medium text-[#141413] mb-3">
                  {study.headlineMetric}
                </div>
                <p className="text-sm text-[#3d3a34] leading-relaxed">
                  {study.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#141413]/[0.07] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={study.avatarUrl}
                    alt={study.personName}
                    className="w-9 h-9 rounded-full object-cover ring-1 ring-[#141413]/10"
                  />
                  <div>
                    <div className="text-xs font-medium text-[#141413]">{study.personName}</div>
                    <div className="text-xs text-[#6b665e]">{study.personRole}</div>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#3d3a34] group-hover:text-[#141413] shrink-0 transition-colors">
                  {study.videoId ? 'Video + story →' : 'Read story →'}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Filterable Executive Endorsements */}
        <div data-track-section="case_studies_endorsements">
          <ExecutiveEndorsementsLedger />
        </div>

        {/* Bottom CTA */}
        <section data-track-section="case_studies_cta" className="rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-1.5">
              Want an honest read on your sales engine?
            </h2>
            <p className="text-sm text-[#3d3a34]">
              Work directly with Scott Leese Consulting across GTM strategy, playbooks, RevOps, and sales hiring.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              href="/advisory#contact"
              className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors"
            >
              Work With Scott
            </Link>
            <Link
              href="/advisory#pricing"
              className="px-5 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 text-sm font-medium text-[#141413] transition-colors"
            >
              View pricing &rarr;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
