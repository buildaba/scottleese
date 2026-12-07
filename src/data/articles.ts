import articlesData from './articles.json';

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface Article {
  slug: string;
  title: string;
  category: string;
  date: string;
  updatedDate?: string;
  readTime: string;
  wordCount: number;
  excerpt: string;
  contentHtml: string;
  faqs?: ArticleFaq[];
}

export interface TopicCluster {
  slug: string;
  name: string;
  shortLabel: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  caseStudySlugs: string[];
  keywords: string[];
}

export const TOPIC_CLUSTERS: TopicCluster[] = [
  {
    slug: 'gtm-and-scaling',
    name: 'GTM Strategy & Scaling ($0 to $25M)',
    shortLabel: 'GTM & Scaling',
    seoTitle: 'GTM Strategy & Scaling Startup Sales ($0 to $25M ARR)',
    seoDescription:
      'Operator essays by Scott Leese on transitioning out of founder-led sales, go-to-market strategy, ICP positioning, and scaling B2B SaaS startups from $1M to $25M ARR.',
    intro:
      'Lessons from advising 200+ B2B startups—including 12 unicorns and 15 exits—on breaking out of founder-led sales, sharpening ICP positioning, and building repeatable revenue engines.',
    primaryCta: { label: 'Explore GTM Advisory', href: '/advisory' },
    secondaryCta: { label: 'Read Client Case Studies', href: '/case-studies' },
    caseStudySlugs: ['dataflik', 'qued', 'highway'],
    keywords: [
      'gtm',
      'go-to-market',
      'go to market',
      'founder',
      'startup',
      'scale',
      'scaling',
      'icp',
      'product-market',
      'exit',
      'unicorn',
      'advisor',
      'consultant',
      'consulting',
      'arr',
      'revenue',
      'strategy',
      'enterprise',
      'board',
      'funding',
      'investor',
    ],
  },
  {
    slug: 'sales-leadership-and-hiring',
    name: 'Sales Leadership, VPs & Hiring',
    shortLabel: 'Leadership & Hiring',
    seoTitle: 'B2B Sales Leadership, VP of Sales & Founding AE Hiring Notes',
    seoDescription:
      'Field notes from 6x VP of Sales Scott Leese on hiring your first VP of Sales, interviewing Founding AEs, quota alignment, executive accountability, and building winning sales teams.',
    intro:
      'Hiring the wrong first sales leader or AE sets a startup back 12 months. These notes cover how to interview, score, onboard, and lead high-output B2B sales teams.',
    primaryCta: { label: 'Explore GTM Recruiting', href: '/talent' },
    secondaryCta: { label: 'Advisory & Coaching Plans', href: '/advisory' },
    caseStudySlugs: ['fivestars', 'constrafor', 'highway'],
    keywords: [
      'vp of sales',
      'vp sales',
      'hire',
      'hiring',
      'interview',
      'recruiting',
      'recruiter',
      'talent',
      'candidate',
      'leadership',
      'leader',
      'ceo',
      'cro',
      'executive',
      'firing',
      'onboarding',
      'comp',
      'compensation',
      'organizational',
      'diversity',
      'women in leadership',
    ],
  },
  {
    slug: 'revops-and-pipeline',
    name: 'RevOps, CRM & Pipeline Discipline',
    shortLabel: 'RevOps & Pipeline',
    seoTitle: 'Startup RevOps, Sales Ops, CRM & Pipeline Forecasting Notes',
    seoDescription:
      'Practical B2B RevOps and pipeline notes from Scott Leese on CRM architecture, sales process stages, forecasting accuracy, deal inspection, and revenue operations.',
    intro:
      'Most $1M–$10M startups do not have a lead problem—they have a CRM discipline, stage-definition, and pipeline-inspection problem. Here is how to build forecasting boards trust.',
    primaryCta: { label: 'Dedicated RevOps ($5K/mo)', href: '/advisory#pricing' },
    secondaryCta: { label: 'See DataFlik Case Study', href: '/case-studies/dataflik' },
    caseStudySlugs: ['dataflik', 'rsi', 'qued'],
    keywords: [
      'revops',
      'sales ops',
      'operations',
      'crm',
      'hubspot',
      'salesforce',
      'pipeline',
      'forecast',
      'forecasting',
      'metrics',
      'kpi',
      'process',
      'playbook',
      'stage',
      'funnel',
      'conversion',
      'quota',
      'unrealistic goals',
      'close a quarter',
      'quarter',
      'tech stack',
      'automation',
      'cadence',
      'activity',
      'reporting',
      'dashboard',
    ],
  },
  {
    slug: 'prospecting-and-closing',
    name: 'Prospecting, Outbound & Closing',
    shortLabel: 'Outbound & Closing',
    seoTitle: 'B2B Prospecting, Cold Outreach, Discovery & Closing Playbooks',
    seoDescription:
      'Tactical B2B sales notes by Scott Leese on cold calling, outbound email, capturing buyer attention, building trust, handling objections, and closing deals consistently.',
    intro:
      'Straight-line execution from the phone floor: capturing attention without gimmicks, earning buyer trust, running sharp discovery, and closing without discounting.',
    primaryCta: { label: 'Read Addicted to the Process', href: '/books' },
    secondaryCta: { label: 'Work With Scott', href: '/advisory#contact' },
    caseStudySlugs: ['rsi', 'constrafor', 'dataflik'],
    keywords: [
      'cold',
      'outbound',
      'email',
      'prospect',
      'prospecting',
      'close',
      'closing',
      'deal',
      'deals',
      'discovery',
      'objection',
      'pitch',
      'demo',
      'follow up',
      'follow-up',
      'no response',
      'attention',
      'trust',
      'buyer',
      'buyers',
      'negotiate',
      'negotiation',
      'selling',
      'salesperson',
      'salespeople',
      'sdr',
      'bdr',
    ],
  },
  {
    slug: 'sales-management-and-careers',
    name: 'From Rep to Manager & Sales Careers',
    shortLabel: 'Managers & Careers',
    seoTitle: 'From Rep to Sales Manager & B2B Sales Career Growth Notes',
    seoDescription:
      'Actionable guides from Scott Leese on moving from sales rep to manager, earning promotions, negotiating pay, finding mentors, and building a durable career in tech sales.',
    intro:
      'For ambitious account executives, frontline managers, and rising directors: how to earn the promotion, negotiate what you are worth, and lead reps without losing your edge.',
    primaryCta: { label: 'From Rep to Manager (Book)', href: '/books' },
    secondaryCta: { label: 'Join Our Talent Network', href: '/talent' },
    caseStudySlugs: ['fivestars', 'constrafor'],
    keywords: [
      'manager',
      'management',
      'promotion',
      'career',
      'job',
      'mentor',
      'mentorship',
      'rep to manager',
      'individual contributor',
      'paid',
      'worth',
      'salary',
      'resume',
      'coaching',
      'coach',
      'one-on-one',
      '1:1',
    ],
  },
  {
    slug: 'mindset-and-resilience',
    name: 'Mindset, Culture & Resilience',
    shortLabel: 'Mindset & Culture',
    seoTitle: 'Sales Mindset, Mental Toughness, Culture & Resilience Essays',
    seoDescription:
      'Unfiltered essays by Scott Leese on mental toughness in sales, avoiding burnout, transparent team culture, perspective, and sustaining high performance over decades.',
    intro:
      'Sales is a high-rejection craft. These notes cover mental toughness, transparent work culture, handling slumps, and staying sharp without burning out.',
    primaryCta: { label: 'Surf & Sales Summit', href: '/events' },
    secondaryCta: { label: 'Book Scott for Your SKO', href: '/speaking' },
    caseStudySlugs: ['fivestars', 'rsi'],
    keywords: [
      'mindset',
      'mental',
      'toughness',
      'burnout',
      'culture',
      'surf',
      'surfing',
      'perspective',
      'thick skin',
      'holding you back',
      'grief',
      'grieving',
      'regret',
      'regrets',
      'transparency',
      'consistency',
      'habits',
      'confidence',
      'ceiling',
      'tunnel',
      'zoomed out',
      'resilience',
      'community',
      'your story',
      'actual self',
    ],
  },
];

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

