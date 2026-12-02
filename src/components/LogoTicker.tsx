"use client";

import React from "react";

export interface LogoItem {
  name: string;
  src?: string;
  svg?: React.ReactNode;
}

// Curated calm single-row showcase of iconic operators, unicorns & exits
const CURATED_LOGOS: LogoItem[] = [
  { name: "Qualia", src: "/images/logos/qualia-5f33b3.svg" },
  { name: "Salesforce", src: "/images/logos/salesforce-080f12.svg" },
  { name: "HubSpot", src: "/images/logos/hubspot-157416.svg" },
  { name: "Gong", src: "/images/logos/gong-f8975e.svg" },
  { name: "Outreach", src: "/images/logos/outreach-4b0910.svg" },
  { name: "Notion", src: "/images/logos/notion-a3f61a.svg" },
  { name: "FiveStars", src: "/images/logos/fivestars-894826.svg" },
  { name: "Google", src: "/images/logos/google-f4d5b7.svg" },
];

// Additional logos available when passed by name (e.g. brand sponsors on /media)
const EXTRA_LOGOS: LogoItem[] = [
  { name: "Jasper", src: "/images/logos/jasper-77c7bc.svg" },
  { name: "Atmosphere", src: "/images/logos/atmosphere-5ec121.svg" },
  { name: "ZenBusiness", src: "/images/logos/zenbusiness-726d51.svg" },
  { name: "SumUp", src: "/images/logos/sumup-54648f.svg" },
  { name: "Heyday", src: "/images/logos/heyday-4e1861.svg" },
  { name: "Salesloft", src: "/images/logos/salesloft-30d733.svg" },
  { name: "WorkWise (RigUp)", src: "/images/logos/workwise-formerly-rigup--1b8549.svg" },
  { name: "Konnecto", src: "/images/logos/konnecto-08623b.svg" },
  { name: "Spiff", src: "/images/logos/spiff-d515df.svg" },
  { name: "OutboundEngine", src: "/images/logos/outboundengine-bf2227.svg" },
  { name: "Indio", src: "/images/logos/indio-c781e2.svg" },
  { name: "Hoopla", src: "/images/logos/hoopla-fc2b86.svg" },
  { name: "Qued", src: "/images/logos/qued-89a86e.svg" },
  { name: "Lavender", src: "/images/logos/lavender-4b058d.svg" },
];

