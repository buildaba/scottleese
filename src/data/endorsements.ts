export type EndorsementCategory = 'founders' | 'sales-leaders' | 'enterprise';

export interface LinkedInEndorsement {
  id: string;
  name: string;
  role: string;
  category: EndorsementCategory;
  categoryLabel: string;
  relationship: string;
  date?: string;
  quote: string;
}

export const LINKEDIN_RECOMMENDATIONS_URL =
  'https://www.linkedin.com/in/scottleese/details/recommendations/';

export const LINKEDIN_ENDORSEMENTS: LinkedInEndorsement[] = [
  {
    id: 'mike-smalls',
    name: 'Mike Smalls',
    role: 'Founder, Hoopla (acq. Raydiant)',
    category: 'founders',
    categoryLabel: 'Founders & CEOs',
    relationship: 'Advisory Client',
    quote:
      'Scott Leese was pivotal in transforming our approach to sales & marketing. His ability to pinpoint and attract the right customers accelerated our growth and solidified our market position. I can confidently recommend Scott for any company looking to thrive in competitive environments.',
  },
  {
    id: 'christie-wood',
    name: 'Christie Wood',
    role: 'CEO, handdii',
    category: 'founders',
    categoryLabel: 'Founders & CEOs',
    relationship: '6-Month Consulting Client',
    date: 'Dec 2022',
    quote:
      'We have been working with Scott Leese Consulting for 6 months and now have a systemised sales framework and process. As a founder I now feel confident that our business is set up to scale from $1M to $10M and beyond. We previously relied on the individual skill and approach of each of our sales people whereas now we are less sensitive to any one person and have created tools and the means for our team to be successful. I would highly recommend Scott & JM for both their practical system of success they share and also their sales coaching, advice and expertise to help our team excel and our business grow.',
  },
  {
    id: 'justin-jay-johnson',
    name: 'Justin Jay Johnson',
    role: 'Co-Founder & CRO, Synopsis',
    category: 'founders',
    categoryLabel: 'Founders & CEOs',
    relationship: 'Consulting Client',
    date: 'Dec 2022',
    quote:
      "Scott made a big impact on me from day 1 working together. His no-fluff approach to doing what's necessary to build teams the right way is the best I've seen after working with several consultants over the years. Highly recommend him if you're looking for someone to come in, call out what's broken quickly, then outline the playbook to grow your business.",
  },
  {
    id: 'svetlozar-zurkov',
    name: 'Svetlozar Zurkov',
    role: 'Founder & CEO, Svetness',
    category: 'founders',
    categoryLabel: 'Founders & CEOs',
    relationship: 'Consulting Client',
    date: 'Nov 2022',
    quote:
      'Scott is one of the best salespeople I ever had the privilege to work with. He has helped and continues helping with coaching and developing our Sales Department. He is very easy to work with and he is definitely an asset to any Salesforce.',
  },
  {
    id: 'logan-creque',
    name: 'Logan Creque',
    role: 'Chief Revenue Officer • Startup Growth Strategy',
    category: 'sales-leaders',
    categoryLabel: 'CROs & VPs of Sales',
    relationship: 'Former Direct Report',
    quote:
      'It will take you no more than a 5 minute conversation to understand all the hype behind this guy. The easiest thing to say about Scott is that he flat-out gets results...and not just from a company-wide metrics standpoint. He has the unique ability to push every cog in an organization to operate at maximum efficiency.',
  },
  {
    id: 'paul-kline',
    name: 'Paul Kline',
    role: 'VP of Sales, Coverdash',
    category: 'sales-leaders',
    categoryLabel: 'CROs & VPs of Sales',
    relationship: 'Former Direct Report, Main Street Hub',
    quote:
      "Scott is one of the most inspirational leaders I've ever had the opportunity to work for. Under his guidance I was able to achieve my most significant career accomplishment to date in opening and growing Main Street Hub's Manhattan office to the most productive in the company. He is a mastermind in all facets of developing a successful org from recruiting to strategy to operations.",
  },
  {
    id: 'brandon-cohen',
    name: 'Brandon Cohen',
    role: 'VP of Americas, Supermetrics',
    category: 'sales-leaders',
    categoryLabel: 'CROs & VPs of Sales',
    relationship: 'Former Colleague',
    quote:
      'When I thought good was great, Scott helped me to shift my perspective and set the bar at new heights. I highly recommend Scott to any organization that needs explosive growth and will tolerate nothing less than excellence.',
  },
  {
    id: 'tien-nguyen',
    name: 'Tien Nguyen',
    role: 'VP of Global Alliances & Channel, Workiva (NYSE: WK)',
    category: 'sales-leaders',
    categoryLabel: 'CROs & VPs of Sales',
    relationship: 'Former Direct Report, Main Street Hub',
    quote:
      "I was lucky enough to work beside Scott during his last months at Main Street Hub... He's the 'Don Draper' of the sales field and any company that can acquire him will be extremely lucky!",
  },
  {
    id: 'trung-nguyen',
    name: 'Trung Nguyen',
    role: 'Enterprise GTM Executive (ex-AutoNation, Upstart, Toyota, Lucid)',
    category: 'sales-leaders',
    categoryLabel: 'CROs & VPs of Sales',
    relationship: 'Former Direct Report',
    quote:
      'Scott came into our new sales organization and immediately provided impact on day one. Scott provided hands-on training on the addicted to the process selling methodology which we implemented into our playbook and scripts. I would recommend Scott to any startup or organization needing a kickstart or some improvement to their sales org.',
  },
  {
    id: 'stephanie-max',
    name: 'Stephanie Max',
    role: 'Sr. Director of Product Management, Meta',
    category: 'enterprise',
    categoryLabel: 'Enterprise Tech Leaders',
    relationship: 'Former Colleague',
    quote:
      'Scott is a brilliant and visionary leader who challenges and inspires those around him. His innate ability to identify superior sales tactics has resulted in a multitude of innovative implementations that have given our company a competitive edge. He leads by example, motivating and developing team members into company leaders.',
  },
  {
    id: 'jon-spangler',
    name: 'Jon Spangler',
    role: 'Startups @ AWS',
    category: 'enterprise',
    categoryLabel: 'Enterprise Tech Leaders',
    relationship: 'Former Colleague',
    quote:
      'Scott is one of the most effective leaders I have had the privilege of working with. He has the rare ability to cut straight to the heart of an issue, combined with the fortitude to hold his ground until the issue is resolved.',
  },
  {
    id: 'maddisen-philbrick',
    name: 'Maddisen Philbrick',
    role: 'Director, Global Customer Success, Braze',
    category: 'enterprise',
    categoryLabel: 'Enterprise Tech Leaders',
    relationship: 'Former Colleague',
    quote:
      "It is obvious that Scott can scale a company and that he will lead a team to crush any quota thrown at them... Scott's confidence and attitude were so contagious, that it inspired me to push for so much more than I thought possible in both my career and personal life.",
  },
  {
    id: 'jon-robertson',
    name: 'Jon Robertson',
    role: 'Ashby • ex-Intuit • 1st Sales Hire at Qualia',
    category: 'enterprise',
    categoryLabel: 'Enterprise Tech Leaders',
    relationship: 'Former Direct Report, Qualia',
    quote:
      "Scott is a charismatic sales leader who refuses to fail. Having been in the trenches with him for years, building and scaling a SaaS business, I've seen his expertise first-hand.",
  },
];
