import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CASE_STUDIES, getCaseStudyBySlug } from '@/data/caseStudies';

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) return { title: 'Case Study Not Found' };

  return {
    title: `${study.company}: ${study.headlineMetric} — Case Study`,
    description: study.summary,
    alternates: {
      canonical: `/case-studies/${study.slug}`,
    },
    openGraph: {
      title: `${study.company} — ${study.headlineMetric} | Scott Leese Consulting`,
      description: study.summary,
    },
  };
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) notFound();

  const otherStudies = CASE_STUDIES.filter((c) => c.slug !== study.slug).slice(0, 3);
  const pageUrl = `https://www.scottleese.com/case-studies/${study.slug}`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      headline: `${study.company}: ${study.headlineMetric} (${study.engagement})`,
      description: study.summary,
      author: { '@id': 'https://www.scottleese.com/#scott-leese' },
      publisher: { '@id': 'https://www.scottleese.com/#organization' },
      datePublished: '2025-06-01',
      dateModified: '2026-12-01',
      mainEntityOfPage: pageUrl,
    },
    {
      '@type': 'Review',
      itemReviewed: { '@id': 'https://www.scottleese.com/#organization' },
      author: {
        '@type': 'Person',
        name: study.personName,
        jobTitle: study.personRole,
      },
      reviewBody: study.quote,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: '5',
        bestRating: '5',
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.scottleese.com' },
        { '@type': 'ListItem', position: 2, name: 'Case Studies', item: 'https://www.scottleese.com/case-studies' },
        { '@type': 'ListItem', position: 3, name: study.company, item: pageUrl },
      ],
    },
  ];

  if (study.videoId) {
    graph.push({
      '@type': 'VideoObject',
      name: `${study.company} Client Case Study: ${study.headlineMetric} — ${study.personName}`,
      description: `${study.summary} "${study.quote}"`,
      thumbnailUrl: study.thumbUrl
        ? `https://www.scottleese.com${study.thumbUrl}`
        : `https://img.youtube.com/vi/${study.videoId}/hqdefault.jpg`,
      uploadDate: '2025-06-01T00:00:00Z',
      embedUrl: `https://www.youtube.com/embed/${study.videoId}`,
      contentUrl: `https://www.youtube.com/watch?v=${study.videoId}`,
      publisher: { '@id': 'https://www.scottleese.com/#organization' },
    });
  }

  const caseStudyJsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pt-32 pb-24 px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(caseStudyJsonLd) }}
      />
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Link
            href="/case-studies"
            className="text-sm text-[#6b665e] hover:text-[#141413] transition-colors"
          >
            &larr; All case studies
          </Link>
        </div>

        <header data-track-section="case_study_hero" className="mb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b665e] mb-3">
            <span className="font-medium text-[#3d3a34]">{study.shortTag}</span>
            <span>&middot;</span>
            <span>
              {study.engagement} &middot; {study.timeframe}
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif tracking-tight leading-[1.08] mb-4 text-[#141413]">
            {study.company}: {study.headlineMetric}
          </h1>
          <p className="text-base sm:text-lg text-[#3d3a34] leading-relaxed">
            {study.summary}
          </p>
        </header>

        {/* Embedded Client Video (if available) */}
        {study.videoId && (
          <section data-track-section="case_study_video" className="mb-10">
            <div className="aspect-video w-full bg-[#141413] rounded-lg overflow-hidden border border-[#141413]/[0.09]">
              <iframe
                src={`https://www.youtube.com/embed/${study.videoId}`}
                title={`${study.company} — ${study.personName}`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </section>
        )}

        {/* Client Quote */}
        <blockquote data-track-section="case_study_quote" className="rounded-lg border border-[#141413]/[0.08] p-7 sm:p-8 mb-12 bg-[#f0eee6]">
          <p className="font-serif text-xl sm:text-2xl text-[#141413] leading-relaxed mb-5">
            &ldquo;{study.quote}&rdquo;
          </p>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={study.avatarUrl}
              alt={study.personName}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-[#141413]/10"
            />
            <div>
              <div className="text-sm font-medium text-[#141413]">{study.personName}</div>
              <div className="text-xs text-[#6b665e]">{study.personRole}</div>
            </div>
          </div>
        </blockquote>

        {/* 3-Stage Breakdown */}
        <div data-track-section="case_study_breakdown" className="space-y-5 mb-12">
          <section className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-3">01 &middot; Where they started</div>
            <ul className="space-y-2.5 text-sm text-[#3d3a34] leading-relaxed">
              {study.beforeBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#6b665e] mt-0.5">&bull;</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs text-[#6b665e] mb-3">02 &middot; What we built together</div>
            <ul className="space-y-2.5 text-sm text-[#3d3a34] leading-relaxed">
              {study.whatChangedBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#6b665e] mt-0.5">&bull;</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white rounded-lg border border-[#141413]/20 p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="text-xs font-medium text-[#141413] mb-3">03 &middot; Verified result</div>
            <ul className="space-y-2.5 text-sm text-[#141413] leading-relaxed">
              {study.outcomeBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#6b665e] mt-0.5">&rarr;</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Scott Takeaway */}
        <section data-track-section="case_study_takeaway" className="border-t border-b border-[#141413]/[0.09] py-8 mb-12">
          <div className="text-xs text-[#6b665e] mb-2">Operator takeaway</div>
          <p className="font-serif text-xl text-[#141413] leading-relaxed">{study.takeaway}</p>
        </section>

        {/* Conversion CTA */}
        <section data-track-section="case_study_cta" className="bg-[#141413] text-[#faf9f5] rounded-xl p-8 sm:p-10 mb-14">
          <div className="text-xs text-white/60 mb-2">For $500K–$25M B2B teams</div>
          <h2 className="text-2xl sm:text-3xl font-serif text-white mb-2">
            Dealing with the same bottleneck right now?
          </h2>
          <p className="text-sm text-white/75 mb-6 leading-relaxed">
            Work directly with Scott Leese Consulting on your sales playbooks, CRM &amp; RevOps foundation, and next key hires.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/advisory#contact"
              className="px-6 py-3 rounded-lg bg-[#faf9f5] hover:bg-white text-[#141413] text-sm font-medium transition-colors"
            >
              Work With Scott
            </Link>
            <Link
              href="/advisory#pricing"
              className="text-sm font-medium text-white/75 hover:text-white transition-colors"
            >
              View plans &amp; pricing &rarr;
            </Link>
          </div>
        </section>

        {/* More Case Studies */}
        <section>
          <div className="text-xs text-[#6b665e] mb-4">More client outcomes</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {otherStudies.map((other) => (
              <Link
                key={other.slug}
                href={`/case-studies/${other.slug}`}
                className="bg-white rounded-lg border border-[#141413]/[0.09] p-5 hover:border-[#141413]/25 transition-colors block shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div className="text-xs font-medium text-[#6b665e] mb-1">
                  {other.company}
                </div>
                <div className="font-serif text-lg text-[#141413] leading-snug mb-2">
                  {other.headlineMetric}
                </div>
                <span className="text-xs text-[#3d3a34]">Read story &rarr;</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
