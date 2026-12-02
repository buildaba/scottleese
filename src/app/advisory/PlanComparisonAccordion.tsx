'use client';

import { Fragment, useState } from 'react';

interface ComparisonRow {
  title: string;
  desc: string;
  starter: boolean | string;
  revops: boolean | string;
  complete: boolean | string;
  recruiting: boolean | string;
}

interface ComparisonSection {
  category: string;
  rows: ComparisonRow[];
}

export default function PlanComparisonAccordion({
  sections,
}: {
  sections: ComparisonSection[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div id="plans" className="scroll-mt-24">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full bg-white rounded-lg border border-[#141413]/[0.09] hover:border-[#141413]/25 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left transition-colors cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div>
          <div className="text-xs text-[#6b665e] mb-1">
            Full deliverable breakdown
          </div>
          <div className="text-lg sm:text-xl font-serif text-[#141413]">
            Compare everything included across Starter, RevOps, Complete &amp; Recruiting
          </div>
        </div>
        <span className="text-sm font-medium text-[#3d3a34] shrink-0">
          {open ? 'Hide details −' : 'Show details +'}
        </span>
      </button>

      {open && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#141413]/[0.09] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-[#141413]/[0.09] bg-[#faf9f5]">
                <th className="p-5 text-xs font-medium text-[#6b665e] w-[42%]">
                  Deliverable
                </th>
                <th className="p-5 text-center w-[14%] border-l border-[#141413]/[0.07]">
                  <div className="font-serif text-lg text-[#141413]">Starter</div>
                  <div className="text-xs text-[#6b665e]">$3K/mo</div>
                </th>
                <th className="p-5 text-center w-[14%] border-l border-[#141413]/[0.07]">
                  <div className="font-serif text-lg text-[#141413]">RevOps</div>
                  <div className="text-xs text-[#6b665e]">$5K/mo</div>
                </th>
                <th className="p-5 text-center w-[15%] border-l border-[#141413]/[0.07] bg-[#141413] text-[#faf9f5]">
                  <div className="font-serif text-lg">Complete</div>
                  <div className="text-xs text-white/60">$10K/mo</div>
                </th>
                <th className="p-5 text-center w-[15%] border-l border-[#141413]/[0.07] bg-[#f0eee6]">
                  <div className="font-serif text-base text-[#141413]">Recruiting</div>
                  <div className="text-xs text-[#6b665e]">Network &amp; Search</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => (
                <Fragment key={section.category}>
                  <tr className="bg-[#f5f4ed] border-b border-[#141413]/[0.07]">
                    <td
                      colSpan={5}
                      className="px-5 py-2.5 text-xs font-medium text-[#3d3a34]"
                    >
                      {section.category}
                    </td>
                  </tr>
                  {section.rows.map((row) => (
                    <tr
                      key={row.title}
                      className="border-b border-[#141413]/[0.06] last:border-b-0 hover:bg-[#faf9f5] transition-colors"
                    >
                      <td className="p-5">
                        <div className="font-medium text-sm text-[#141413] mb-1">{row.title}</div>
                        <div className="text-xs text-[#6b665e] leading-relaxed">
                          {row.desc}
                        </div>
                      </td>
                      <td className="p-5 text-center border-l border-[#141413]/[0.06]">
                        {row.starter === true ? (
                          <span className="text-base font-medium text-[#141413]">✓</span>
                        ) : row.starter === 'Add-on' ? (
                          <span className="text-xs px-2 py-0.5 rounded-md bg-[#f0eee6] text-[#3d3a34]">
                            Add-on
                          </span>
                        ) : (
                          <span className="text-[#141413]/20">—</span>
                        )}
                      </td>
                      <td className="p-5 text-center border-l border-[#141413]/[0.06]">
                        {row.revops === true ? (
                          <span className="text-base font-medium text-[#141413]">✓</span>
                        ) : row.revops === 'Add-on' ? (
                          <span className="text-xs px-2 py-0.5 rounded-md bg-[#f0eee6] text-[#3d3a34]">
                            Add-on
                          </span>
                        ) : (
                          <span className="text-[#141413]/20">—</span>
                        )}
                      </td>
                      <td className="p-5 text-center border-l border-[#141413]/[0.06] bg-[#141413]/[0.02]">
                        {row.complete ? (
                          <span className="text-base font-semibold text-[#141413]">✓</span>
                        ) : (
                          <span className="text-[#141413]/20">—</span>
                        )}
                      </td>
                      <td className="p-5 text-center border-l border-[#141413]/[0.06] bg-[#f0eee6]/45">
                        {row.recruiting ? (
                          <span className="text-base font-semibold text-[#141413]">✓</span>
                        ) : (
                          <span className="text-[#141413]/20">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
