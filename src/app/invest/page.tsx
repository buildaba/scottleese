import InvestPortalForms from "./InvestPortalForms";

export const metadata = {
  title: "Milos Ventures — AI & Deep Tech Syndicate",
  description:
    "Milos Ventures backs category-defining founders in AI, robotics, defense, energy, and cleantech. 44 investments including OpenAI, Anthropic, Groq, Scale AI, Perplexity, and Lambda.",
  alternates: {
    canonical: "/invest",
  },
};

const PUBLIC_PORTFOLIO = [
  { name: "OpenAI", category: "Foundation Models", highlight: "Frontier AI research & deployment" },
  { name: "Anthropic", category: "AI Safety & Models", highlight: "Creators of Claude" },
  { name: "Groq", category: "AI Silicon", highlight: "Ultra-low latency AI inference" },
  { name: "Scale AI", category: "Data Infrastructure", highlight: "Data foundry for frontier AI" },
  { name: "Perplexity AI", category: "Answer Engine", highlight: "AI-native search & discovery" },
  { name: "Lambda", category: "Compute Cloud", highlight: "GPU cloud for AI training" },
  { name: "Thinking Machines Lab", category: "AI Research", highlight: "Next-generation AI systems" },
  { name: "Rescale", category: "Cloud HPC", highlight: "High-performance computing for R&D" },
];

export default function InvestPage() {
  const investJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Milos Ventures",
        url: "https://www.scottleese.com/invest",
        description:
          "AI, robotics, defense, energy, and cleantech venture syndicate co-founded by Scott Leese and Taylor Leese.",
        founder: [
          { "@id": "https://www.scottleese.com/#scott-leese" },
          { "@type": "Person", name: "Taylor Leese" },
        ],
        sameAs: [
          "https://venture.angellist.com/v/milosventures/syndicate",
          "https://www.linkedin.com/company/milosventures/",
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.scottleese.com" },
          { "@type": "ListItem", position: 2, name: "Milos Ventures", item: "https://www.scottleese.com/invest" },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(investJsonLd) }}
      />

      {/* Architectural Hero */}
      <section className="pt-32 pb-16 md:pt-44 md:pb-24 px-6 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-5">
          AI &amp; Deep Tech Syndicate &middot; Austin &amp; San Francisco
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          Milos Ventures
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] mb-10 max-w-2xl mx-auto leading-relaxed">
          Backing founders building the future of{" "}
          <span className="text-[#141413] font-medium">
            AI, robotics, defense, energy, and cleantech
          </span>
          —pairing deep technical diligence with $0&ndash;$25M GTM execution.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-5">
          <a
            href="#lp"
            className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors"
          >
            Request Syndicate Access &rarr;
          </a>
          <a
            href="#founder"
            className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
          >
            Submit a Founder Deck &rarr;
          </a>
        </div>

        <p className="text-xs text-[#6b665e] mb-14">
          Already backed us?{" "}
          <a
            href="https://venture.angellist.com/v/milosventures/syndicate"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#141413] underline underline-offset-4 decoration-[#141413]/25 hover:decoration-[#141413] transition-colors"
          >
            Open AngelList Syndicate ↗
          </a>
        </p>

        {/* Clean Hairline Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-y border-[#141413]/[0.09]">
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">44</div>
            <div className="text-xs text-[#6b665e] mt-1">Portfolio investments</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">50+</div>
            <div className="text-xs text-[#6b665e] mt-1">Advisor equity stakes</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">12&ndash;24</div>
            <div className="text-xs text-[#6b665e] mt-1">Deals per year</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-serif text-[#141413]">12</div>
            <div className="text-xs text-[#6b665e] mt-1">Unicorns advised</div>
          </div>
        </div>
      </section>

      {/* Selected Public Portfolio */}
      <section className="py-20 md:py-24 px-6 max-w-5xl mx-auto">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[#6b665e] mb-2">Selected public portfolio</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
              44 investments across frontier tech.
            </h2>
          </div>
          <p className="text-sm text-[#6b665e]">
            8 public highlights + 36 private &amp; stealth
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PUBLIC_PORTFOLIO.map((co) => (
            <div
              key={co.name}
              className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 flex flex-col justify-between hover:border-[#141413]/25 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div>
                <div className="text-xs text-[#6b665e] mb-2">{co.category}</div>
                <h3 className="text-2xl font-serif text-[#141413] mb-2">{co.name}</h3>
              </div>
              <p className="text-xs text-[#3d3a34] mt-5 pt-4 border-t border-[#141413]/[0.07]">
                {co.highlight}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* General Partners */}
      <section className="py-20 md:py-24 px-6 border-t border-[#141413]/[0.09] bg-[#f5f4ed]">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-sm text-[#6b665e] mb-2">The General Partners</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] mb-3">
              Deep tech engineering meets GTM distribution.
            </h2>
            <p className="text-base sm:text-lg text-[#3d3a34]">
              Most funds understand either the technology or how to sell it. We bring both to every cap table.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-xs text-[#6b665e] mb-2">Co-Founder &amp; GP &middot; Austin, TX</div>
              <h3 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-4">Scott Leese</h3>
              <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed">
                6x startup sales leader ($0 to $25M ARR), advisor to 200+ companies including 12 unicorns and 15 exits, and Executive Venture Partner at TipTop VC. Helps portfolio founders build their GTM engine, hire sales leadership, and land enterprise customers.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-[#141413]/[0.09] p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-xs text-[#6b665e] mb-2">Co-Founder &amp; GP &middot; San Francisco, CA</div>
              <h3 className="text-2xl sm:text-3xl font-serif text-[#141413] mb-4">Taylor Leese</h3>
              <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed">
                Deep tech operator and engineering leader (ex-LinkedIn Senior Director, ex-PayPal, MS Computer Science from the University of Chicago). Leads technical diligence and founder access across San Francisco&apos;s AI and hard-tech ecosystems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Inbound Funnel: Accredited Investors (unlocks AngelList) + Founders */}
      <InvestPortalForms />
    </div>
  );
}
