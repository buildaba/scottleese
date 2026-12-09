import Link from 'next/link';
import NewsletterForm from '@/components/NewsletterForm';
import { getLiveSocialReach } from '@/lib/socialSync';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Links | Scott Leese (@thescottleese)',
  description:
    'Official links for Scott Leese: GTM Recruiting, GTM Advisory & RevOps, Surf & Sales Costa Rica, 2026 Media Kit, and The Leese Effect.',
};

const BOOKS = [
  {
    title: 'Addicted to the Process (#1 Amazon Bestseller)',
    url: 'https://www.amazon.com/Addicted-Process-Transactional-Confidence-Consistency-ebook/dp/B071SB4FZN',
  },
  {
    title: 'From Rep to Manager: Sales Leadership Guide',
    url: 'https://www.amazon.com/Rep-Manager-Guide-Taking-Leadership-ebook/dp/B08R6G19LZ',
  },
  {
    title: 'More Than a Number: Modern VP Sales Playbook',
    url: 'https://www.amazon.com/More-Than-Number-Modern-Playbook/dp/0998405493/',
  },
];

export default function LinksPage() {
  const social = getLiveSocialReach();

  const coreLinks = [
    {
      title: 'Client Case Studies ($2M → $6.9M ARR, $317M Exit)',
      sub: 'DataFlik, FiveStars, Highway, Constrafor & Qued — video breakdowns',
      url: '/case-studies?utm_source=social_bio&utm_medium=bio_link&utm_campaign=links_router',
      type: 'internal',
    },
    {
      title: 'GTM Advisory & RevOps ($0 → $25M)',
      sub: '200+ Startups • Starter ($3K/mo) • RevOps ($5K/mo) • Complete ($10K/mo)',
      url: '/advisory?utm_source=social_bio&utm_medium=bio_link&utm_campaign=links_router',
      type: 'internal',
    },
    {
      title: 'The Surf & Sales Summit (Playa Grande, Costa Rica)',
      sub: '2027 Cohort Priority Waitlist • All-Inclusive ($3,950+) & Sponsorships',
      url: '/events',
      type: 'internal',
    },
    {
      title: 'Speaking, Keynotes & 2026 Brand Sponsorships',
      sub: `SKOs & Conferences • ${social.totalPlus} Reach • Media Kit`,
      url: '/media',
      type: 'internal',
    },
    {
      title: 'Field Notes (156 Essays) & Podcasts',
      sub: 'The Leese Effect Archive • What’s Your Story? • 100+ Guest Shows',
      url: '/blog',
      type: 'internal',
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pt-28 pb-20 px-5">
      <div className="max-w-xl mx-auto">
        {/* Profile Header */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-2 ring-[#e6e2d8] mx-auto mb-4 bg-[#f0eee6]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/scott-portrait.jpg"
              alt="Scott Leese"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-3xl font-serif tracking-tight text-[#141413] mb-1">
            Scott Leese
          </h1>
          <p className="text-xs text-[#6b665e] font-medium mb-2">
            @thescottleese &middot; {social.totalPlus} Followers &middot; 12 Unicorns &amp; 15 Exits
          </p>
          <p className="text-sm text-[#3d3a34] max-w-md mx-auto">
            6x Sales Leader ($0→$25M). Strategic Advisor to 200+ Startups, 12 Unicorns &amp; 15 Exits. 3x Bestselling Author.
          </p>
        </div>

        {/* #1 Featured Module: Founders & Sales Leaders ($500K–$25M ARR) */}
        <div className="rounded-xl bg-[#141413] text-[#faf9f5] p-6 sm:p-7 mb-5">
          <div className="text-xs text-white/60 mb-2 text-center">
            Founders &amp; Sales Leaders ($500K–$25M ARR)
          </div>
          <h2 className="text-2xl font-serif text-white text-center mb-2 leading-tight">
            Fix Your Sales Process, CRM &amp; Hiring Before Next Quarter
          </h2>
          <p className="text-xs text-white/75 text-center mb-5 leading-relaxed">
            Work directly with Scott Leese Consulting on GTM strategy, sales playbooks, CRM &amp; RevOps, and executive hiring.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/advisory?utm_source=social_bio&utm_medium=bio_link&utm_campaign=links_router#contact"
              className="py-3 px-4 rounded-lg bg-[#faf9f5] hover:bg-white text-[#141413] text-center text-sm font-medium transition-colors"
            >
              Work With Scott &rarr;
            </Link>
            <Link
              href="/case-studies?utm_source=social_bio&utm_medium=bio_link&utm_campaign=links_router"
              className="py-3 px-4 rounded-lg border border-white/25 hover:border-white text-white text-center text-sm font-medium transition-colors"
            >
              Client Results &rarr;
            </Link>
          </div>
        </div>

        {/* #2 Module: Recruiting (Dual-Door Router) */}
        <div className="rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-6 mb-8">
          <div className="text-xs text-[#6b665e] mb-1 text-center">
            Recruiting &middot; Curated GTM Talent Network
          </div>
          <h2 className="text-xl font-serif text-[#141413] text-center mb-2">
            Hiring Sales Talent or Looking for Your Next Seat?
          </h2>
          <p className="text-xs text-[#3d3a34] text-center mb-4 leading-relaxed">
            Stage-matched Founding AEs, RevOps leaders, and VPs of Sales from my {social.totalPlus} network.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Link
              href="/talent#portal"
              className="py-2.5 px-4 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-center text-sm font-medium transition-colors"
            >
              Founders: Hire Talent &rarr;
            </Link>
            <Link
              href="/talent#apply-bench"
              className="py-2.5 px-4 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 text-[#141413] text-center text-sm font-medium transition-colors"
            >
              Sellers: Join Network &rarr;
            </Link>
          </div>
        </div>

        {/* Core Links */}
        <div className="space-y-3 mb-10">
          {coreLinks.map((link) => (
            <Link
              key={link.title}
              href={link.url}
              className="block w-full p-4 sm:p-5 bg-white rounded-lg border border-[#141413]/[0.09] hover:border-[#141413]/25 transition-all group shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-serif text-lg text-[#141413] transition-colors">
                    {link.title}
                  </div>
                  <div className="text-xs text-[#6b665e] mt-0.5">
                    {link.sub}
                  </div>
                </div>
                <span className="text-sm text-[#6b665e] group-hover:text-[#141413] group-hover:translate-x-0.5 transition-all shrink-0">
                  &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Inline Newsletter Capture */}
        <div className="rounded-lg border border-[#141413]/[0.09] bg-white p-6 sm:p-7 mb-10 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-[#6b665e] font-medium mb-1 text-center">
            Weekly Thursday Dispatch
          </div>
          <h3 className="text-2xl font-serif text-[#141413] text-center mb-2">
            Join 4,500+ on The Leese Effect
          </h3>
          <p className="text-xs text-[#3d3a34] text-center mb-6">
            Real sales, GTM, and leadership notes from 200+ startups.
          </p>
          <NewsletterForm
            variant="compact"
            idPrefix="ig-links"
            placeholder="you@company.com"
            buttonText="Join Free"
          />
        </div>

        {/* Books Section */}
        <h2 className="text-xs text-[#6b665e] font-medium text-center mb-4">
          3x Amazon Bestselling Books
        </h2>
        <div className="space-y-2.5 mb-12">
          {BOOKS.map((book) => (
            <a
              key={book.title}
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-3 px-5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-center text-sm font-medium text-[#faf9f5] transition-colors"
            >
              {book.title} ↗
            </a>
          ))}
        </div>

        {/* Socials */}
        <div className="flex flex-wrap justify-center gap-6 pt-8 border-t border-[#141413]/[0.09] text-xs font-medium">
          <a
            href="https://www.instagram.com/thescottleese"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3d3a34] hover:text-[#141413]"
          >
            Instagram ({social.instagram})
          </a>
          <a
            href="https://www.linkedin.com/in/scottleese/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3d3a34] hover:text-[#141413]"
          >
            LinkedIn ({social.linkedin})
          </a>
          <a
            href="https://www.tiktok.com/@therealscottleese"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3d3a34] hover:text-[#141413]"
          >
            TikTok ({social.tiktok})
          </a>
          <a
            href="https://www.youtube.com/@thescottleese"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3d3a34] hover:text-[#141413]"
          >
            YouTube ({social.youtube})
          </a>
          <a
            href="https://x.com/thescottleese"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3d3a34] hover:text-[#141413]"
          >
            X
          </a>
        </div>
      </div>
    </div>
  );
}
