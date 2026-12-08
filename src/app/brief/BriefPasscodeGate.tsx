'use client';

import { useState } from 'react';

export default function BriefPasscodeGate() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/brief-unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        window.location.reload();
        return;
      }

      setError(data.error || 'Incorrect passcode. Please try again.');
      setIsLoading(false);
    } catch {
      setError('Connection error. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] flex flex-col justify-between p-6 md:p-12">
      {/* Minimal Header */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between border-b border-[#141413]/[0.09] pb-5">
        <div className="inline-flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/scott-avatar.jpg"
            alt="Scott Leese"
            className="w-8 h-8 rounded-full object-cover ring-1 ring-[#141413]/10"
          />
          <span className="text-lg font-serif font-medium tracking-tight text-[#141413]">
            Scott Leese
          </span>
        </div>
        <span className="text-xs text-[#6b665e] font-medium px-3 py-1 rounded-md border border-[#141413]/12 bg-[#f0eee6]">
          Private Brief
        </span>
      </div>

      {/* Center Passcode Card */}
      <div className="max-w-md w-full mx-auto my-12 bg-white rounded-xl border border-[#141413]/[0.09] p-8 sm:p-9 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="text-xs uppercase tracking-[0.12em] text-[#6b665e] mb-2">
          Restricted Partner Memo
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] mb-3 leading-tight">
          Platform, Funnel &amp; Growth Brief
        </h1>
        <p className="text-sm text-[#3d3a34] leading-relaxed mb-7">
          Prepared for Scott Leese. Enter the passcode to view what’s built on scottleese.com, the ad assets and emails ready for review, and ongoing scope.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="brief-passcode"
              className="block text-xs font-medium text-[#3d3a34] mb-2"
            >
              Passcode
            </label>
            <input
              id="brief-passcode"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter passcode..."
              autoFocus
              required
              autoComplete="current-password"
              className="w-full bg-[#faf9f5] border border-[#141413]/15 rounded-lg px-4 py-3 text-[#141413] placeholder:text-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors text-base"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#9f1239] font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-6 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            {isLoading ? 'Unlocking...' : 'Open Brief →'}
          </button>
        </form>
      </div>

      {/* Minimal Footer */}
      <div className="max-w-5xl w-full mx-auto border-t border-[#141413]/[0.09] pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6b665e]">
        <span>Confidential · Scott Leese Consulting</span>
        <span>Not indexed · Private link only</span>
      </div>
    </div>
  );
}
