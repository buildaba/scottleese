'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function UnlockForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get('next') || '/admin';
  const urlError = searchParams.get('error');
  const nextPath =
    rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/admin';

  const [mode, setMode] = useState<'magic' | 'passcode'>('magic');
  const [passcodeEnabled, setPasscodeEnabled] = useState(false);

  // Magic Link State
  const [email, setEmail] = useState('');
  const [magicSentTo, setMagicSentTo] = useState<string | null>(null);
  const [magicLoading, setMagicLoading] = useState(false);

  // Passcode Fallback State
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState(
    urlError === 'expired'
      ? 'That sign-in link expired or is invalid. Request a fresh link below.'
      : ''
  );

  useEffect(() => {
    let cancelled = false;
    fetch('/api/unlock', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: { magicLinkEnabled?: boolean; passcodeEnabled?: boolean }) => {
        if (cancelled) return;
        setPasscodeEnabled(Boolean(data.passcodeEnabled));
        if (data.magicLinkEnabled === false && data.passcodeEnabled) {
          setMode('passcode');
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleMagicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMagicLoading(true);
    try {
      const res = await fetch('/api/unlock/magic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), next: nextPath }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMagicSentTo(email.trim().toLowerCase());
      } else {
        setError(data.error || 'Unable to send sign-in link right now.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setMagicLoading(false);
    }
  };

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        window.location.assign(nextPath);
        return;
      } else {
        setError(data.error || 'Incorrect access code. Please try again.');
        setIsLoading(false);
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#faf9f5] text-[#141413] flex flex-col justify-between p-6 md:p-12 overflow-y-auto">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between border-b border-[#141413]/[0.09] pb-6">
        <span className="text-xl font-serif font-medium tracking-tight text-[#141413]">
          Scott Leese
        </span>
        <span className="text-xs text-[#3d3a34] font-medium px-3 py-1 rounded-md border border-[#141413]/12 bg-[#f0eee6]">
          Admin
        </span>
      </div>

      {/* Center Lock Box */}
      <div className="max-w-md w-full mx-auto my-12 bg-white rounded-xl border border-[#141413]/[0.09] p-8 sm:p-9 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="text-xs text-[#6b665e] mb-2">
          Admin Access
        </div>

        {mode === 'magic' ? (
          <>
            <h1 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] mb-3 leading-tight">
              Admin Sign-In
            </h1>
            <p className="text-sm text-[#3d3a34] leading-relaxed mb-8">
              Enter your authorized admin email to receive a 1-click sign-in link for{' '}
              <strong>scottleese.com</strong> CRM, Traffic Radar, and funnel controls.
            </p>

            {magicSentTo ? (
              <div className="space-y-5">
                <div className="p-5 rounded-lg bg-[#f0eee6] space-y-2">
                  <div className="text-xs text-emerald-800 font-medium">
                    Check your inbox
                  </div>
                  <p className="text-sm text-[#3d3a34] leading-relaxed">
                    If <strong>{magicSentTo}</strong> is an authorized admin, your 1-click sign-in link is on the way. It stays active for 15 minutes and keeps this browser signed in for 30 days.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMagicSentTo(null);
                    setError('');
                  }}
                  className="text-xs text-[#3d3a34] hover:text-[#141413] underline cursor-pointer"
                >
                  Send another link or switch email
                </button>
              </div>
            ) : (
              <form onSubmit={handleMagicSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-medium text-[#3d3a34] mb-2"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    autoFocus
                    required
                    className="w-full bg-[#faf9f5] border border-[#141413]/15 rounded-lg px-4 py-3 text-[#141413] placeholder:text-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors text-base"
                  />
                </div>

                {error && <p className="text-xs text-[#9f1239] font-medium">{error}</p>}

                <button
                  type="submit"
                  disabled={magicLoading}
                  className="w-full py-3 px-6 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  {magicLoading ? 'Sending Link...' : 'Email Me a Sign-In Link →'}
                </button>
              </form>
            )}

            {passcodeEnabled && (
              <div className="mt-6 pt-5 border-t border-[#141413]/[0.09] text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('passcode');
                    setError('');
                  }}
                  className="text-xs text-[#6b665e] hover:text-[#141413] cursor-pointer"
                >
                  Use admin passcode instead
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <h1 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413] mb-3 leading-tight">
              Enter Admin Passcode
            </h1>
            <p className="text-sm text-[#3d3a34] leading-relaxed mb-8">
              Restricted to authorized operators for <strong>scottleese.com</strong> CRM, CAPI, and funnel settings.
            </p>

            <form onSubmit={handlePasscodeSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="access-password"
                  className="block text-xs font-medium text-[#3d3a34] mb-2"
                >
                  Passcode
                </label>
                <input
                  id="access-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password..."
                  autoFocus
                  required
                  className="w-full bg-[#faf9f5] border border-[#141413]/15 rounded-lg px-4 py-3 text-[#141413] placeholder:text-[#141413]/35 focus:outline-none focus:border-[#141413] transition-colors text-base"
                />
              </div>

              {error && <p className="text-xs text-[#9f1239] font-medium">{error}</p>}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-6 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {isLoading ? 'Unlocking...' : 'Sign In →'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#141413]/[0.09] text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('magic');
                  setError('');
                }}
                className="text-xs text-[#6b665e] hover:text-[#141413] cursor-pointer"
              >
                &larr; Sign in with email link instead
              </button>
            </div>
          </>
        )}
      </div>

      {/* Bottom Footer */}
      <div className="max-w-6xl w-full mx-auto border-t border-[#141413]/[0.09] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6b665e]">
        <span>&copy; {new Date().getFullYear()} Scott Leese Consulting. All rights reserved.</span>
        <span>Restricted Access</span>
      </div>
    </div>
  );
}

export default function UnlockPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-[100] bg-[#faf9f5]" />}>
      <UnlockForm />
    </Suspense>
  );
}
