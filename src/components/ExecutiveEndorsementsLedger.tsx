'use client';

import { useState } from 'react';
import {
  LINKEDIN_ENDORSEMENTS,
  LINKEDIN_RECOMMENDATIONS_URL,
  type EndorsementCategory,
} from '@/data/endorsements';

type FilterValue = 'all' | EndorsementCategory;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'founders', label: 'Founders & CEOs' },
  { value: 'sales-leaders', label: 'CROs & VPs of Sales' },
  { value: 'enterprise', label: 'Enterprise Tech Leaders' },
];

export default function ExecutiveEndorsementsLedger() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');

  const counts: Record<FilterValue, number> = {
    all: LINKEDIN_ENDORSEMENTS.length,
    founders: LINKEDIN_ENDORSEMENTS.filter((item) => item.category === 'founders').length,
    'sales-leaders': LINKEDIN_ENDORSEMENTS.filter((item) => item.category === 'sales-leaders').length,
    enterprise: LINKEDIN_ENDORSEMENTS.filter((item) => item.category === 'enterprise').length,
  };

  const visibleItems =
    activeFilter === 'all'
      ? LINKEDIN_ENDORSEMENTS
      : LINKEDIN_ENDORSEMENTS.filter((item) => item.category === activeFilter);

  return (
    <section id="endorsements" className="mb-20 scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-[#111111]/45 mb-2">From founders &amp; operators</p>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#111111]">
            What CEOs, CROs, and sales leaders say.
          </h2>
        </div>
        <a
          href={LINKEDIN_RECOMMENDATIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-[#111111]/70 hover:text-[#111111] transition-colors shrink-0"
        >
          More recommendations on LinkedIn &rarr;
        </a>
      </div>

      {/* Role Filters */}
      <div
        role="group"
        aria-label="Filter executive endorsements by role"
        className="flex flex-wrap gap-2 mb-8"
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveFilter(filter.value)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                  : 'bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/35 hover:text-[#141413]'
              }`}
            >
              {filter.label}{' '}
              <span className={isActive ? 'text-white/60' : 'text-[#6b665e]'}>
                ({counts[filter.value]})
              </span>
            </button>
          );
        })}
      </div>

      {/* Endorsements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleItems.map((item) => (
          <blockquote
            key={item.id}
            className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#111111]/45 mb-4">
                <span className="font-medium text-[#111111]/70">{item.categoryLabel}</span>
                <span>
                  {item.date ? `${item.relationship} · ${item.date}` : item.relationship}
                </span>
              </div>
              <p className="text-sm sm:text-[15px] text-[#111111]/85 font-light leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>
            <footer className="pt-4 border-t border-black/[0.06] flex items-baseline justify-between gap-4">
              <div>
                <div className="font-medium text-sm text-[#111111]">{item.name}</div>
                <div className="text-xs text-[#111111]/55 font-light mt-0.5">{item.role}</div>
              </div>
              <span className="text-xs text-[#111111]/35 shrink-0">LinkedIn</span>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