export function mergePublishedArticles(customArticles: Article[] = []): Article[] {
  const seen = new Set<string>();
  const merged: Article[] = [];
  for (const a of [...customArticles, ...ALL_ARTICLES]) {
    if (!a?.slug || seen.has(a.slug)) continue;
    seen.add(a.slug);
    merged.push(a);
  }
  return merged;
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

export function getTopicClusterBySlug(slug: string): TopicCluster | undefined {
  return TOPIC_CLUSTERS.find((t) => t.slug === slug);
}

function stripHtmlForMatching(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1400)
    .toLowerCase();
}

export function getArticleTopics(article: Article): TopicCluster[] {
  const titleAndMeta = `${article.title} ${article.excerpt} ${article.category}`.toLowerCase();
  const bodySample = stripHtmlForMatching(article.contentHtml);

  const scored = TOPIC_CLUSTERS.map((cluster) => {
    let score = 0;
    for (const kw of cluster.keywords) {
      if (titleAndMeta.includes(kw)) score += 4;
      else if (bodySample.includes(kw)) score += 1;
    }

    // Category priors for non-generic legacy categories
    if (article.category === 'Strategy' && cluster.slug === 'gtm-and-scaling') score += 5;
    if (article.category === 'Leadership' && cluster.slug === 'sales-leadership-and-hiring') score += 5;
    if (
      (article.category === 'Career Paths' ||
        article.category === 'Being an Individual Contributor') &&
      cluster.slug === 'sales-management-and-careers'
    ) {
      score += 5;
    }
    if (article.category === 'Personal Growth' && cluster.slug === 'mindset-and-resilience') {
      score += 5;
    }

    return { cluster, score };
  }).sort((a, b) => b.score - a.score);

  if (scored[0].score === 0) {
    return [TOPIC_CLUSTERS[0]];
  }
  const result = [scored[0].cluster];
  if (scored[1].score >= 3 && scored[1].score >= scored[0].score * 0.45) {
    result.push(scored[1].cluster);
  }
  return result;
}

