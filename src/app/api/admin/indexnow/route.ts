import { NextRequest, NextResponse } from 'next/server';
import {
  TOPIC_CLUSTERS,
  isNoindexThinArticle,
  mergePublishedArticles,
} from '@/data/articles';
import { CASE_STUDIES } from '@/data/caseStudies';
import { readStore } from '@/lib/store';
import { submitUrlsToIndexNow } from '@/lib/indexNow';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    let urls: string[] = Array.isArray(body?.urls) ? body.urls : [];

    if (urls.length === 0) {
      const store = readStore();
      const indexable = mergePublishedArticles(store.customArticles).filter(
        (a) => !isNoindexThinArticle(a)
      );
      urls = [
        '/',
        '/advisory',
        '/case-studies',
        '/talent',
        '/about',
        '/speaking',
        '/events',
        '/invest',
        '/media',
        '/podcast',
        '/books',
        '/newsletter',
        '/blog',
        ...TOPIC_CLUSTERS.map((t) => `/blog/topic/${t.slug}`),
        ...CASE_STUDIES.map((c) => `/case-studies/${c.slug}`),
        ...indexable.map((a) => `/blog/${a.slug}`),
      ];
    }

    const result = await submitUrlsToIndexNow(urls);
    return NextResponse.json(result, { status: result.error ? 502 : 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit IndexNow ping' }, { status: 500 });
  }
}
