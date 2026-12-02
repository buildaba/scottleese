'use client';

import React, { useState } from 'react';
import { getOrCreateSessionId, sendFirstPartyEngagement } from '@/lib/firstPartyAnalytics';

interface NewsletterFormProps {
  variant?: 'hero' | 'bottom' | 'compact';
  buttonText?: string;
  placeholder?: string;
  idPrefix?: string;
}

export default function NewsletterForm({
  variant = 'hero',
  buttonText,
  placeholder = 'you@company.com',
  idPrefix = 'nl',
}: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          source: `newsletter_${variant}_${idPrefix}`,
          sessionId: getOrCreateSessionId(),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        sendFirstPartyEngagement({
          event_kind: 'interaction',
          event_name: 'newsletter_subscribed',
          target_id: `${variant}_${idPrefix}`,
        });
        setStatus('success');
        setMessage("You're on the list. Expect Scott's next note Thursday.");
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error — please try again in a moment.');
    }
  };

  const defaultButtonText =
    buttonText || (variant === 'hero' ? 'Subscribe Free' : 'Subscribe');

  return (
    <div className="w-full max-w-xl">
      {status === 'success' ? (
        <div className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <h4 className="text-2xl font-serif text-[#141413] mb-2">You&apos;re in.</h4>
          <p className="text-sm text-[#3d3a34] mb-5">{message}</p>
          <button
            type="button"
            onClick={() => setStatus('idle')}
            className="text-xs font-medium text-[#3d3a34] hover:text-[#141413] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Add another email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="w-full">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor={`${idPrefix}-email`} className="sr-only">
              Work Email Address
            </label>
            <input
              id={`${idPrefix}-email`}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder={placeholder}
              required
              disabled={status === 'loading'}
              className="flex-1 min-w-0 bg-white border border-[#141413]/15 rounded-lg px-4 py-3 text-sm text-[#141413] focus:outline-none focus:border-[#141413] transition-colors placeholder:text-[#141413]/35"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="shrink-0 whitespace-nowrap px-6 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] disabled:opacity-50 text-sm font-medium transition-colors w-full sm:w-auto cursor-pointer"
            >
              {status === 'loading' ? 'Joining...' : defaultButtonText}
            </button>
          </div>

          {status === 'error' && (
            <p className="mt-2.5 text-xs text-[#9f1239] text-left">{message}</p>
          )}

          {variant !== 'compact' && (
            <p className="mt-3.5 text-xs text-[#6b665e]">
              4,500+ founders, CROs, and VPs of Sales. Unsubscribe anytime.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