const SPONSOR_LOGOS: Record<string, LogoItem> = {
  "Apollo.io": {
    name: "Apollo.io",
    svg: (
      <svg className="h-7 md:h-8 w-auto fill-current text-[#111111]" viewBox="0 0 185 44" fill="none">
        <path d="M21 6L6 38H13.5L16.8 30.5H25.2L28.5 38H36L21 6ZM19.2 24.5L21 19.5L22.8 24.5H19.2Z" fill="currentColor" />
        <circle cx="21" cy="22" r="18" stroke="currentColor" strokeWidth="3" fill="none" />
        <text x="48" y="30" fill="currentColor" fontFamily="sans-serif" fontWeight="700" fontSize="24" letterSpacing="-0.5">Apollo.io</text>
      </svg>
    ),
  },
  Nooks: {
    name: "Nooks",
    svg: (
      <svg className="h-7 md:h-8 w-auto text-[#111111]" viewBox="0 0 155 44" fill="none">
        <rect x="4" y="8" width="28" height="28" rx="7" stroke="currentColor" strokeWidth="3.5" />
        <path d="M12 28V16L24 28V16" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="42" y="30" fill="currentColor" fontFamily="sans-serif" fontWeight="800" fontSize="25" letterSpacing="-0.5">nooks</text>
      </svg>
    ),
  },
  Rox: {
    name: "Rox",
    svg: (
      <svg className="h-7 md:h-8 w-auto text-[#111111]" viewBox="0 0 125 44" fill="none">
        <polygon points="18,6 32,22 18,38 4,22" fill="currentColor" />
        <text x="40" y="31" fill="currentColor" fontFamily="sans-serif" fontWeight="800" fontSize="26" letterSpacing="1.5">ROX</text>
      </svg>
    ),
  },
  Deel: {
    name: "Deel",
    svg: (
      <svg className="h-7 md:h-8 w-auto text-[#111111]" viewBox="0 0 120 44" fill="none">
        <text x="6" y="32" fill="currentColor" fontFamily="sans-serif" fontWeight="900" fontSize="32" letterSpacing="-1.5">deel.</text>
      </svg>
    ),
  },
  Orum: {
    name: "Orum",
    svg: (
      <svg className="h-7 md:h-8 w-auto text-[#111111]" viewBox="0 0 140 44" fill="none">
        <circle cx="18" cy="22" r="12" stroke="currentColor" strokeWidth="4" />
        <circle cx="18" cy="22" r="4" fill="currentColor" />
        <text x="38" y="30" fill="currentColor" fontFamily="sans-serif" fontWeight="700" fontSize="25" letterSpacing="0.5">ORUM</text>
      </svg>
    ),
  },
  Sendoso: {
    name: "Sendoso",
    svg: (
      <svg className="h-7 md:h-8 w-auto text-[#111111]" viewBox="0 0 165 44" fill="none">
        <path d="M6 22L28 10L20 34L15 24L6 22Z" fill="currentColor" />
        <text x="36" y="30" fill="currentColor" fontFamily="sans-serif" fontWeight="700" fontSize="24" letterSpacing="-0.5">Sendoso</text>
      </svg>
    ),
  },
  "11x": {
    name: "11x",
    svg: (
      <svg className="h-7 md:h-8 w-auto text-[#111111]" viewBox="0 0 110 44" fill="none">
        <text x="6" y="32" fill="currentColor" fontFamily="sans-serif" fontWeight="900" fontSize="30" letterSpacing="-1">11x</text>
      </svg>
    ),
  },
  Clay: {
    name: "Clay",
    svg: (
      <svg className="h-7 md:h-8 w-auto text-[#111111]" viewBox="0 0 130 44" fill="none">
        <circle cx="18" cy="22" r="11" fill="currentColor" opacity="0.2" />
        <circle cx="18" cy="22" r="6" fill="currentColor" />
        <text x="38" y="30" fill="currentColor" fontFamily="sans-serif" fontWeight="800" fontSize="26" letterSpacing="-0.5">Clay</text>
      </svg>
    ),
  },
};

const ALL_LOGOS_BY_NAME: Record<string, LogoItem> = {};
[...CURATED_LOGOS, ...EXTRA_LOGOS, ...Object.values(SPONSOR_LOGOS)].forEach((item) => {
  ALL_LOGOS_BY_NAME[item.name.toLowerCase()] = item;
});

function StaticLogoGrid({ items }: { items: LogoItem[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center md:justify-between gap-x-10 gap-y-6">
      {items.map((logo) => (
        <div
          key={logo.name}
          className="flex items-center justify-center opacity-50 hover:opacity-90 transition-opacity duration-300"
          title={logo.name}
        >
          {logo.src ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={logo.src}
              alt={logo.name}
              className="h-7 md:h-8 w-auto max-w-[120px] object-contain select-none"
              loading="lazy"
            />
          ) : (
            logo.svg
          )}
        </div>
      ))}
    </div>
  );
}

export default function LogoTicker({
  companies,
  label,
}: {
  companies?: string[];
  multiRow?: boolean;
  label?: string;
}) {
  const items =
    companies && companies.length > 0
      ? companies
          .map((name) => ALL_LOGOS_BY_NAME[name.toLowerCase()])
          .filter((item): item is LogoItem => Boolean(item))
      : CURATED_LOGOS;

  return (
    <div className="w-full py-10">
      <div className="container mx-auto px-6 max-w-5xl">
        {label && (
          <p className="text-xs text-[#111111]/45 text-center md:text-left mb-7 font-normal">
            {label}
          </p>
        )}
        <StaticLogoGrid items={items} />
      </div>
    </div>
  );
}
