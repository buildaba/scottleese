import type { Metadata } from 'next';
import Link from 'next/link';
import NewsletterForm from '@/components/NewsletterForm';
import {
  TOPIC_CLUSTERS,
  getArticlesByTopic,
  mergePublishedArticles,
} from '@/data/articles';
import { readStore } from '@/lib/store';
import BlogArchiveClient from './BlogArchiveClient';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 24;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const { page: rawPage } = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(rawPage || '1', 10) || 1);
  const isPaginated = pageNum > 1;

  return {
    title: isPaginated
      ? `Field Notes & Newsletter Archive — Page ${pageNum}`
      : 'Field Notes & Newsletter Archive',
    description:
      'Read all verbatim editions of The Leese Effect by Scott Leese: tactical sales playbooks, GTM strategy, hiring VPs of Sales, and scaling from $0 to $25M.',
    alternates: {
      canonical: isPaginated ? `/blog?page=${pageNum}` : '/blog',
    },
  };
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: rawPage } = await searchParams;
  const store = readStore();
  const combinedArticles = mergePublishedArticles(store.customArticles);
  const totalPages = Math.max(1, Math.ceil(combinedArticles.length / PAGE_SIZE));
  const currentPage = Math.min(
    totalPages,
    Math.max(1, Number.parseInt(rawPage || '1', 10) || 1)
  );

  const topicCounts = TOPIC_CLUSTERS.map((topic) => ({
    slug: topic.slug,
    shortLabel: topic.shortLabel,
    count: getArticlesByTopic(topic.slug, combinedArticles, false).length,
  }));

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Field Notes — The Leese Effect Archive',
    description:
      'Tactical B2B sales playbooks, GTM strategy, RevOps, and sales leadership essays by Scott Leese.',
    url:
      currentPage > 1
        ? `https://www.scottleese.com/blog?page=${currentPage}`
        : 'https://www.scottleese.com/blog',
    author: { '@id': 'https://www.scottleese.com/#scott-leese' },
    publisher: { '@id': 'https://www.scottleese.com/#organization' },
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />

      {/* Hero Section */}
      <section className="pt-36 pb-16 px-6 md:px-12 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-4">
          The Complete Leese Effect Archive &middot; {combinedArticles.length} Published Essays
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          Field Notes
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] mb-9 max-w-2xl mx-auto leading-relaxed">
          Every tactical essay, cold-calling breakdown, leadership memo, and GTM playbook written by Scott Leese.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/advisory#contact"
            className="px-6 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] text-sm font-medium transition-colors"
          >
            Work With Scott &rarr;
          </Link>
          <Link
            href="/newsletter"
            className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] text-sm font-medium transition-colors"
          >
            Subscribe to Weekly Dispatches
          </Link>
        </div>

        {/* Crawlable Topic Hub Navigation */}
        <nav
          aria-label="Field Notes Topic Hubs"
          className="mt-10 pt-8 border-t border-[#141413]/[0.09]"
        >
          <p className="text-xs text-[#6b665e] mb-3.5">Browse by topic hub</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {topicCounts.map((topic) => (
              <Link
                key={topic.slug}
                href={`/blog/topic/${topic.slug}`}
                className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-white border border-[#141413]/12 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#3d3a34] hover:text-[#141413] transition-colors"
              >
                {topic.shortLabel} <span className="opacity-60">({topic.count})</span>
              </Link>
            ))}
          </div>
        </nav>

        <p className="text-xs text-[#6b665e] mt-6">
          Also published on{' '}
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
          {' '}&middot;{' '}
          <a
            href="/rss.xml"
            className="text-[#141413] underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413] transition-colors"
          >
            RSS Feed
          </a>
        </p>
      </section>

      {/* Interactive Searchable & Crawlable Paginated Archive */}
      <BlogArchiveClient
        articles={combinedArticles}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
      />

      {/* Newsletter Bottom CTA */}
      <section className="py-24 px-6 border-t border-[#141413]/[0.09]">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <h2 className="text-3xl md:text-5xl font-serif tracking-tight mb-5 text-[#141413]">
            Get articles like these in your inbox.
          </h2>
          <p className="text-base sm:text-lg text-[#3d3a34] mb-10">
            Join 4,500+ subscribers getting weekly insights on building scalable revenue engines.
          </p>
          <NewsletterForm
            variant="bottom"
            idPrefix="blog"
            placeholder="you@company.com"
            buttonText="Subscribe"
          />
        </div>
      </section>
    </div>
  );
}
