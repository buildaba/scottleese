import {
  getPrimaryTopicForArticle,
  isNoindexThinArticle,
  mergePublishedArticles,
  toIsoDate,
} from '@/data/articles';
import { readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://www.scottleese.com';

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822(raw?: string): string {
  const iso = toIsoDate(raw);
  const d = iso ? new Date(`${iso}T14:00:00Z`) : new Date('2025-03-04T14:00:00Z');
  return Number.isNaN(d.getTime()) ? new Date('2025-03-04T14:00:00Z').toUTCString() : d.toUTCString();
}

export async function GET() {
  const store = readStore();
  const articles = mergePublishedArticles(store.customArticles).filter(
    (a) => !isNoindexThinArticle(a)
  );

  const lastBuildDate = articles[0]
    ? toRfc822(articles[0].updatedDate || articles[0].date)
    : new Date().toUTCString();

  const itemsXml = articles
    .slice(0, 60)
    .map((article) => {
      const link = `${SITE_URL}/blog/${article.slug}`;
      const topic = getPrimaryTopicForArticle(article);
      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${toRfc822(article.date)}</pubDate>
      <category>${escapeXml(topic.shortLabel)}</category>
      <author>scott@scottleeseconsulting.com (Scott Leese)</author>
      <description>${escapeXml(article.excerpt || article.title)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Scott Leese — The Leese Effect &amp; Field Notes</title>
    <link>${SITE_URL}/blog</link>
    <description>Operator essays by Scott Leese on B2B startup sales, transitioning out of founder-led sales, RevOps, hiring VPs of Sales, and scaling from $0 to $25M ARR.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
