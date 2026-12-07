import type { MetadataRoute } from "next";
import {
  TOPIC_CLUSTERS,
  isNoindexThinArticle,
  mergePublishedArticles,
  toIsoDate,
} from "@/data/articles";
import { CASE_STUDIES } from "@/data/caseStudies";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

const CORE_UPDATED = new Date("2026-12-07");
const ARCHIVE_FALLBACK = new Date("2025-03-04");

function parseArticleDate(raw?: string): Date {
  const iso = toIsoDate(raw);
  if (!iso) return ARCHIVE_FALLBACK;
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? ARCHIVE_FALLBACK : d;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.scottleese.com";
  const store = readStore();
  const allArticles = mergePublishedArticles(store.customArticles);
  const indexableArticles = allArticles.filter(
    (article) => !isNoindexThinArticle(article)
  );

  const newestArticleDate = indexableArticles.reduce<Date>((latest, article) => {
    const candidate = parseArticleDate(article.updatedDate || article.date);
    return candidate > latest ? candidate : latest;
  }, ARCHIVE_FALLBACK);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: CORE_UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/advisory`, lastModified: CORE_UPDATED, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/case-studies`, lastModified: CORE_UPDATED, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/talent`, lastModified: CORE_UPDATED, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: CORE_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/speaking`, lastModified: CORE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/events`, lastModified: CORE_UPDATED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/invest`, lastModified: CORE_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/media`, lastModified: CORE_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/podcast`, lastModified: CORE_UPDATED, changeFrequency: "weekly", priority: 0.75 },
    { url: `${baseUrl}/books`, lastModified: CORE_UPDATED, changeFrequency: "yearly", priority: 0.7 },
    { url: `${baseUrl}/newsletter`, lastModified: CORE_UPDATED, changeFrequency: "weekly", priority: 0.75 },
    { url: `${baseUrl}/blog`, lastModified: newestArticleDate, changeFrequency: "weekly", priority: 0.85 },
  ];

  const topicRoutes: MetadataRoute.Sitemap = TOPIC_CLUSTERS.map((topic) => ({
    url: `${baseUrl}/blog/topic/${topic.slug}`,
    lastModified: newestArticleDate,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const caseStudyRoutes: MetadataRoute.Sitemap = CASE_STUDIES.map((study) => ({
    url: `${baseUrl}/case-studies/${study.slug}`,
    lastModified: CORE_UPDATED,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const articleRoutes: MetadataRoute.Sitemap = indexableArticles.map((article) => ({
    url: `${baseUrl}/blog/${article.slug}`,
    lastModified: parseArticleDate(article.updatedDate || article.date),
    changeFrequency: "monthly",
    priority: (article.wordCount || 0) >= 800 ? 0.7 : 0.6,
  }));

  return [...staticRoutes, ...topicRoutes, ...caseStudyRoutes, ...articleRoutes];
}
