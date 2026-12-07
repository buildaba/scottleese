import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import NewsletterForm from '@/components/NewsletterForm';
import {
  TOPIC_CLUSTERS,
  getTopicClusterBySlug,
  getArticlesByTopic,
  mergePublishedArticles,
} from '@/data/articles';
import { CASE_STUDIES } from '@/data/caseStudies';
import { readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return TOPIC_CLUSTERS.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopicClusterBySlug(slug);
  if (!topic) {
    return {
      title: 'Topic Not Found',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: topic.seoTitle,
    description: topic.seoDescription,
    alternates: {
      canonical: `/blog/topic/${topic.slug}`,
    },
    openGraph: {
      title: `${topic.seoTitle} | Scott Leese`,
      description: topic.seoDescription,
      url: `https://www.scottleese.com/blog/topic/${topic.slug}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${topic.seoTitle} | Scott Leese`,
      description: topic.seoDescription,
    },
  };
}

export default async function BlogTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getTopicClusterBySlug(slug);
  if (!topic) notFound();

  const store = readStore();
  const allArticles = mergePublishedArticles(store.customArticles);
  const topicArticles = getArticlesByTopic(topic.slug, allArticles, false);
  const relatedStudies = CASE_STUDIES.filter((c) =>
    topic.caseStudySlugs.includes(c.slug)
  );
  const otherTopics = TOPIC_CLUSTERS.filter((t) => t.slug !== topic.slug);

  const pageUrl = `https://www.scottleese.com/blog/topic/${topic.slug}`;
  const topicJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: topic.name,
        description: topic.seoDescription,
        url: pageUrl,
        author: { '@id': 'https://www.scottleese.com/#scott-leese' },
        publisher: { '@id': 'https://www.scottleese.com/#organization' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: topicArticles.length,
          itemListElement: topicArticles.slice(0, 30).map((a, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `https://www.scottleese.com/blog/${a.slug}`,
            name: a.title,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.scottleese.com',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Field Notes',
            item: 'https://www.scottleese.com/blog',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: topic.name,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(topicJsonLd) }}
      />

      {/* Breadcrumb Bar */}
      <div className="pt-28 pb-5 px-6 border-b border-[#141413]/[0.09]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#6b665e]">
          <div className="flex items-center gap-2.5">
            <Link
              href="/blog"
              className="hover:text-[#141413] transition-colors font-medium text-[#3d3a34]"
            >
              &larr; All Field Notes
            </Link>
            <span className="text-[#141413]/20">/</span>
            <span className="text-[#141413] font-medium">{topic.shortLabel}</span>
          </div>
          <span>{topicArticles.length} indexed essays</span>
        </div>
      </div>

      {/* Topic Header */}
      <header className="py-16 md:py-20 px-6 border-b border-[#141413]/[0.09] bg-[#f5f4ed]">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs text-[#6b665e] mb-4">
            Field Notes Topic Hub &middot; Scott Leese
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif tracking-tight text-[#141413] leading-[1.08] mb-6">
            {topic.name}
          </h1>
          <p className="text-lg text-[#3d3a34] leading-relaxed max-w-3xl mb-8">
            {topic.intro}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={topic.primaryCta.href}
              className="px-6 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] text-sm font-medium transition-colors"
            >
              {topic.primaryCta.label} &rarr;
            </Link>
            <Link
              href={topic.secondaryCta.href}
              className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] text-sm font-medium transition-colors"
            >
              {topic.secondaryCta.label}
            </Link>
          </div>
        </div>
      </header>

      {/* Related Case Studies Strip */}
      {relatedStudies.length > 0 && (
        <section className="py-12 px-6 border-b border-[#141413]/[0.09]">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-sm font-medium text-[#6b665e]">
                Related client proof
              </h2>
              <Link
                href="/case-studies"
                className="text-xs font-medium text-[#3d3a34] hover:text-[#141413] transition-colors"
              >
                All case studies &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedStudies.map((study) => (
                <Link
                  key={study.slug}
                  href={`/case-studies/${study.slug}`}
                  className="bg-white rounded-lg border border-[#141413]/[0.09] p-5 hover:border-[#141413]/25 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="text-xs text-[#6b665e] mb-1">{study.company}</div>
                  <div className="text-xl font-serif text-[#141413] mb-2">
                    {study.headlineMetric}
                  </div>
                  <p className="text-xs text-[#3d3a34] line-clamp-2 leading-relaxed">
                    {study.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full Crawlable Essay Directory for This Topic */}
      <section className="py-16 px-6 max-w-6xl mx-auto">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#6b665e] mb-1">Complete reading list</p>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#141413]">
              All {topicArticles.length} essays on {topic.shortLabel}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topicArticles.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between group hover:border-[#141413]/25 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-medium rounded-md bg-[#f0eee6] px-2.5 py-1 text-[#3d3a34]">
                    {post.category}
                  </span>
                  <span className="text-xs text-[#6b665e]">{post.date}</span>
                </div>
                <h3 className="text-2xl font-serif text-[#141413] mb-3 leading-snug group-hover:underline underline-offset-4 decoration-[#141413]/25">
                  {post.title}
                </h3>
                <p className="text-sm text-[#3d3a34] leading-relaxed mb-6 line-clamp-3">
                  {post.excerpt}
                </p>
              </div>
              <div className="pt-4 border-t border-[#141413]/[0.07] flex items-center justify-between">
                <span className="text-xs text-[#6b665e]">
                  {post.wordCount} words &middot; {post.readTime}
                </span>
                <span className="text-xs font-medium text-[#3d3a34] group-hover:text-[#141413] transition-colors">
                  Read &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Explore Other Topic Hubs */}
      <section className="py-16 px-6 border-t border-[#141413]/[0.09] bg-[#f5f4ed]">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs text-[#6b665e] mb-2">Browse by topic</p>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-7">
            More Field Notes hubs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherTopics.map((other) => {
              const count = getArticlesByTopic(other.slug, allArticles, false).length;
              return (
                <Link
                  key={other.slug}
                  href={`/blog/topic/${other.slug}`}
                  className="bg-white rounded-lg border border-[#141413]/[0.09] p-5 hover:border-[#141413]/25 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs text-[#6b665e] mb-1">
                      {count} essays
                    </div>
                    <div className="text-lg font-serif text-[#141413] leading-snug">
                      {other.name}
                    </div>
                  </div>
                  <div className="mt-3 text-xs font-medium text-[#3d3a34]">
                    Explore topic &rarr;
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-24 px-6 border-t border-[#141413]/[0.09]">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <h2 className="text-3xl md:text-5xl font-serif tracking-tight mb-5 text-[#141413]">
            Get The Leese Effect every Thursday.
          </h2>
          <p className="text-base sm:text-lg text-[#3d3a34] mb-10">
            Join 4,500+ founders, VPs of Sales, and operators getting straight notes like these in their inbox.
          </p>
          <NewsletterForm
            variant="bottom"
            idPrefix={`topic-${topic.slug}`}
            placeholder="you@company.com"
            buttonText="Subscribe Free"
          />
        </div>
      </section>
    </div>
  );
}
