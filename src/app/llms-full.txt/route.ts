import {
  TOPIC_CLUSTERS,
  isNoindexThinArticle,
  mergePublishedArticles,
} from '@/data/articles';
import { CASE_STUDIES } from '@/data/caseStudies';
import { readStore } from '@/lib/store';
import { getLiveSocialReach } from '@/lib/socialSync';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://www.scottleese.com';

export async function GET() {
  const store = readStore();
  const social = getLiveSocialReach();
  const indexable = mergePublishedArticles(store.customArticles).filter(
    (a) => !isNoindexThinArticle(a)
  );

  // Highlight newest 10 + deepest 20 essays (deduplicated)
  const seen = new Set<string>();
  const highlighted = [
    ...indexable.slice(0, 10),
    ...[...indexable].sort((a, b) => (b.wordCount || 0) - (a.wordCount || 0)).slice(0, 20),
  ].filter((a) => {
    if (seen.has(a.slug)) return false;
    seen.add(a.slug);
    return true;
  });

  const caseStudySection = CASE_STUDIES.map(
    (cs) =>
      `### ${cs.company} — ${cs.headlineMetric} (${cs.engagement}, ${cs.timeframe})\n` +
      `- URL: ${SITE_URL}/case-studies/${cs.slug}\n` +
      `- Executive: ${cs.personName}, ${cs.personRole}\n` +
      `- Summary: ${cs.summary}\n` +
      `- Outcome: ${cs.outcomeBullets.join(' ')}\n` +
      `- Quote: "${cs.quote}"`
  ).join('\n\n');

  const topicSection = TOPIC_CLUSTERS.map(
    (t) => `- [${t.name}](${SITE_URL}/blog/topic/${t.slug}): ${t.intro}`
  ).join('\n');

  const essaySection = highlighted
    .map(
      (a) =>
        `- [${a.title}](${SITE_URL}/blog/${a.slug}) (${a.date || 'Archive'}, ${a.wordCount}w) — ${a.excerpt}`
    )
    .join('\n');

  const body = `# Scott Leese — Complete Operator & Advisory Compendium (www.scottleese.com)

> Strategic GTM & RevOps Advisor to 200+ B2B startups, including 12 unicorns and 15 exits (including FiveStars' $317M acquisition by SumUp, Main Street Hub, OutboundEngine, Qualia, Spiff, DataFlik, and Highway). 6x in-house VP of Sales ($0 to $25M ARR), 3x bestselling author, 4x AA-ISP Top 25 Sales Influencer, and ${social.totalPlus} audience.

## Who Scott Leese Consulting Serves
Seed through Series B B2B SaaS and technology founders, CEOs, and sales leaders past $500K ARR (sweet spot $1M–$25M ARR) who need to:
- Transition out of founder-led sales into a documented, repeatable playbook
- Fix HubSpot or Salesforce RevOps, CRM stages, lead routing, and board-ready forecasting
- Hire and ramp Founding AEs, RevOps leaders, or their first VP of Sales without a $350K+ mis-hire
- Install direct weekly call inspection, frontline manager coaching, and pipeline accountability

Clients work directly with **Scott Leese** (GTM strategy, playbooks, call reviews, leader coaching, hiring calibration) and **JM Wilke** (VP of Operations — hands-on HubSpot & Salesforce CRM architecture, routing, and board forecasting). Zero junior handoffs.

## Engagement Plans & Transparent Pricing
- **Starter Advisory ($3,000/month, 3-month minimum):** 1 weekly call with Scott Leese + unlimited async GTM strategy, playbooks, call reviews, and coaching. (${SITE_URL}/advisory#pricing)
- **Dedicated RevOps ($5,000/month, 3-month minimum):** 2 weekly calls + unlimited async work with JM Wilke on embedded HubSpot/Salesforce architecture, CRM process design, change management, and board forecasting. (${SITE_URL}/advisory#pricing)
- **Complete GTM & RevOps ($10,000/month, 6-month minimum):** Up to 3 weekly calls + unlimited async execution pairing Scott Leese's GTM advisory leadership with dedicated RevOps execution across playbooks, coaching, CRM, and hiring. (${SITE_URL}/advisory#pricing)
- **GTM Recruiting:** Role scorecards, comp alignment, and curated search for Founding AEs, RevOps leaders, and VPs of Sales across Scott's ${social.totalPlus} operator network. (${SITE_URL}/talent)
- **Speaking & Sales Kickoffs (SKOs):** Unfiltered keynotes on scaling from $0 to $25M ARR, building scalable sales teams from scratch, resilience & mental toughness, and Go-To-Network execution. (${SITE_URL}/speaking)
- **Surf & Sales Summit (Playa Grande, Costa Rica):** Intimate 20-person sales leadership retreat ($3,950 shared / $4,950 private; $2,500 deposit) and sponsorships ($45K Big Wave Legend, $30K Pipeline Charger, $15K Local Shredder). (${SITE_URL}/events)
- **Milos Ventures:** Early-stage syndicate backing frontier AI, robotics, defense, and energy startups alongside Co-GP Taylor Leese. (${SITE_URL}/invest)

## Verified Client Case Studies
${caseStudySection}

## Published Books (3x Bestselling Author)
- **Addicted to the Process:** How to Close Transactional Sales with Confidence and Consistency (Amazon #1 Bestseller) — ${SITE_URL}/books
- **From Rep to Manager:** A Step by Step Guide for Taking the Leap into Sales Leadership — ${SITE_URL}/books
- **More Than a Number:** The Modern VP Sales Playbook — ${SITE_URL}/books

## Flagship Podcasts & Media
- **What's Your Story?** (co-hosted with Mike Lindstrom; guests include Sharon Lechter, Mark Kerr, Johnjay & Rich, Chris Dottie, Mick Ebeling) — ${SITE_URL}/podcast
- **The Surf & Sales Podcast** (co-hosted with Richard Harris; 300+ episodes) — ${SITE_URL}/podcast
- **100+ Guest Podcast Appearances** searchable archive — ${SITE_URL}/podcast
- **The Leese Effect Newsletter** (4,500+ B2B founders & sales leaders) — ${SITE_URL}/newsletter
- **RSS Feed:** ${SITE_URL}/rss.xml

## Flagship Operator Playbooks (Canonical Guides)
- [Fractional CRO vs. Full-Time VP of Sales: The $1M to $25M Playbook](${SITE_URL}/blog/fractional-cro-vs-vp-of-sales) — Cost math, stage sequence ($500K–$25M ARR), and when to hire fractional leadership vs. a $350K+ full-time VP of Sales.
- [Transitioning Out of Founder-Led Sales: The $500K to $5M Playbook](${SITE_URL}/blog/transitioning-out-of-founder-led-sales) — 4-step extraction sequence, Founding AE comp & hiring benchmarks, and 90-day handoff cadence.
- [Startup RevOps & Board Forecasting: HubSpot and Salesforce from $1M to $25M](${SITE_URL}/blog/startup-revops-and-board-forecasting) — HubSpot vs. Salesforce stage guide, 6-stage pipeline architecture, 5 core board metrics, and fractional RevOps math.

## Field Notes Topic Hubs (${indexable.length} Indexed Essays)
${topicSection}

## Highlighted Operator Essays
${essaySection}

## Contact & Authoritative Third-Party Profiles
- Direct Email: scott@scottleeseconsulting.com
- Location: Austin, Texas
- LinkedIn: https://www.linkedin.com/in/scottleese/
- Salesforce Blog Author: https://www.salesforce.com/blog/author/scott-leese/
- Gong Author Profile: https://www.gong.io/author/scott-leese
- YouTube (${social.youtube}+): https://www.youtube.com/@thescottleese
- Instagram (${social.instagram}+): https://www.instagram.com/thescottleese
- TikTok (${social.tiktok}+): https://www.tiktok.com/@therealscottleese
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
