import Link from 'next/link';
import NewsletterForm from '@/components/NewsletterForm';
import { ALL_ARTICLES } from '@/data/articles';
import { readStore } from '@/lib/store';
import BlogArchiveClient from './BlogArchiveClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Field Notes & Newsletter Archive',
  description:
    'Read all verbatim editions of The Leese Effect by Scott Leese: tactical sales playbooks, GTM strategy, hiring VPs of Sales, and scaling from $0 to $25M.',
  alternates: {
    canonical: '/blog',
  },
};

export default function BlogPage() {
  const store = readStore();
  const combinedArticles = [...store.customArticles, ...ALL_ARTICLES];

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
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
          .
        </p>
      </section>

      {/* Interactive Searchable & Filterable Archive of All Real Articles */}
      <BlogArchiveClient articles={combinedArticles} />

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
