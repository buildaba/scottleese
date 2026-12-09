import Link from "next/link";
import { getLiveSocialReach } from "@/lib/socialSync";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Us — Scott Leese & JM Wilke",
  description:
    "Meet Scott Leese and JM Wilke, the team behind Scott Leese Consulting. 12 unicorns, 15 exits, and 200+ companies accelerated out of Austin, Texas.",
  alternates: {
    canonical: "/about",
  },
};

const VENTURES_LEDGER = [
  {
    name: "Scott Leese Consulting",
    role: "Founder & CEO",
    category: "GTM & RevOps Advisory",
    desc: "GTM strategy, sales playbooks, RevOps architecture, and recruiting for 200+ startups, 12 unicorns, and 15 exits.",
    href: "/advisory",
  },
  {
    name: "The Surf & Sales Summit",
    role: "Co-Founder & Host",
    category: "Executive Retreat & Podcast",
    desc: "The intimate 20-person sales leadership and surfing summit in Playa Grande, Costa Rica, co-founded with Richard Harris & Jeff Coleman.",
    href: "/events",
  },
  {
    name: "Milos Ventures",
    role: "Co-Founder & General Partner",
    category: "AI & Deep Tech Venture Syndicate",
    desc: "44 investments across frontier AI, robotics, defense, energy, and cleantech alongside Co-GP Taylor Leese (OpenAI, Anthropic, Groq, Scale AI, Perplexity).",
    href: "/invest",
  },
];

