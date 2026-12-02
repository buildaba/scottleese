export interface CaseStudy {
  slug: string;
  company: string;
  headlineMetric: string;
  shortTag: string;
  engagement: string;
  timeframe: string;
  personName: string;
  personRole: string;
  avatarUrl: string;
  thumbUrl?: string;
  videoId?: string;
  summary: string;
  quote: string;
  beforeBullets: string[];
  whatChangedBullets: string[];
  outcomeBullets: string[];
  takeaway: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'dataflik',
    company: 'DataFlik',
    headlineMetric: '$2M to $6.9M ARR',
    shortTag: 'B2B SaaS • Complete',
    engagement: 'Complete ($10K/mo)',
    timeframe: '6 Months',
    personName: 'Mark Fleming',
    personRole: 'Leadership, DataFlik',
    avatarUrl: '/images/site/fleming-4ef712.jpg',
    thumbUrl: '/images/site/markfleming-61c13a.png',
    videoId: 'jZFGiWE1738',
    summary:
      'DataFlik came in at $2M ARR with pipeline living in spreadsheets and no repeatable playbook. Six months later, the team was on a $6.9M ARR trajectory with clean CRM stages and consistent execution.',
    quote:
      'We came in around $2M ARR running pipeline out of spreadsheets. Within six months of building the process and CRM with Scott and his team, we were on a $6.9M ARR trajectory.',
    beforeBullets: [
      'Pipeline lived across disconnected spreadsheets instead of one trusted CRM.',
      'Discovery and closing depended on individual instinct rather than a repeatable team playbook.',
      'Leadership had no clean way to inspect deal health or forecast upcoming quarters.',
    ],
    whatChangedBullets: [
      'Rebuilt CRM stages around real buyer milestones so forecasts reflected pipeline reality.',
      'Extracted the winning talk track into a documented discovery and closing process.',
      'Ran weekly live call reviews and deal inspection directly with leadership and reps.',
    ],
    outcomeBullets: [
      'Moved from $2M ARR to a $6.9M ARR trajectory inside six months.',
      'Replaced spreadsheet forecasting with one CRM the entire revenue team trusted.',
      'Created a repeatable sales motion that no longer depended on one person carrying every deal.',
    ],
    takeaway:
      'Most $2M ARR startups do not have a product problem. They have a repeatability and CRM discipline problem. Fix the operating system before throwing headcount at it.',
  },
  {
    slug: 'fivestars',
    company: 'FiveStars',
    headlineMetric: '$317M Acquisition Exit',
    shortTag: 'Scale-Up • Advisory',
    engagement: 'Executive GTM Advisory',
    timeframe: '6-Month Transformation',
    personName: 'Matt Curl',
    personRole: 'Former CRO, FiveStars (now COO, Apollo.io)',
    avatarUrl: '/images/site/1516538554307-4915bc.jpg',
    summary:
      'Worked directly across leadership and front-line sales management at FiveStars to sharpen execution, accountability, and deal rigor ahead of their $317M acquisition by SumUp.',
    quote:
      "Scott's direct and transparent approach led to a complete transformation within six months. He worked closely with all levels of our team. His contributions were crucial in our $317M sale.",
    beforeBullets: [
      'Needed direct, unvarnished outside operator eyes across every layer of the sales organization.',
      'Scaling velocity required tighter inspection and frontline management cadence ahead of an exit.',
    ],
    whatChangedBullets: [
      'Embedded directly with executives, managers, and front-line reps rather than handing over high-level slides.',
      'Installed direct accountability on pipeline hygiene, call quality, and weekly operating rhythm.',
    ],
    outcomeBullets: [
      'Full sales execution transformation inside six months.',
      'Contributed directly to FiveStars reaching a $317M acquisition exit to SumUp.',
    ],
    takeaway:
      'Executive advisory works when the advisor gets in the mud with managers and reps, not when they sit in a quarterly board meeting handing out generic advice.',
  },
  {
    slug: 'highway',
    company: 'Highway',
    headlineMetric: '900+ Enterprise Accounts',
    shortTag: 'Logistics Tech • Complete',
    engagement: 'Complete ($10K/mo)',
    timeframe: 'Multi-Quarter Scale',
    personName: 'Michael Caney',
    personRole: 'Leadership, Highway',
    avatarUrl: '/images/site/1654720445082-4b1567.jpg',
    thumbUrl: '/images/site/hqdefault-1--6b7bb0.jpg',
    videoId: 'TD7YgfmHN0w',
    summary:
      'Highway scaled from an early customer base past 900+ enterprise customers while cleaning up CRM architecture, stage reporting, and sales leadership rigor ahead of fundraising.',
    quote:
      'We went from a handful of customers to over 900 enterprise accounts. Fixing our sales process and CRM hygiene gave us the foundation to scale and raise cleanly.',
    beforeBullets: [
      'Rapid early demand outpaced CRM hygiene, lead routing, and reporting accuracy.',
      'Needed board-ready metrics and structured sales management ahead of institutional fundraising.',
    ],
    whatChangedBullets: [
      'Tightened CRM architecture, stage hygiene, and executive forecasting visibility.',
      'Paired weekly executive sales leadership coaching with hands-on RevOps execution.',
    ],
    outcomeBullets: [
      'Scaled past 900+ enterprise customers with consistent GTM execution.',
      'Entered fundraising diligence with clean, defensible revenue and pipeline reporting.',
    ],
    takeaway:
      'Fast growth hides broken plumbing until investors open the data room. Clean CRM architecture and disciplined sales leadership turn raw traction into durable enterprise scale.',
  },
  {
    slug: 'constrafor',
    company: 'Constrafor',
    headlineMetric: 'Profitability & Enterprise Motion',
    shortTag: 'Construction Fintech • Complete',
    engagement: 'Complete ($10K/mo)',
    timeframe: 'Multi-Quarter Scale',
    personName: 'Tony Guarascio',
    personRole: 'CRO, Constrafor',
    avatarUrl: '/images/site/guarascio-63b8d2.jpg',
    thumbUrl: '/images/site/hqdefault-166f01.jpg',
    videoId: '6cWlGSWhpxI',
    summary:
      'Partnered directly with Constrafor CRO Tony Guarascio to bridge transactional selling into slower-moving enterprise motions and drive the business to profitability.',
    quote:
      'Scott and his team directly contributed to our path to profitability, helping us run everything from faster transactional deals to slower enterprise sales cycles.',
    beforeBullets: [
      'Needed to support both faster transactional sales and longer, multi-stakeholder enterprise cycles.',
      'Required operational discipline across playbooks, forecasting, and deal execution to reach profitability.',
    ],
    whatChangedBullets: [
      'Built distinct sales playbooks and stage inspection criteria tailored to each deal motion.',
      'Provided an embedded executive sounding board for the CRO alongside dedicated RevOps execution.',
    ],
    outcomeBullets: [
      'Successfully expanded from transactional deals into structured enterprise selling.',
      'Directly supported the revenue efficiency that carried Constrafor to profitability.',
    ],
    takeaway:
      'Even seasoned CROs move faster when they have a battle-tested GTM partner and dedicated RevOps engine instead of trying to build the plane solo.',
  },
  {
    slug: 'qued',
    company: 'Qued',
    headlineMetric: 'Founder-Led to Repeatable System',
    shortTag: 'B2B SaaS • Complete',
    engagement: 'Complete ($10K/mo)',
    timeframe: '6+ Months',
    personName: 'Tom Curee',
    personRole: 'CEO, Qued',
    avatarUrl: '/images/site/1728411660811-061f53.jpg',
    thumbUrl: '/images/site/thksyctxbwi_maxresdefault-dc3c72.jpg',
    videoId: 'thkSyCtxbWI',
    summary:
      'Helped CEO Tom Curee and the Qued team move past ad-hoc founder-led sales into a documented GTM playbook, disciplined call inspection, and a CRM the team trusted.',
    quote:
      "One of the best ROI decisions we've made. We went from figuring it out as we went to having a repeatable sales system and a CRM we actually trust.",
    beforeBullets: [
      'Sales execution relied heavily on founder intuition without a documented team playbook.',
      'Needed clean CRM visibility and consistent deal qualification before scaling headcount.',
    ],
    whatChangedBullets: [
      'Documented discovery, qualification, and closing mechanics directly from live customer calls.',
      'Cleaned up CRM stages, reporting, and weekly deal-inspection cadence.',
    ],
    outcomeBullets: [
      'Replaced ad-hoc founder selling with a repeatable team sales process.',
      'Built executive confidence in pipeline reporting and next-stage hiring readiness.',
    ],
    takeaway:
      'Moving out of founder-led sales takes more than adding headcount. It takes documented playbooks, live deal inspection, and a CRM your team trusts.',
  },
  {
    slug: 'rsi',
    company: 'Right-Sized Inventory',
    headlineMetric: '6-Month GTM & CRM Rebuild',
    shortTag: 'B2B Tech • Complete',
    engagement: 'Complete ($10K/mo)',
    timeframe: '6 Months',
    personName: 'Michael Worden',
    personRole: 'CEO, Right-Sized Inventory',
    avatarUrl: '/images/site/1744260521433-24c0e0.jpg',
    thumbUrl: '/images/site/hqdefault-1--44ef56.jpg',
    videoId: 'Y7dMCxwg4no',
    summary:
      'Rebuilt the front-end GTM motion, messaging, and CRM execution for CEO Michael Worden inside six months with blunt, direct weekly operator coaching.',
    quote:
      "Scott doesn't pull punches. Inside six months we rebuilt our entire front-end GTM engine and CRM execution into something we could actually scale.",
    beforeBullets: [
      'Front-end GTM messaging, outbound execution, and CRM tracking were fragmented.',
      'Leadership wanted direct, unfiltered operator accountability rather than polite advice.',
    ],
    whatChangedBullets: [
      'Overhauled front-end GTM positioning, discovery structure, and CRM pipeline mechanics.',
      'Held tight weekly execution reviews with zero sugarcoating on stalled deals and process gaps.',
    ],
    outcomeBullets: [
      'Completed a full front-end GTM and CRM rebuild in six months.',
      'Installed clear operating rigor across pipeline creation and deal management.',
    ],
    takeaway:
      'Polite consulting wastes six months. Honest diagnosis paired with weekly hands-on execution fixes the revenue engine in half the time.',
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}
