'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getOrCreateSessionId } from '@/lib/firstPartyAnalytics';

const ANGELLIST_URL = 'https://venture.angellist.com/v/milosventures/syndicate';

const INVESTOR_TYPES = [
  'Operator / Angel',
  'Individual Accredited Investor',
  'Family Office',
  'VC / Institutional Fund',
];

const CHECK_SIZES = [
  '$10K – $25K',
  '$25K – $50K',
  '$50K – $100K',
  '$100K – $250K+',
];

const FOUNDER_SECTORS = [
  'AI / Foundation & Applied',
  'Robotics & Autonomy',
  'Defense & Dual-Use',
  'Energy & Cleantech',
  'Other Deep Tech / B2B',
];

const FOUNDER_STAGES = [
  'Pre-Seed',
  'Seed',
  'Series A',
  'Series B+',
];

export default function InvestPortalForms() {
  const [activeTrack, setActiveTrack] = useState<'lp' | 'founder'>('lp');

  // Sync tab selection with URL hash (#lp or #founder)
  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#founder' || h === '#pitch') {
        setActiveTrack('founder');
      } else if (h === '#lp' || h === '#syndicate') {
        setActiveTrack('lp');
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  // LP state
  const [lpData, setLpData] = useState({
    name: '',
    email: '',
    linkedin: '',
    investorType: INVESTOR_TYPES[0],
    checkSize: CHECK_SIZES[1],
    notes: '',
    accreditedConfirmed: false,
    fax_number: '',
  });
  const [lpSubmitting, setLpSubmitting] = useState(false);
  const [lpSuccess, setLpSuccess] = useState(false);
  const [lpError, setLpError] = useState('');

  // Founder state
  const [founderData, setFounderData] = useState({
    name: '',
    email: '',
    company: '',
    sector: FOUNDER_SECTORS[0],
    stage: FOUNDER_STAGES[1],
    arr: '',
    deckUrl: '',
    notes: '',
    alsoOpenToGtm: false,
    fax_number: '',
  });
  const [founderSubmitting, setFounderSubmitting] = useState(false);
  const [founderSuccess, setFounderSuccess] = useState(false);
  const [founderGtmChecked, setFounderGtmChecked] = useState(false);
  const [founderError, setFounderError] = useState('');

  const handleLpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lpData.accreditedConfirmed) {
      setLpError('Please confirm your accredited investor status before submitting.');
      return;
    }
    setLpSubmitting(true);
    setLpError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'milos_lp',
          ...lpData,
          sessionId: getOrCreateSessionId(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Unable to submit right now.');
      }
      setLpSuccess(true);
    } catch (err) {
      setLpError(
        err instanceof Error
          ? err.message
          : 'Unable to submit right now. Please try again or email scott@scottleeseconsulting.com.'
      );
    } finally {
      setLpSubmitting(false);
    }
  };

  const handleFounderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFounderSubmitting(true);
    setFounderError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'milos_founder',
          ...founderData,
          sessionId: getOrCreateSessionId(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Unable to submit right now.');
      }
      setFounderGtmChecked(founderData.alsoOpenToGtm);
      setFounderSuccess(true);
    } catch (err) {
      setFounderError(
        err instanceof Error
          ? err.message
          : 'Unable to submit right now. Please try again or email scott@scottleeseconsulting.com.'
      );
    } finally {
      setFounderSubmitting(false);
    }
  };

  return (
    <section
      id="connect"
      className="py-20 md:py-24 px-6 border-t border-[#141413]/[0.09] scroll-mt-20"
    >
      {/* Hidden hash targets for smooth direct linking */}
      <div id="lp" className="scroll-mt-24" />
      <div id="founder" className="scroll-mt-24" />

      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm text-[#6b665e] mb-2">Direct intake &middot; Reviewed by Scott &amp; Taylor</p>
          <h2 className="text-3xl sm:text-5xl font-serif tracking-tight text-[#141413] mb-4">
            Connect with Milos Ventures.
          </h2>
          <p className="text-base text-[#3d3a34] leading-relaxed">
            Share a few details below so we know who we&apos;re talking to before routing syndicate access or reviewing a deck.
          </p>
        </div>

        {/* 2-Track Switcher */}
        <div className="flex justify-center mb-8">
          <div className="flex w-full sm:w-auto sm:inline-flex rounded-lg border border-[#141413]/14 bg-[#f0eee6] p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTrack('lp')}
              className={`flex-1 sm:flex-none px-3 sm:px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer text-center ${
                activeTrack === 'lp'
                  ? 'bg-[#141413] text-[#faf9f5]'
                  : 'text-[#3d3a34] hover:text-[#141413]'
              }`}
            >
              Accredited Investors (LPs)
            </button>
            <button
              type="button"
              onClick={() => setActiveTrack('founder')}
              className={`flex-1 sm:flex-none px-3 sm:px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer text-center ${
                activeTrack === 'founder'
                  ? 'bg-[#141413] text-[#faf9f5]'
                  : 'text-[#3d3a34] hover:text-[#141413]'
              }`}
            >
              Founders Raising Capital
            </button>
          </div>
        </div>

        {/* TRACK 1: ACCREDITED INVESTORS (LP) */}
        {activeTrack === 'lp' && (
          <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-7 sm:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            {lpSuccess ? (
              <div className="text-center py-6 max-w-xl mx-auto">
                <p className="text-xs uppercase tracking-wider text-[#6b665e] mb-2">
                  Request logged
                </p>
                <h3 className="text-3xl font-serif text-[#141413] mb-3">
                  You&apos;re on our list.
                </h3>
                <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed mb-7">
                  We emailed you the direct link as well. Complete accreditation verification and request to back Milos Ventures on AngelList below:
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
                  <a
                    href={ANGELLIST_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors"
                  >
                    Continue to AngelList Syndicate &rarr;
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setLpSuccess(false);
                      setLpData({
                        name: '',
                        email: '',
                        linkedin: '',
                        investorType: INVESTOR_TYPES[0],
                        checkSize: CHECK_SIZES[1],
                        notes: '',
                        accreditedConfirmed: false,
                        fax_number: '',
                      });
                    }}
                    className="px-5 py-3.5 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 text-xs font-medium text-[#3d3a34] cursor-pointer"
                  >
                    Submit another inquiry
                  </button>
                </div>
                <p className="text-xs text-[#6b665e]">
                  Deploying $50K+ per SPV or representing a family office? Reply directly to the confirmation email and Scott or Taylor will connect 1-on-1.
                </p>
              </div>
            ) : (
              <form onSubmit={handleLpSubmit} className="space-y-5">
                <div className="border-b border-[#141413]/[0.08] pb-5 mb-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#6b665e] mb-1">For accredited investors</div>
                    <h3 className="text-2xl sm:text-3xl font-serif text-[#141413]">
                      Request syndicate access
                    </h3>
                  </div>
                  <a
                    href={ANGELLIST_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#6b665e] hover:text-[#141413] underline underline-offset-4 transition-colors shrink-0"
                  >
                    Already backed us? Open AngelList ↗
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="lp-name" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Full Name *
                    </label>
                    <input
                      id="lp-name"
                      type="text"
                      required
                      placeholder="Jane Smith"
                      value={lpData.name}
                      onChange={(e) => setLpData({ ...lpData, name: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <div>
                    <label htmlFor="lp-email" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Email *
                    </label>
                    <input
                      id="lp-email"
                      type="email"
                      required
                      placeholder="jane@firm.com"
                      value={lpData.email}
                      onChange={(e) => setLpData({ ...lpData, email: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="lp-type" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Investor Profile
                    </label>
                    <select
                      id="lp-type"
                      value={lpData.investorType}
                      onChange={(e) => setLpData({ ...lpData, investorType: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    >
                      {INVESTOR_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="lp-check" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Typical SPV Allocation
                    </label>
                    <select
                      id="lp-check"
                      value={lpData.checkSize}
                      onChange={(e) => setLpData({ ...lpData, checkSize: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    >
                      {CHECK_SIZES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="lp-linkedin" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    LinkedIn or Firm URL
                  </label>
                  <input
                    id="lp-linkedin"
                    type="text"
                    placeholder="https://linkedin.com/in/..."
                    value={lpData.linkedin}
                    onChange={(e) => setLpData({ ...lpData, linkedin: e.target.value })}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <div>
                  <label htmlFor="lp-notes" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Sectors of interest or quick context (optional)
                  </label>
                  <textarea
                    id="lp-notes"
                    rows={2}
                    placeholder="AI infrastructure, defense, energy, co-investment interest..."
                    value={lpData.notes}
                    onChange={(e) => setLpData({ ...lpData, notes: e.target.value })}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <label className="flex items-start gap-3 rounded-lg bg-[#faf9f5] border border-[#141413]/[0.09] p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lpData.accreditedConfirmed}
                    onChange={(e) =>
                      setLpData({ ...lpData, accreditedConfirmed: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 accent-[#141413] cursor-pointer shrink-0"
                  />
                  <span className="text-xs text-[#3d3a34] leading-relaxed">
                    I confirm I am an <strong>Accredited Investor</strong> (as defined under SEC Rule 501) requesting general information about future Milos Ventures syndicate participation.
                  </span>
                </label>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="lp-fax">Fax</label>
                  <input
                    id="lp-fax"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={lpData.fax_number}
                    onChange={(e) => setLpData({ ...lpData, fax_number: e.target.value })}
                  />
                </div>

                {lpError && <p className="text-xs text-[#9f1239]">{lpError}</p>}

                <button
                  type="submit"
                  disabled={lpSubmitting}
                  className="w-full rounded-lg bg-[#141413] text-[#faf9f5] py-3.5 text-sm font-medium hover:bg-[#2c2b28] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {lpSubmitting ? 'Submitting...' : 'Unlock AngelList Syndicate Link →'}
                </button>

                <p className="text-[11px] text-[#6b665e] leading-relaxed text-center pt-1">
                  Informational &amp; relationship-building intake only. Nothing on this page constitutes an offer to sell or a solicitation of an offer to buy any security. Formal accreditation verification and SPV execution take place exclusively via AngelList.
                </p>
              </form>
            )}
          </div>
        )}

        {/* TRACK 2: FOUNDERS RAISING CAPITAL */}
        {activeTrack === 'founder' && (
          <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-7 sm:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            {founderSuccess ? (
              <div className="text-center py-6 max-w-xl mx-auto">
                <p className="text-xs uppercase tracking-wider text-[#6b665e] mb-2">
                  Deck received
                </p>
                <h3 className="text-3xl font-serif text-[#141413] mb-3">
                  Scott &amp; Taylor have your note.
                </h3>
                <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed mb-7">
                  We review every AI, robotics, defense, energy, and deep-tech submission directly. If there&apos;s a strong thesis match, one of us will follow up within a few days.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {founderGtmChecked && (
                    <Link
                      href="/advisory"
                      className="px-6 py-3 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] font-medium text-sm transition-colors"
                    >
                      View GTM Advisory &amp; RevOps &rarr;
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFounderSuccess(false);
                      setFounderData({
                        name: '',
                        email: '',
                        company: '',
                        sector: FOUNDER_SECTORS[0],
                        stage: FOUNDER_STAGES[1],
                        arr: '',
                        deckUrl: '',
                        notes: '',
                        alsoOpenToGtm: false,
                        fax_number: '',
                      });
                    }}
                    className="px-5 py-3 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 text-xs font-medium text-[#3d3a34] cursor-pointer"
                  >
                    Submit another company
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFounderSubmit} className="space-y-5">
                <div className="border-b border-[#141413]/[0.08] pb-5 mb-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#6b665e] mb-1">For founders raising capital</div>
                    <h3 className="text-2xl sm:text-3xl font-serif text-[#141413]">
                      Share your company &amp; deck
                    </h3>
                  </div>
                  <a
                    href="https://www.linkedin.com/company/milosventures/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#6b665e] hover:text-[#141413] underline underline-offset-4 transition-colors shrink-0"
                  >
                    Milos Ventures on LinkedIn ↗
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="fnd-name" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Your Name *
                    </label>
                    <input
                      id="fnd-name"
                      type="text"
                      required
                      placeholder="Alex Chen"
                      value={founderData.name}
                      onChange={(e) => setFounderData({ ...founderData, name: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <div>
                    <label htmlFor="fnd-email" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Work Email *
                    </label>
                    <input
                      id="fnd-email"
                      type="email"
                      required
                      placeholder="alex@company.ai"
                      value={founderData.email}
                      onChange={(e) => setFounderData({ ...founderData, email: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="fnd-company" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Company Name *
                    </label>
                    <input
                      id="fnd-company"
                      type="text"
                      required
                      placeholder="Acme Robotics"
                      value={founderData.company}
                      onChange={(e) => setFounderData({ ...founderData, company: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <div>
                    <label htmlFor="fnd-sector" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Sector
                    </label>
                    <select
                      id="fnd-sector"
                      value={founderData.sector}
                      onChange={(e) => setFounderData({ ...founderData, sector: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    >
                      {FOUNDER_SECTORS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="fnd-stage" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Round Stage
                    </label>
                    <select
                      id="fnd-stage"
                      value={founderData.stage}
                      onChange={(e) => setFounderData({ ...founderData, stage: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    >
                      {FOUNDER_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fnd-arr" className="block text-xs font-medium text-[#3d3a34] mb-2">
                      Current ARR / Traction
                    </label>
                    <input
                      id="fnd-arr"
                      type="text"
                      placeholder="e.g., Pre-revenue, $600K ARR, $2.5M ARR"
                      value={founderData.arr}
                      onChange={(e) => setFounderData({ ...founderData, arr: e.target.value })}
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="fnd-deck" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    Deck / DocSend / Memo URL *
                  </label>
                  <input
                    id="fnd-deck"
                    type="text"
                    required
                    placeholder="https://docsend.com/view/..."
                    value={founderData.deckUrl}
                    onChange={(e) => setFounderData({ ...founderData, deckUrl: e.target.value })}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <div>
                  <label htmlFor="fnd-notes" className="block text-xs font-medium text-[#3d3a34] mb-2">
                    What you&apos;re building &amp; round details
                  </label>
                  <textarea
                    id="fnd-notes"
                    rows={3}
                    placeholder="2–3 sentences on the product, customer traction, round size, and lead investor (if any)."
                    value={founderData.notes}
                    onChange={(e) => setFounderData({ ...founderData, notes: e.target.value })}
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <label className="flex items-start gap-3 rounded-lg bg-[#faf9f5] border border-[#141413]/[0.09] p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={founderData.alsoOpenToGtm}
                    onChange={(e) =>
                      setFounderData({ ...founderData, alsoOpenToGtm: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 accent-[#141413] cursor-pointer shrink-0"
                  />
                  <span className="text-xs text-[#3d3a34] leading-relaxed">
                    We&apos;re past $500K ARR and also interested in exploring GTM Advisory, RevOps, or Founding AE Recruiting with Scott&apos;s team.
                  </span>
                </label>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="fnd-fax">Fax</label>
                  <input
                    id="fnd-fax"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={founderData.fax_number}
                    onChange={(e) => setFounderData({ ...founderData, fax_number: e.target.value })}
                  />
                </div>

                {founderError && <p className="text-xs text-[#9f1239]">{founderError}</p>}

                <button
                  type="submit"
                  disabled={founderSubmitting}
                  className="w-full rounded-lg bg-[#141413] text-[#faf9f5] py-3.5 text-sm font-medium hover:bg-[#2c2b28] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {founderSubmitting ? 'Sending...' : 'Submit Deck to Scott & Taylor →'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