export default function AboutPage() {
  const social = getLiveSocialReach();
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.scottleese.com/#organization",
        name: "Scott Leese Consulting",
        url: "https://www.scottleese.com",
        description:
          "B2B GTM strategy, sales playbooks, dedicated RevOps, and executive sales recruiting for $1M to $25M ARR startups.",
        founder: { "@id": "https://www.scottleese.com/#scott-leese" },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Austin",
          addressRegion: "TX",
          addressCountry: "US",
        },
        sameAs: [
          "https://www.g2.com/products/scott-leese-consulting/reviews",
          "https://www.linkedin.com/in/scottleese/",
          "https://www.youtube.com/@thescottleese",
        ],
      },
      {
        "@type": "Person",
        "@id": "https://www.scottleese.com/#scott-leese",
        name: "Scott Leese",
        jobTitle: "Founder & CEO",
        url: "https://www.scottleese.com/about",
        worksFor: { "@id": "https://www.scottleese.com/#organization" },
        sameAs: [
          "https://www.linkedin.com/in/scottleese/",
          "https://www.instagram.com/thescottleese",
          "https://www.youtube.com/@thescottleese",
          "https://x.com/thescottleese",
          "https://www.salesforce.com/blog/author/scott-leese/",
          "https://www.gong.io/author/scott-leese",
        ],
      },
      {
        "@type": "Person",
        "@id": "https://www.scottleese.com/#jm-wilke",
        name: "JM Wilke",
        jobTitle: "VP of Operations",
        url: "https://www.scottleese.com/about",
        worksFor: { "@id": "https://www.scottleese.com/#organization" },
        knowsAbout: [
          "Revenue Operations",
          "CRM Architecture",
          "HubSpot",
          "Salesforce",
          "Board Forecasting",
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.scottleese.com" },
          { "@type": "ListItem", position: 2, name: "About", item: "https://www.scottleese.com/about" },
        ],
      },
    ],
  };

  return (
    <div className="flex flex-col w-full bg-[#faf9f5] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      {/* Hero Section */}
      <section data-track-section="about_hero" className="pt-36 pb-20 px-6 border-b border-[#141413]/[0.09]">
        <div className="container mx-auto max-w-4xl">
          <p className="text-sm text-[#6b665e] mb-4">Who We Are &middot; Austin, TX</p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
            &ldquo;I learned very early in life that you have to make every minute count.&rdquo;
          </h1>
          <p className="text-lg sm:text-xl text-[#3d3a34] leading-relaxed max-w-3xl">
            Meet the team behind the playbook that has accelerated over 200 companies, including 12 unicorns and 15 exits.
          </p>
          <p className="text-sm text-[#6b665e] mt-5">
            Published contributor on{' '}
            <a
              href="https://www.salesforce.com/blog/author/scott-leese/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141413] underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413] transition-colors"
            >
              Salesforce
            </a>{' '}
            and{' '}
            <a
              href="https://www.gong.io/author/scott-leese"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141413] underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413] transition-colors"
            >
              Gong
            </a>
            .
          </p>
        </div>
      </section>

      {/* Scott's Story */}
      <section data-track-section="about_scott_story" className="py-20 md:py-24 px-6 border-b border-[#141413]/[0.09]">
        <div className="container mx-auto max-w-5xl">
          <div className="flex flex-col md:flex-row gap-14 items-start">
            <div className="w-full md:w-1/3 space-y-6">
              <div>
                <div className="aspect-[4/5] rounded-xl bg-[#f0eee6] ring-1 ring-[#141413]/[0.09] mb-6 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/scott-portrait.jpg"
                    alt="Scott Leese"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <h2 className="text-3xl font-serif text-[#141413] mb-1">Scott Leese</h2>
                <p className="text-[#6b665e] text-xs font-medium mb-5">
                  Founder &amp; CEO
                </p>
                <div className="flex flex-wrap gap-4 text-sm border-t border-[#141413]/[0.09] pt-4">
                  <a
                    href="https://www.linkedin.com/in/scottleese/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#3d3a34] hover:text-[#141413] transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href="https://www.instagram.com/thescottleese"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#3d3a34] hover:text-[#141413] transition-colors"
                  >
                    Instagram ↗
                  </a>
                  <a
                    href="https://www.tiktok.com/@therealscottleese"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#3d3a34] hover:text-[#141413] transition-colors"
                  >
                    TikTok ↗
                  </a>
                  <a
                    href="https://www.youtube.com/@thescottleese"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#3d3a34] hover:text-[#141413] transition-colors"
                  >
                    YouTube ↗
                  </a>
                  <a
                    href="https://x.com/thescottleese"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#3d3a34] hover:text-[#141413] transition-colors"
                  >
                    X ↗
                  </a>
                </div>
                <div className="mt-6 pt-5 border-t border-[#141413]/[0.09] space-y-2 text-xs text-[#3d3a34]">
                  <div className="font-medium text-[#141413]">
                    Verified credentials
                  </div>
                  <p>200+ Founders Advised &bull; {social.linkedin}+ LinkedIn Followers</p>
                  <p>4x AA-ISP Top 25 Sales Influencer &bull; Sales Hacker Top 50</p>
                  <p>LP at GTMfund &bull; Venture Partner at TipTop VC</p>
                  <p>Exits include Spiff (Salesforce), Main Street Hub (GoDaddy), FiveStars (SumUp) &amp; Highway</p>
                </div>
              </div>

              {/* Subtle Editorial Shots */}
              <div className="pt-6 border-t border-[#141413]/[0.09] space-y-4">
                <div className="rounded-lg overflow-hidden border border-[#141413]/[0.09] bg-[#f0eee6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/site/scottleeseconsulting.workingwithscott-85fb3a.jpg"
                    alt="Scott Leese coaching a room of founders and sales leaders"
                    className="w-full h-40 object-cover object-left"
                  />
                </div>
                <div className="rounded-lg overflow-hidden border border-[#141413]/[0.09] bg-[#f0eee6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/site/scottleeseconsulting.services-4e80c0.jpg"
                    alt="Scott Leese speaking on stage"
                    className="w-full h-40 object-cover object-center"
                  />
                </div>
              </div>
            </div>

            <div className="w-full md:w-2/3">
              <div className="text-sm text-[#6b665e] mb-2">
                Scott&apos;s story
              </div>
              <h3 className="text-3xl font-serif text-[#141413] mb-6">
                From 4 Years in a Hospital Bed to 6x Startup Sales Leader
              </h3>

              <div className="space-y-6 text-[#3d3a34] leading-relaxed text-base sm:text-lg">
                <p>
                  I grew up in the small Northern California town of Chico, where I had no interest or family involvement in business or sales of any kind. My dad taught at Chico State (after playing college soccer at Niagara University in the 1960s—and he still coaches soccer today at 74) and my mom was a nurse. I played every sport you can think of growing up and earned a two-sport scholarship to Dominican University to play both soccer and tennis, majoring in Psychology and minoring in Religious Studies.
                </p>

                <p>
                  After school, I did what any sensible young person did whenever they didn&apos;t want to get a real job—I went to grad school. However, right before my 23rd birthday, upon finishing grad school, I grew deathly ill and spent the better part of 4 years bedridden in the hospital fighting for my life.
                </p>

                <p className="font-medium text-[#141413] border-l-2 border-[#141413] pl-6 py-1">
                  After the removal of my large intestine, several organ failures, a colon cancer scare, 9 surgeries in total, and kicking an addiction to opioids—I was 27 years old, 50 pounds lighter, and had lost everything. It was then that sales came into my life.
                </p>

                <p>
                  I didn&apos;t have an Ivy League degree, and I&apos;d never had a real office job. What I did have was a psychology degree, an understanding of people, and a knack for shifting behavior through the way people think. Just like recovering from addiction, I realized you can&apos;t solve a problem for a prospect if they&apos;re unwilling to admit they have one in the first place.
                </p>

                {/* 3-Step Behavioral Sales Framework */}
                <div className="bg-[#f0eee6] border border-[#141413]/[0.08] rounded-lg p-6 md:p-7 my-6">
                  <div className="text-xs text-[#6b665e] mb-2">
                    From &ldquo;Addicted to the Process&rdquo;
                  </div>
                  <h4 className="text-xl font-serif text-[#141413] mb-4">
                    The 3-Step Behavioral Sales Framework
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="bg-white rounded-lg border border-[#141413]/[0.08] p-4">
                      <div className="text-xs text-[#6b665e] mb-1">Step 01</div>
                      <div className="font-medium text-[#141413]">
                        Have the prospect admit they have a problem.
                      </div>
                    </div>
                    <div className="bg-white rounded-lg border border-[#141413]/[0.08] p-4">
                      <div className="text-xs text-[#6b665e] mb-1">Step 02</div>
                      <div className="font-medium text-[#141413]">
                        Educate them on why solving it now is critical.
                      </div>
                    </div>
                    <div className="bg-white rounded-lg border border-[#141413]/[0.08] p-4">
                      <div className="text-xs text-[#6b665e] mb-1">Step 03</div>
                      <div className="font-medium text-[#141413]">
                        Illuminate what happens if they don&apos;t solve it.
                      </div>
                    </div>
                  </div>
                </div>

                <p>
                  Six times I served as an early-stage sales leader—building and scaling sales orgs at companies including <strong>Qualia</strong>, <strong>Main Street Hub</strong>, <strong>Reply!</strong>, and <strong>OutboundEngine</strong>—taking them from roughly $0 revenue to roughly $25M in ARR in under 3 years. I got in, figured out how to sell something, taught others the process, and scaled the business. Then I got out so I could go back to the beginning and do it again.
                </p>

                <p>
                  Of the 200+ companies I&apos;ve worked for or with, I&apos;ve now been a part of 15 exits as an operator and sales advisor, developed a dozen unicorn companies, and hold advisor equity in 50+ startups. Today, my wife Janet and I live in Austin, Texas, with our two sons Brayden and Caleb, and our two dogs Loki and Mia.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* JM's Story */}
      <section data-track-section="about_jm_story" className="py-20 md:py-24 px-6 border-b border-[#141413]/[0.09]">
        <div className="container mx-auto max-w-5xl">
          <div className="flex flex-col md:flex-row gap-14 items-start">
            <div className="w-full md:w-1/3">
              <div className="aspect-[4/5] rounded-xl bg-[#f0eee6] ring-1 ring-[#141413]/[0.09] mb-6 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/site/jm-wilke-7bac41.jpg"
                  alt="JM Wilke"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <h2 className="text-3xl font-serif text-[#141413] mb-1">JM Wilke</h2>
              <p className="text-[#6b665e] font-medium text-xs mb-5">
                VP of Operations
              </p>
              <div className="flex gap-4 text-sm border-t border-[#141413]/[0.09] pt-4">
                <a
                  href="https://www.linkedin.com/in/jmwilke"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#3d3a34] hover:text-[#141413] transition-colors"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>

            <div className="w-full md:w-2/3">
              <div className="text-sm text-[#6b665e] mb-2">
                Jeanne Marie&apos;s story
              </div>
              <h3 className="text-3xl font-serif text-[#141413] mb-6">
                From Pre-Med to Revenue Operations Master
              </h3>

              <div className="space-y-6 text-[#3d3a34] leading-relaxed text-base sm:text-lg">
                <p>
                  In the heart of Sacramento, amidst the towering redwoods of Northern California, there lived a girl with 4 names. She grew up wanting to be a doctor, eager to solve problems and help others. But after a disastrous chemistry class, she knew medicine wasn&apos;t her path.
                </p>

                <p>
                  Despite being the smallest kid, JM was known for her fiery determination. This drive led her to Santa Clara University, where she switched gears to business and marketing. Her thirst for adventure and understanding people took her camping across Europe solo, and later to Costa Rica, where she had to hustle for every dollar.
                </p>

                <p>
                  Back home, she found her groove in sales. Talking to people came naturally, fueled by that same red-faced determination of her youth. Yet, it wasn&apos;t just closing deals that excited her—it was the thrill of solving problems and making things more efficient.
                </p>

                <p>
                  Juggling her full-time job and building systems in her free time, she found her niche in Revenue Operations. Now, she&apos;s living her passion, tackling challenges head-on, and crafting the operational engines that power high-growth startups.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Ventures Ledger */}
      <section data-track-section="about_ventures" className="py-20 md:py-24 px-6 border-b border-[#141413]/[0.09] bg-[#faf9f5]">
        <div className="container mx-auto max-w-5xl">
          <div className="mb-14">
            <div className="text-sm text-[#6b665e] mb-2">
              5x Founder &middot; Advisory, events &amp; venture
            </div>
            <h2 className="text-3xl md:text-5xl font-serif tracking-tight text-[#141413] mb-4">
              The Companies Behind the Ecosystem
            </h2>
            <p className="text-base sm:text-lg text-[#3d3a34] max-w-3xl leading-relaxed">
              Alongside advising 200+ B2B startups and serving as Executive Venture Partner at TipTop VC, Scott has founded and co-founded companies across GTM consulting, executive retreats, and venture capital.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VENTURES_LEDGER.map((item) => (
              <div
                key={item.name}
                className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between hover:border-[#141413]/25 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="text-xs text-[#6b665e] mb-2">
                    {item.category}
                  </div>
                  <h3 className="text-2xl font-serif text-[#141413] mb-1">{item.name}</h3>
                  <div className="text-xs text-[#3d3a34] font-medium mb-4">{item.role}</div>
                  <p className="text-sm text-[#3d3a34] leading-relaxed mb-6">
                    {item.desc}
                  </p>
                </div>
                <Link
                  href={item.href}
                  className="text-sm font-medium text-[#141413] hover:opacity-70 transition-opacity"
                >
                  Explore &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HTU Soccer Community & Philanthropy Callout */}
      <section className="py-20 px-6 border-b border-[#141413]/[0.09] bg-[#f5f4ed]">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-8">
              <div className="text-sm text-[#6b665e] mb-2">
                Community &amp; Philanthropy &middot; Austin, TX
              </div>
              <h2 className="text-3xl md:text-4xl font-serif text-[#141413] mb-4">
                Backing Huston-Tillotson University (HTU) Soccer
              </h2>
              <p className="text-[#3d3a34] leading-relaxed text-base sm:text-lg">
                Beyond building revenue engines, Scott is deeply committed to fundraising and partnering with local Austin businesses to support the Huston-Tillotson University soccer program—providing kits, travel support, and resources for student-athletes.
              </p>
            </div>
            <div className="md:col-span-4 flex md:justify-end">
              <a
                href="mailto:scott@scottleeseconsulting.com?subject=HTU%20Soccer%20Sponsorship%20%26%20Fundraising"
                className="shrink-0 whitespace-nowrap px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors text-center w-full md:w-auto"
              >
                Partner on HTU Soccer &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section data-track-section="about_cta" className="py-24 bg-[#141413] text-[#faf9f5] text-center px-6">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-4xl md:text-5xl font-serif tracking-tight mb-5">Ready to work together?</h2>
          <p className="text-lg text-white/70 mb-9">
            We partner with growth-minded early-stage companies looking to accelerate revenue.
          </p>
          <Link
            href="/advisory"
            className="px-7 py-3.5 rounded-lg bg-[#faf9f5] hover:bg-white text-[#141413] font-medium text-sm transition-colors inline-block"
          >
            Explore Plans &amp; Pricing &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
