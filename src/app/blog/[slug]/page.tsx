import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import NewsletterForm from '@/components/NewsletterForm';
import {
  ALL_ARTICLES,
  getArticleBySlug,
  getRelatedArticles,
  getArticleFunnelRecommendation,
  isNoindexThinArticle,
  toIsoDate,
} from '@/data/articles';
import { readStore } from '@/lib/store';

export const dynamicParams = true;

export function generateStaticParams() {
  return ALL_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = readStore();
  const article =
    store.customArticles.find((a) => a.slug === slug) || getArticleBySlug(slug);
  if (!article) {
    return {
      title: 'Article Not Found',
      robots: { index: false, follow: false },
    };
  }
  const shouldNoindex = isNoindexThinArticle(article);
  const isoDate = toIsoDate(article.date);
  return {
    title: `${article.title} | The Leese Effect`,
    description: article.excerpt,
    alternates: {
      canonical: `/blog/${article.slug}`,
    },
    ...(shouldNoindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${article.title} | Scott Leese`,
      description: article.excerpt,
      type: 'article',
      ...(isoDate ? { publishedTime: isoDate } : {}),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = readStore();
  const combinedArticles = [...store.customArticles, ...ALL_ARTICLES];
  const article = combinedArticles.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  const articleIndex = combinedArticles.findIndex((a) => a.slug === article.slug);
  const issueNumber = combinedArticles.length - articleIndex;
  const prevArticle =
    articleIndex < combinedArticles.length - 1 ? combinedArticles[articleIndex + 1] : null;
  const nextArticle = articleIndex > 0 ? combinedArticles[articleIndex - 1] : null;
  const relatedArticles = getRelatedArticles(article.slug, article.category, 3);
  const funnel = getArticleFunnelRecommendation(article);

  const isoDate = toIsoDate(article.date);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: article.title,
        description: article.excerpt || article.title,
        author: {
          '@type': 'Person',
          '@id': 'https://www.scottleese.com/#scott-leese',
          name: 'Scott Leese',
          url: 'https://www.scottleese.com/about',
        },
        publisher: {
          '@type': 'Organization',
          '@id': 'https://www.scottleese.com/#organization',
          name: 'Scott Leese Consulting',
          url: 'https://www.scottleese.com',
        },
        mainEntityOfPage: `https://www.scottleese.com/blog/${article.slug}`,
        wordCount: article.wordCount,
        articleSection: article.category,
        ...(isoDate ? { datePublished: isoDate } : {}),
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
            name: article.title,
            item: `https://www.scottleese.com/blog/${article.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Top Breadcrumb Bar */}
      <div className="pt-28 pb-5 px-6 border-b border-[#141413]/[0.09] bg-[#faf9f5]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#6b665e]">
          <div className="flex items-center gap-2.5">
            <Link href="/blog" className="hover:text-[#141413] transition-colors font-medium text-[#3d3a34]">
              &larr; All Field Notes ({ALL_ARTICLES.length})
            </Link>
            <span className="text-[#141413]/20">/</span>
            <span className="text-[#141413] font-medium">{article.category}</span>
          </div>
          <div className="flex items-center gap-3">
            <span>The Leese Effect &middot; Dispatch #{issueNumber}</span>
            <span className="hidden sm:inline text-[#141413]/20">&middot;</span>
            <span className="hidden sm:inline">{article.readTime}</span>
          </div>
        </div>
      </div>

      {/* Article Header */}
      <header className="py-14 md:py-20 px-6 border-b border-[#141413]/[0.09] bg-[#f5f4ed]">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center gap-3 mb-7">
            <span className="text-xs font-medium rounded-md border border-[#141413]/12 bg-white px-2.5 py-1 text-[#141413]">
              {article.category}
            </span>
            {article.date && (
              <span className="text-xs text-[#6b665e]">
                {article.date}
              </span>
            )}
            <span className="text-xs text-[#6b665e]">&middot;</span>
            <span className="text-xs text-[#6b665e]">
              {article.wordCount} words ({article.readTime})
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-serif tracking-tight text-[#141413] leading-[1.08] mb-7">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-lg md:text-xl text-[#3d3a34] leading-relaxed mb-9 max-w-3xl">
              {article.excerpt}
            </p>
          )}

          {/* Author & Quick Action Bar */}
          <div className="pt-7 border-t border-[#141413]/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/scott-avatar.jpg"
                alt="Scott Leese"
                className="w-11 h-11 rounded-full object-cover ring-1 ring-[#141413]/12"
              />
              <div>
                <div className="text-sm font-medium text-[#141413]">Scott Leese</div>
                <div className="text-xs text-[#6b665e]">
                  Founder &amp; CEO, Scott Leese Consulting &middot; 6x Sales Leader &middot; 3x Author
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/newsletter"
                className="shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-xs font-medium bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] transition-colors"
              >
                Subscribe Weekly
              </Link>
              <Link
                href={funnel.primaryCta.href}
                className="shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-xs font-medium bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] transition-colors"
              >
                Work With Scott &rarr;
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content + Sticky Conversion Sidebar */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Full Original Article Replica */}
          <article className="lg:col-span-8">
            <div
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: article.contentHtml }}
            />

            {/* Contextual Conversion Module */}
            <div className="mt-14 rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-7 md:p-10">
              <div className="text-xs text-[#6b665e] mb-2">
                {funnel.badge}
              </div>
              <h3 className="text-2xl md:text-4xl font-serif tracking-tight text-[#141413] mb-4 leading-tight">
                {funnel.headline}
              </h3>
              <p className="text-[#3d3a34] leading-relaxed mb-8">
                {funnel.description}
              </p>

              <div className="grid grid-cols-3 gap-4 py-6 mb-8 border-y border-[#141413]/[0.09]">
                {funnel.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-lg md:text-2xl font-serif text-[#141413]">{m.value}</div>
                    <div className="text-xs text-[#6b665e] mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={funnel.primaryCta.href}
                  className="px-6 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] text-sm font-medium text-center transition-colors"
                >
                  {funnel.primaryCta.label}
                </Link>
                <Link
                  href={funnel.secondaryCta.href}
                  className="px-6 py-3 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 text-[#141413] text-sm font-medium text-center transition-colors bg-white"
                >
                  {funnel.secondaryCta.label}
                </Link>
              </div>
            </div>

            {/* Prev / Next Dispatch Navigation */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prevArticle ? (
                <Link
                  href={`/blog/${prevArticle.slug}`}
                  className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 hover:border-[#141413]/25 transition-colors flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <span className="text-xs text-[#6b665e] mb-2">
                    &larr; Older essay
                  </span>
                  <span className="text-lg font-serif text-[#141413] leading-snug">
                    {prevArticle.title}
                  </span>
                </Link>
              ) : (
                <div className="bg-white rounded-lg border border-[#141413]/[0.06] p-6 opacity-40">
                  <span className="text-xs text-[#6b665e]">
                    First essay in archive
                  </span>
                </div>
              )}

              {nextArticle ? (
                <Link
                  href={`/blog/${nextArticle.slug}`}
                  className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 hover:border-[#141413]/25 transition-colors flex flex-col justify-between sm:text-right shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <span className="text-xs text-[#6b665e] mb-2">
                    Newer essay &rarr;
                  </span>
                  <span className="text-lg font-serif text-[#141413] leading-snug">
                    {nextArticle.title}
                  </span>
                </Link>
              ) : (
                <div className="bg-white rounded-lg border border-[#141413]/[0.06] p-6 sm:text-right opacity-40">
                  <span className="text-xs text-[#6b665e]">
                    Latest essay
                  </span>
                </div>
              )}
            </div>
          </article>

          {/* Right Column: Sticky Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-3 text-xs text-[#6b665e]">
                <span>Work with Scott</span>
                <span>★ 4.8/5 G2</span>
              </div>
              <h3 className="text-2xl font-serif text-[#141413] mb-3 leading-snug">
                Scale from $1M to $25M ARR without the expensive mistakes.
              </h3>
              <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
                Work directly with Scott Leese Consulting across GTM strategy, playbooks, RevOps, and sales leadership coaching.
              </p>

              <div className="space-y-3 mb-6 text-xs border-y border-[#141413]/[0.08] py-4">
                <div className="flex items-center justify-between">
                  <span className="text-[#3d3a34]">Starter Advisory (3-mo)</span>
                  <span className="font-medium text-[#141413]">$3,000/mo</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#3d3a34]">Dedicated RevOps (3-mo)</span>
                  <span className="font-medium text-[#141413]">$5,000/mo</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#3d3a34]">Complete Fractional (6-mo)</span>
                  <span className="font-medium text-[#141413]">$10,000/mo</span>
                </div>
              </div>

              <div className="space-y-3 text-center">
                <Link
                  href="/advisory#contact"
                  className="block w-full py-3 px-5 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] text-center text-sm font-medium transition-colors"
                >
                  Work With Scott &rarr;
                </Link>
                <Link
                  href="/case-studies"
                  className="inline-block text-xs text-[#3d3a34] hover:text-[#141413] underline underline-offset-4 transition-colors"
                >
                  Read client case studies &rarr;
                </Link>
              </div>
            </div>

            <div className="rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-7">
              <div className="text-xs text-[#6b665e] mb-2">
                Events &amp; keynotes
              </div>
              <h4 className="text-xl font-serif text-[#141413] mb-2">
                Surf &amp; Sales Summit &amp; Keynotes
              </h4>
              <p className="text-xs text-[#3d3a34] leading-relaxed mb-5">
                Join 20 sales leaders on the beach in Playa Grande, Costa Rica, sponsor the summit, or bring Scott to headline your next SKO.
              </p>
              <div className="flex flex-col gap-2.5 text-sm">
                <Link
                  href="/events"
                  className="font-medium text-[#141413] hover:opacity-70 transition-opacity"
                >
                  Surf &amp; Sales Costa Rica &rarr;
                </Link>
                <Link
                  href="/speaking"
                  className="font-medium text-[#141413] hover:opacity-70 transition-opacity"
                >
                  Book Scott for your SKO &rarr;
                </Link>
                <Link
                  href="/media"
                  className="font-medium text-[#141413] hover:opacity-70 transition-opacity"
                >
                  Media &amp; sponsorships &rarr;
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Dispatches */}
      <section className="py-20 px-6 border-t border-[#141413]/[0.09]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="text-sm text-[#6b665e] mb-2">Keep reading</div>
              <h2 className="text-3xl md:text-4xl font-serif tracking-tight text-[#141413]">
                More in {article.category}
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-sm font-medium text-[#3d3a34] hover:text-[#141413] transition-colors"
            >
              Browse all {ALL_ARTICLES.length} essays &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between group hover:border-[#141413]/25 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-medium rounded-md bg-[#f0eee6] px-2.5 py-1 text-[#3d3a34]">
                      {rel.category}
                    </span>
                    <span className="text-xs text-[#6b665e]">{rel.date}</span>
                  </div>
                  <h3 className="text-2xl font-serif text-[#141413] mb-3 leading-snug group-hover:underline underline-offset-4 decoration-[#141413]/25">
                    {rel.title}
                  </h3>
                  <p className="text-sm text-[#3d3a34] leading-relaxed mb-6 line-clamp-3">
                    {rel.excerpt}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#141413]/[0.07] flex items-center justify-between">
                  <span className="text-xs text-[#6b665e]">{rel.readTime}</span>
                  <span className="text-xs font-medium text-[#3d3a34] group-hover:text-[#141413] transition-colors">
                    Read &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Bottom CTA */}
      <section className="py-24 px-6 border-t border-[#141413]/[0.09]">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <h2 className="text-3xl md:text-5xl font-serif tracking-tight mb-5 text-[#141413]">
            Get The Leese Effect every Thursday.
          </h2>
          <p className="text-base sm:text-lg text-[#3d3a34] mb-10">
            Join 4,500+ founders, VPs of Sales, and operators getting real notes like this in their inbox.
          </p>
          <NewsletterForm
            variant="bottom"
            idPrefix={`post-${article.slug}`}
            placeholder="you@company.com"
            buttonText="Subscribe Free"
          />
        </div>
      </section>
    </div>
  );
}
