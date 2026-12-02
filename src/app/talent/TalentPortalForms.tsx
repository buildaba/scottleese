'use client';

import { useState, useEffect } from 'react';
import { fireBrowserMetaEvent } from '@/components/MetaPixel';
import { getOrCreateSessionId } from '@/lib/firstPartyAnalytics';

function getCookieValue(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : undefined;
}

const EMPLOYER_ROLES = [
  'First VP of Sales / Head of Sales',
  'Founding Account Executive (AE #1–3)',
  'Enterprise / Mid-Market AE',
  'SDR Leader / Outbound Team Lead',
  'RevOps Manager / CRM Systems Architect',
  'Fractional CRO / Interim Sales Leader',
];

const CANDIDATE_ROLES = [
  'VP of Sales / CRO ($0→$10M or $10M→$25M)',
  'Founding AE (0→1 Builder)',
  'Enterprise / Senior Account Executive',
  'Sales Manager / Player-Coach',
  'RevOps / GTM Systems Leader',
  'SDR / Outbound Specialist',
];

export default function TalentPortalForms() {
  const [activeTab, setActiveTab] = useState<'employer' | 'candidate'>('employer');
  const [employerSuccess, setEmployerSuccess] = useState(false);
  const [candidateSuccess, setCandidateSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedEmployerRoles, setSelectedEmployerRoles] = useState<string[]>([]);
  const [selectedCandidateRole, setSelectedCandidateRole] = useState<string>(CANDIDATE_ROLES[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#apply-bench') {
        setActiveTab('candidate');
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const toggleEmployerRole = (role: string) => {
    setSelectedEmployerRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleEmployerSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    const formData = new FormData(e.currentTarget);
    const eventId = `emp_lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const fbp = getCookieValue('_fbp');
    const fbc = getCookieValue('_fbc');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'slc_talent_bench_employer',
          company: formData.get('company'),
          website: formData.get('website'),
          name: formData.get('name'),
          email: formData.get('email'),
          linkedin: formData.get('linkedin'),
          arrStage: formData.get('arrStage'),
          rolesNeeded: selectedEmployerRoles,
          notes: formData.get('notes'),
          fax_number: formData.get('fax_number'),
          eventId,
          fbp,
          fbc,
          sessionId: getOrCreateSessionId(),
        }),
      });
      if (!res.ok) throw new Error('Submission failed');
      const resData = await res.json().catch(() => ({}));
      if (!resData.ignored) {
        fireBrowserMetaEvent(
          'Lead',
          {
            content_name: 'GTM Recruiting Employer Inquiry',
            content_category: 'Recruiting',
            value: 300,
            currency: 'USD',
          },
          eventId
        );
        fireBrowserMetaEvent(
          'QualifiedLead',
          {
            content_name: 'GTM Recruiting Employer Inquiry',
            content_category: String(formData.get('arrStage') || 'Recruiting'),
            value: 5000,
            currency: 'USD',
          },
          `qual_${resData.id || eventId}`
        );
      }
      setEmployerSuccess(true);
    } catch {
      setFormError('Unable to submit right now. Please try again or email scott@scottleeseconsulting.com.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCandidateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    const formData = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'slc_talent_bench_candidate',
          name: formData.get('name'),
          email: formData.get('email'),
          linkedin: formData.get('linkedin'),
          roleTrack: selectedCandidateRole,
          acvRange: formData.get('acvRange'),
          quotaRecord: formData.get('quotaRecord'),
          compExpectation: formData.get('compExpectation'),
          whyBench: formData.get('whyBench'),
          fax_number: formData.get('fax_number'),
          sessionId: getOrCreateSessionId(),
        }),
      });
      if (!res.ok) throw new Error('Submission failed');
      setCandidateSuccess(true);
    } catch {
      setFormError('Unable to submit right now. Please try again or email scott@scottleeseconsulting.com.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#141413]/[0.09] bg-white overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      {/* Two-Track Toggle */}
      <div className="p-2 bg-[#f0eee6] grid grid-cols-1 md:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('employer')}
          className={`p-5 rounded-lg text-left transition-colors cursor-pointer ${
            activeTab === 'employer'
              ? 'bg-[#141413] text-[#faf9f5] shadow-xs'
              : 'bg-transparent text-[#141413] hover:bg-white/60'
          }`}
        >
          <div className={`text-xs mb-1 ${activeTab === 'employer' ? 'text-white/60' : 'text-[#6b665e]'}`}>
            For founders, CEOs &amp; VCs
          </div>
          <div className="text-xl font-serif">Hire GTM Talent</div>
          <div className={`text-xs mt-1 ${activeTab === 'employer' ? 'text-white/75' : 'text-[#3d3a34]'}`}>
            Request warm introductions to vetted AEs, RevOps &amp; VPs of Sales.
          </div>
        </button>

        <button
          type="button"
          id="apply-bench"
          onClick={() => setActiveTab('candidate')}
          className={`p-5 rounded-lg text-left transition-colors cursor-pointer ${
            activeTab === 'candidate'
              ? 'bg-[#141413] text-[#faf9f5] shadow-xs'
              : 'bg-transparent text-[#141413] hover:bg-white/60'
          }`}
        >
          <div className={`text-xs mb-1 ${activeTab === 'candidate' ? 'text-white/60' : 'text-[#6b665e]'}`}>
            For GTM operators &amp; sellers
          </div>
          <div className="text-xl font-serif">Join the Talent Network</div>
          <div className={`text-xs mt-1 ${activeTab === 'candidate' ? 'text-white/75' : 'text-[#3d3a34]'}`}>
            Join the confidential pool and get matched with high-growth startups.
          </div>
        </button>
      </div>

      {/* Form Body */}
      <div className="p-7 md:p-9">
        {activeTab === 'employer' ? (
          employerSuccess ? (
            <div className="py-10 text-center max-w-lg mx-auto">
              <div className="inline-block px-3 py-1 rounded-md bg-emerald-50 text-xs font-medium text-emerald-800 mb-4">
                Hiring request received
              </div>
              <h3 className="text-3xl font-serif text-[#141413] mb-3">
                We&apos;ve got your role details.
              </h3>
              <p className="text-sm text-[#3d3a34] mb-7">
                Our team will review your brief against active operators in our network and follow up with next steps.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmployerSuccess(false);
                  setSelectedEmployerRoles([]);
                }}
                className="text-sm font-medium underline underline-offset-4 text-[#141413] cursor-pointer"
              >
                Submit another role
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmployerSubmit} className="space-y-6">
              <div className="hidden" aria-hidden="true">
                <label htmlFor="emp_fax_number">Fax</label>
                <input id="emp_fax_number" name="fax_number" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-2">Company Name *</label>
                  <input
                    type="text"
                    name="company"
                    required
                    placeholder="Acme AI"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-2">Company Website *</label>
                  <input
                    type="text"
                    name="website"
                    required
                    placeholder="https://acme.ai"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-2">Your Name &amp; Title *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Alex Rivera, Founder & CEO"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-2">Work Email *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="alex@acme.ai"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-2">Your LinkedIn URL *</label>
                  <input
                    type="text"
                    name="linkedin"
                    required
                    placeholder="linkedin.com/in/alexrivera"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d3a34] mb-2">Current ARR &amp; ACV *</label>
                  <input
                    type="text"
                    name="arrStage"
                    required
                    placeholder="e.g., $2.5M ARR · $35K ACV"
                    className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-3">
                  Roles you&apos;re hiring (select all that apply)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EMPLOYER_ROLES.map((role) => {
                    const active = selectedEmployerRoles.includes(role);
                    return (
                      <button
                        type="button"
                        key={role}
                        onClick={() => toggleEmployerRole(role)}
                        className={`p-3.5 rounded-lg text-left border text-sm flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                            : 'bg-[#faf9f5] text-[#141413] border-[#141413]/12 hover:border-[#141413]/30'
                        }`}
                      >
                        <span>{role}</span>
                        <span className="text-xs ml-2">{active ? '✓' : '+'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-2">
                  Target timeline, comp range &amp; context
                </label>
                <textarea
                  name="notes"
                  rows={3}
                  placeholder="Share target OTE/base range, current sales team structure, and target start date..."
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>

              {formError && <p className="text-xs text-[#9f1239]">{formError}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Submitting...' : 'Request Vetted GTM Candidates →'}
              </button>
            </form>
          )
        ) : candidateSuccess ? (
          <div className="py-10 text-center max-w-lg mx-auto">
            <div className="inline-block px-3 py-1 rounded-md bg-emerald-50 text-xs font-medium text-emerald-800 mb-4">
              Profile logged
            </div>
            <h3 className="text-3xl font-serif text-[#141413] mb-3">
              You&apos;re in the recruiting review queue.
            </h3>
            <p className="text-sm text-[#3d3a34] mb-7">
              We review every submission against stage, ACV, and attainment benchmarks and reach out confidentially when a matching search opens.
            </p>
            <button
              type="button"
              onClick={() => setCandidateSuccess(false)}
              className="text-sm font-medium underline underline-offset-4 text-[#141413] cursor-pointer"
            >
              Submit another profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleCandidateSubmit} className="space-y-6">
            <div className="hidden" aria-hidden="true">
              <label htmlFor="cand_fax_number">Fax</label>
              <input id="cand_fax_number" name="fax_number" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <p className="text-xs text-[#6b665e]">
              100% confidential. We never share your profile with any founder or board without your explicit permission first.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-2">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Jordan Taylor"
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-2">Personal Email *</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="jordan@gmail.com"
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-2">LinkedIn Profile URL *</label>
                <input
                  type="text"
                  name="linkedin"
                  required
                  placeholder="linkedin.com/in/jordantaylor"
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-2">Primary Role Track *</label>
                <select
                  value={selectedCandidateRole}
                  onChange={(e) => setSelectedCandidateRole(e.target.value)}
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                >
                  {CANDIDATE_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-2">ARR Stage &amp; ACV Sold *</label>
                <input
                  type="text"
                  name="acvRange"
                  required
                  placeholder="e.g., Seed–Series B ($1M–$12M) · $25K–$80K ACV"
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d3a34] mb-2">Target Base / OTE *</label>
                <input
                  type="text"
                  name="compExpectation"
                  required
                  placeholder="e.g., $160K Base / $320K OTE + Equity"
                  className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3d3a34] mb-2">
                Quota Attainment &amp; Track Record *
              </label>
              <textarea
                name="quotaRecord"
                required
                rows={3}
                placeholder="Share your last 3 years of attainment %, self-sourced pipeline %, or revenue scaled..."
                className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
              />
            </div>

            {formError && <p className="text-xs text-[#9f1239]">{formError}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Profile to Recruiting Network →'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
