import articlesData from './articles.json';

export interface Article {
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  wordCount: number;
  excerpt: string;
  contentHtml: string;
}

export const ALL_ARTICLES: Article[] = articlesData as Article[];

// Thin <250w archive stubs excluded from search index & sitemap
const EXTRA_NOINDEX_STUB_SLUGS = new Set([
  'scaling-sales-teams-is-hard',
  'the-10-sins-of-sales-ops',
  'how-zendesks-jaimie-buss-is-able-to-forecast-revenue-within-1-at-a-500-million-company',
  'email-templates-you-can-use-to-close-more-deals',
  'the-secret-to-building-pipeline-in-2024',
  'just-go',
  'progress-on-gender-diversity-at-work-has-stalled',
  'quick-update',
  'motivation-in-2020',
  'roadmap-for-2020',
  'intention-attention-clubhouse',
]);

export function isNoindexThinArticle(article: Pick<Article, 'slug' | 'wordCount'>): boolean {
  if (EXTRA_NOINDEX_STUB_SLUGS.has(article.slug)) return true;
  return (article.wordCount || 0) < 250;
}

export function toIsoDate(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
}

export function getArticleBySlug(slug: string): Article | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

export function getRelatedArticles(currentSlug: string, category: string, limit = 3): Article[] {
  const indexable = ALL_ARTICLES.filter(
    (a) => a.slug !== currentSlug && !isNoindexThinArticle(a)
  );
  const sameCategory = indexable.filter((a) => a.category === category);
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = indexable.filter((a) => a.category !== category);
  return [...sameCategory, ...others].slice(0, limit);
}

export interface FunnelRecommendation {
  badge: string;
  headline: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  metrics: { label: string; value: string }[];
}

/**
 * Maps each article's topic/title/category to the highest-converting B2B funnel CTA
 * (Advisory, Recruiting, Surf & Sales Summit, or Speaking/SKO).
 */
export function getArticleFunnelRecommendation(article: Article): FunnelRecommendation {
  const text = `${article.title} ${article.excerpt} ${article.category}`.toLowerCase();

  // 1. Recruiting / Hiring / VP of Sales / Leadership -> Advisory & Recruiting
  if (
    text.includes('hire') ||
    text.includes('hiring') ||
    text.includes('vp of sales') ||
    text.includes('interview') ||
    text.includes('manager') ||
    text.includes('job') ||
    text.includes('recruiting') ||
    text.includes('team')
  ) {
    return {
      badge: 'Advisory, RevOps & Recruiting',
      headline: 'Hiring a VP of Sales or Founding AEs without burning $350K?',
      description:
        'Most early-stage sales hires fail because the playbook and CRM aren’t built yet. Lock down the revenue foundation with Scott Leese Consulting first, or tap our curated recruiting network when you’re ready to hire.',
      primaryCta: {
        label: 'Work With Scott →',
        href: '/advisory#contact',
      },
      secondaryCta: {
        label: 'Explore GTM Recruiting',
        href: '/talent',
      },
      metrics: [
        { label: 'Startups Advised', value: '200+' },
        { label: 'Unicorns / Exits', value: '12 / 15' },
        { label: 'G2 Rating', value: '4.8 / 5' },
      ],
    };
  }

  // 2. Surf / Retreat / Community / Mindset / Leadership Offsite -> Surf & Sales Summit
  if (
    text.includes('surf') ||
    text.includes('burnout') ||
    text.includes('time off') ||
    text.includes('community') ||
    text.includes('retreat') ||
    text.includes('culture')
  ) {
    return {
      badge: 'The Surf & Sales Summit • Playa Grande, Costa Rica',
      headline: 'Give yourself 5 days away from the grind with 20 sales leaders in Costa Rica.',
      description:
        'Skip the 5,000-person convention hall. Join Scott Leese, Richard Harris, and Jeff Coleman in Playa Grande for 5 days of small-group sales training, 1-on-1 coaching, and daily surfing—or sponsor the next summit.',
      primaryCta: {
        label: 'Reserve Your Surf & Sales Seat →',
        href: '/events#tickets',
      },
      secondaryCta: {
        label: '2026 Sponsorship Prospectus',
        href: '/events#sponsorships',
      },
      metrics: [
        { label: 'Cohort Size', value: '20 Seats' },
        { label: 'All-Inclusive', value: 'From $3,950' },
        { label: 'Sponsorships', value: '$15K–$45K' },
      ],
    };
  }

  // 3. Default -> Core GTM Advisory, RevOps & Fractional CRO ($3K / $5K / $10K plans)
  return {
    badge: 'Scott Leese Consulting • GTM Advisory & RevOps',
    headline: 'Want Scott in your corner building your $0 → $25M revenue engine?',
    description:
      'Stop guessing on ICP, outbound cadences, CRM architecture, and sales playbooks. Partner directly with Scott Leese Consulting across our Starter ($3K/mo), Dedicated RevOps ($5K/mo), or Complete ($10K/mo) retainers.',
    primaryCta: {
      label: 'Apply to Work With Scott →',
      href: '/advisory#get-started',
    },
    secondaryCta: {
      label: 'View $3K / $5K / $10K Plans',
      href: '/advisory#pricing',
    },
    metrics: [
      { label: 'Companies Advised', value: '200+' },
      { label: 'Unicorns & Exits', value: '12 Unicorns / 15 Exits' },
      { label: 'Retainer Tiers', value: '$3K – $10K/mo' },
    ],
  };
}
