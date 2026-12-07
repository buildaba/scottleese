'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { Article } from '@/data/articles';

const CATEGORIES = [
  'All',
  'Tactical Advice',
  'Personal Growth',
  'Leadership',
  'Strategy',
  'Being an Individual Contributor',
  'Career Paths',
  'News',
];

export default function BlogArchiveClient({
  articles,
  currentPage = 1,
  pageSize = 24,
}: {
  articles: Article[];
  currentPage?: number;
  pageSize?: number;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filteredVisibleCount, setFilteredVisibleCount] = useState<number>(pageSize);

  const isFiltered = selectedCategory !== 'All' || Boolean(searchQuery.trim());

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesCat =
        selectedCategory === 'All' || article.category === selectedCategory;
      if (!matchesCat) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q)
      );
    });
  }, [articles, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(articles.length / pageSize));
  const safePage = Math.min(totalPages, Math.max(1, currentPage));
  const startIdx = (safePage - 1) * pageSize;

  const visibleArticles = isFiltered
    ? filteredArticles.slice(0, filteredVisibleCount)
    : articles.slice(startIdx, startIdx + pageSize);

  const showFeatured = !isFiltered && safePage === 1 && visibleArticles.length > 0;
  const featuredArticle = showFeatured ? visibleArticles[0] : null;
  const gridArticles = showFeatured ? visibleArticles.slice(1) : visibleArticles;

  const pageHref = (p: number) => (p <= 1 ? '/blog' : `/blog?page=${p}`);

  return (
    <section className="py-12 px-6 max-w-6xl mx-auto border-t border-[#141413]/[0.09]">
      {/* Search + Category Filter Bar */}
      <div className="mb-10 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Category Filters */}
          <div className="flex overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap gap-2 -mx-6 px-6 sm:mx-0 sm:px-0 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? articles.length
                  : articles.filter((a) => a.category === cat).length;
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setFilteredVisibleCount(pageSize);
                  }}
                  className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                      : 'bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/35 hover:text-[#141413]'
                  }`}
                >
                  {cat} <span className="opacity-60">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setFilteredVisibleCount(pageSize);
              }}
              placeholder={`Search ${articles.length} articles...`}
              className="w-full px-4 py-2.5 rounded-lg text-sm bg-white border border-[#141413]/15 text-[#141413] placeholder:text-[#141413]/35 focus:outline-none focus:border-[#141413]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#6b665e] hover:text-[#141413] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#6b665e]">
          {isFiltered ? (
            <span>
              Showing {visibleArticles.length} of {filteredArticles.length} matching essays
            </span>
          ) : (
            <span>
              Showing {startIdx + 1}&ndash;{Math.min(startIdx + pageSize, articles.length)} of{' '}
              {articles.length} essays (Page {safePage} of {totalPages})
            </span>
          )}
          <span>From The Leese Effect archive</span>
        </div>
      </div>

      {visibleArticles.length === 0 ? (
        <div className="rounded-lg border border-[#141413]/[0.09] bg-white p-14 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <p className="text-2xl font-serif text-[#141413] mb-3">
            No articles matched &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-sm text-[#3d3a34] mb-6">
            Try searching for another keyword like &ldquo;pipeline&rdquo;, &ldquo;VP of Sales&rdquo;, &ldquo;cold calling&rdquo;, or &ldquo;compensation&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 rounded-lg bg-[#141413] text-[#faf9f5] text-sm font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Featured Latest Article Banner (Page 1 only) */}
          {featuredArticle && (
            <Link
              href={`/blog/${featuredArticle.slug}`}
              className="block mb-8 rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-8 md:p-10 group hover:border-[#141413]/20 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium rounded-md bg-[#141413] text-[#faf9f5] px-2.5 py-1">
                    Featured
                  </span>
                  <span className="text-xs font-medium rounded-md bg-white/90 px-2.5 py-1 text-[#3d3a34]">
                    {featuredArticle.category}
                  </span>
                </div>
                <span className="text-xs text-[#6b665e]">
                  {featuredArticle.date} &middot; {featuredArticle.readTime}
                </span>
              </div>

              <h2 className="text-3xl md:text-5xl font-serif text-[#141413] mb-4 leading-tight group-hover:underline underline-offset-4 decoration-[#141413]/25">
                {featuredArticle.title}
              </h2>
              <p className="text-base md:text-lg text-[#3d3a34] leading-relaxed max-w-4xl mb-7">
                {featuredArticle.excerpt}
              </p>

              <div className="pt-5 border-t border-[#141413]/[0.08] flex items-center justify-between">
                <span className="text-xs text-[#6b665e]">
                  By Scott Leese &middot; {featuredArticle.wordCount} words
                </span>
                <span className="text-sm font-medium text-[#141413] transition-colors">
                  Read article &rarr;
                </span>
              </div>
            </Link>
          )}

          {/* Clean Spaced Grid of Articles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {gridArticles.map((post) => (
              <Link
                href={`/blog/${post.slug}`}
                key={post.slug}
                className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between group hover:border-[#141413]/25 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-medium rounded-md bg-[#f0eee6] px-2.5 py-1 text-[#3d3a34]">
                      {post.category}
                    </span>
                    <span className="text-xs text-[#6b665e]">{post.date}</span>
                  </div>
                  <h3 className="text-2xl font-serif text-[#141413] mb-3 leading-snug group-hover:underline underline-offset-4 decoration-[#141413]/25">
                    {post.title}
                  </h3>
                  <p className="text-sm text-[#3d3a34] leading-relaxed mb-7 line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#141413]/[0.07] flex items-center justify-between">
                  <span className="text-xs text-[#6b665e]">{post.readTime}</span>
                  <span className="text-xs font-medium text-[#3d3a34] group-hover:text-[#141413] transition-colors">
                    Read &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Crawlable Server Pagination (when unfiltered) or Load More (when filtered) */}
          {isFiltered ? (
            filteredVisibleCount < filteredArticles.length && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setFilteredVisibleCount((prev) => prev + pageSize)}
                  className="px-7 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] text-sm font-medium transition-colors cursor-pointer"
                >
                  Load More Essays ({filteredArticles.length - filteredVisibleCount} remaining)
                </button>
              </div>
            )
          ) : (
            totalPages > 1 && (
              <nav
                aria-label="Field Notes Archive Pagination"
                className="mt-14 flex flex-wrap items-center justify-center gap-2"
              >
                {safePage > 1 && (
                  <Link
                    href={pageHref(safePage - 1)}
                    rel="prev"
                    className="px-4 py-2 rounded-lg text-xs font-medium bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] transition-colors"
                  >
                    &larr; Newer
                  </Link>
                )}

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => {
                  const active = p === safePage;
                  return (
                    <Link
                      key={p}
                      href={pageHref(p)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-9 h-9 rounded-lg text-xs font-medium inline-flex items-center justify-center border transition-colors ${
                        active
                          ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                          : 'bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/35 hover:text-[#141413]'
                      }`}
                    >
                      {p}
                    </Link>
                  );
                })}

                {safePage < totalPages && (
                  <Link
                    href={pageHref(safePage + 1)}
                    rel="next"
                    className="px-4 py-2 rounded-lg text-xs font-medium bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] transition-colors"
                  >
                    Older &rarr;
                  </Link>
                )}
              </nav>
            )
          )}
        </>
      )}
    </section>
  );
}