export function getPrimaryTopicForArticle(article: Article): TopicCluster {
  return getArticleTopics(article)[0];
}

export function getArticlesByTopic(
  topicSlug: string,
  pool: Article[] = ALL_ARTICLES,
  includeNoindex = false
): Article[] {
  return pool.filter((article) => {
    if (!includeNoindex && isNoindexThinArticle(article)) return false;
    return getArticleTopics(article).some((t) => t.slug === topicSlug);
  });
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'your',
  'you',
  'are',
  'not',
  'have',
  'what',
  'how',
  'why',
  'when',
  'who',
  'about',
  'into',
  'more',
  'than',
  'will',
  'can',
  'just',
  'don',
  'dont',
  'its',
  'out',
  'all',
  'our',
  'their',
  'they',
  'them',
  'been',
  'being',
  'was',
  'were',
  'but',
  'one',
  'two',
  'new',
  'get',
  'make',
  'like',
  'time',
  'sales',
]);

function extractTokens(article: Article): Set<string> {
  const raw = `${article.title} ${article.excerpt}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ');
  const tokens = new Set<string>();
  for (const word of raw.split(/\s+/)) {
    if (word.length >= 3 && !STOP_WORDS.has(word)) {
      tokens.add(word);
    }
  }
  return tokens;
}

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Returns topic-relevant, well-distributed related essays so every indexable
 * post receives inbound internal links instead of concentrating links on the
 * same top 3 posts in a flat category.
 */
export function getRelatedArticles(
  currentSlug: string,
  category: string,
  limit = 6,
  pool: Article[] = ALL_ARTICLES
): Article[] {
  const indexable = pool.filter(
    (a) => a.slug !== currentSlug && !isNoindexThinArticle(a)
  );
  const current = pool.find((a) => a.slug === currentSlug);
  if (!current || indexable.length <= limit) {
    return indexable.slice(0, limit);
  }

  const currentTopics = new Set(getArticleTopics(current).map((t) => t.slug));
  const currentTokens = extractTokens(current);
  const currentIdx = pool.findIndex((a) => a.slug === currentSlug);
  const seed = hashSlug(currentSlug);

  const ranked = indexable.map((candidate, i) => {
    const candidateTopics = getArticleTopics(candidate);
    let score = 0;

    // Shared topic clusters
    for (const t of candidateTopics) {
      if (currentTopics.has(t.slug)) score += 6;
    }

    // Lexical overlap on title/excerpt
    const candTokens = extractTokens(candidate);
    let overlap = 0;
    for (const tok of candTokens) {
      if (currentTokens.has(tok)) overlap += 1;
    }
    score += Math.min(overlap * 3, 12);

    // Same legacy category mild tie-breaker
    if (candidate.category === category) score += 1;

    // Slight preference for deeper essays (>= 600w)
    if ((candidate.wordCount || 0) >= 600) score += 1.5;

    // Deterministic spread factor keyed to (currentSlug, candidate.slug)
    // breaks ties across the entire archive so deep essays earn inbound links
    const spread = ((hashSlug(`${currentSlug}:${candidate.slug}`) % 1000) / 1000) * 3.5;

    // Bonus for linking across archive distance (shortens crawl depth)
    const distanceBonus = Math.abs(i - Math.max(0, currentIdx)) > 15 ? 0.75 : 0;

    return {
      candidate,
      score: score + spread + distanceBonus,
      tie: (seed + i * 31) % 997,
    };
  });

  ranked.sort((a, b) => b.score - a.score || a.tie - b.tie);

  // Reserve up to 2 slots for deterministic coprime-stride ring neighbors across
  // the indexable archive so every essay is guaranteed inbound links (0 orphans)
  // while the top slots stay tightly topic- and keyword-matched.
  const allIndexable = pool.filter((a) => !isNoindexThinArticle(a));
  const myIndexablePos = allIndexable.findIndex((a) => a.slug === currentSlug);
  const ringPicks: Article[] = [];
  if (myIndexablePos >= 0 && allIndexable.length > limit + 2) {
    for (const stride of [7, 29]) {
      const target = allIndexable[(myIndexablePos + stride) % allIndexable.length];
      if (
        target &&
        target.slug !== currentSlug &&
        !ringPicks.some((r) => r.slug === target.slug)
      ) {
        ringPicks.push(target);
      }
    }
  }

  const picked: Article[] = [];
  const seenSlugs = new Set<string>();
  const semanticTarget = Math.max(1, limit - ringPicks.length);

  for (const r of ranked) {
    if (picked.length >= semanticTarget) break;
    if (seenSlugs.has(r.candidate.slug)) continue;
    seenSlugs.add(r.candidate.slug);
    picked.push(r.candidate);
  }

  for (const ringItem of ringPicks) {
    if (picked.length >= limit) break;
    if (seenSlugs.has(ringItem.slug)) continue;
    seenSlugs.add(ringItem.slug);
    picked.push(ringItem);
  }

  for (const r of ranked) {
    if (picked.length >= limit) break;
    if (seenSlugs.has(r.candidate.slug)) continue;
    seenSlugs.add(r.candidate.slug);
    picked.push(r.candidate);
  }

  return picked;
}

export function getRecommendedCaseStudySlug(article: Article): string {
  const primary = getPrimaryTopicForArticle(article);
  const slugs = primary.caseStudySlugs;
  if (!slugs.length) return 'dataflik';
  return slugs[hashSlug(article.slug) % slugs.length];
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
        { label: 'VP of Sales Runs', value: '6x ($0–$25M)' },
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
      href: '/advisory#contact',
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
