import type { Metadata } from 'next';
import Link from 'next/link';
import LogoTicker from '@/components/LogoTicker';
import TalentPortalForms from './TalentPortalForms';
import { getLiveSocialReach } from '@/lib/socialSync';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Recruiting — Curated GTM Talent Network & Search',
  description:
    'Don’t hire a resume—hire from our network. Curated GTM recruiting and executive search for Founding AEs, RevOps, and VPs of Sales across Scott Leese’s 417K+ operator ecosystem.',
  alternates: {
    canonical: '/talent',
  },
};

export default function RecruitingPage() {
  const social = getLiveSocialReach();

  const matchSteps = [
    {
      num: '01',
      title: 'Role & stage alignment',
      desc: 'Most early-stage sales hires miss because founders hire for the wrong ARR stage or deal size. Share your motion, ACV, and comp band so we calibrate the exact builder profile first.',
    },
    {
      num: '02',
      title: 'Network matching & search',
      desc: `We tap our private talent pool—fed by Scott’s ${social.totalPlus} audience, founder network, and Surf & Sales alumni—paired with targeted search.`,
    },
    {
      num: '03',
      title: 'Curated introductions',
      desc: 'Zero resume spam. Warm introductions directly to vetted sellers and leaders who have already built at your stage, with optional calibration from Scott before you extend an offer.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      {/* Architectural Hero */}
      <section data-track-section="talent_hero" className="pt-32 pb-16 md:pt-44 md:pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-sm text-[#6b665e] mb-5">
            GTM Recruiting &middot; Curated Talent Network &amp; Search
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight text-[#141413] leading-[1.06] mb-6 max-w-4xl">
            Don&apos;t hire a resume. Hire from the network.
          </h1>

          <p className="text-lg sm:text-xl text-[#3d3a34] leading-relaxed max-w-2xl mb-10">
            Every week, proven Founding AEs, RevOps leaders, and VPs of Sales across my {social.totalPlus} ecosystem reach out looking for their next startup—while founders ask me who to hire. We connect the two.
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-16">
            <a
              href="#portal"
              data-track-cta="talent_hire_cta"
              className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors"
            >
              Hire GTM Talent
            </a>
            <a
              href="#apply-bench"
              data-track-cta="talent_candidate_cta"
              className="px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-sm font-medium text-[#141413] transition-colors"
            >
              Candidate? Join the network &rarr;
            </a>
          </div>

          {/* Hairline Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-10 border-t border-[#141413]/[0.09]">
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">{social.totalPlus}</div>
              <div className="text-xs text-[#6b665e] mt-1">Operator ecosystem</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">{social.instagram}+</div>
              <div className="text-xs text-[#6b665e] mt-1">Instagram reach</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">{social.linkedin}+</div>
              <div className="text-xs text-[#6b665e] mt-1">LinkedIn network</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-serif text-[#141413]">200+</div>
              <div className="text-xs text-[#6b665e] mt-1">Startups &amp; VCs served</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Two-Door Portal */}
      <section id="portal" data-track-section="talent_portal" className="py-16 md:py-24 px-6 border-t border-[#141413]/[0.09] scroll-mt-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-sm text-[#6b665e] mb-2">Recruiting portal</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] mb-3">
              Hire sales talent—or join the network.
            </h2>
            <p className="text-base text-[#3d3a34] max-w-xl mx-auto">
              Choose your track below. Candidate submissions are 100% confidential.
            </p>
          </div>

          <TalentPortalForms />
        </div>
      </section>

      {/* Simple Unboxed 3-Step Process */}
      <section data-track-section="talent_process" className="py-20 md:py-24 px-6 border-t border-[#141413]/[0.09] bg-[#f5f4ed]">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl mb-14">
            <p className="text-sm text-[#6b665e] mb-2">How it works</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] mb-3">
              Warm ecosystem access, not resume spam.
            </h2>
            <p className="text-base text-[#3d3a34]">
              Available standalone or alongside our{' '}
              <Link href="/advisory#pricing" className="underline underline-offset-4 text-[#141413]">
                Advisory &amp; RevOps retainers
              </Link>
              .
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {matchSteps.map((item) => (
              <div key={item.num}>
                <div className="text-xs text-[#6b665e] mb-3">{item.num}</div>
                <h3 className="text-2xl font-serif text-[#141413] mb-3">{item.title}</h3>
                <p className="text-sm text-[#3d3a34] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Single Calm Logo Row */}
      <div className="border-t border-[#141413]/[0.09]">
        <LogoTicker label="Trusted by leadership teams across 200+ startups" />
      </div>
    </div>
  );
}
