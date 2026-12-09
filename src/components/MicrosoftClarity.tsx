'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { isSelfExcluded } from '@/lib/firstPartyAnalytics';

const CLARITY_CACHE_KEY = 'slc_clarity_id_v1';
let sessionLookupDone = false;

export default function MicrosoftClarity() {
  const pathname = usePathname();
  const isPrivateRoute = /^\/(admin|unlock|brief)(\/|$)/i.test(pathname || '');
  const [clarityId, setClarityId] = useState('');

  useEffect(() => {
    if (clarityId || isPrivateRoute || isSelfExcluded() || sessionLookupDone) return;
    sessionLookupDone = true;

    let cancelled = false;
    const fromEnv = (process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || '').trim();
    if (fromEnv) {
      Promise.resolve(fromEnv).then((id) => {
        if (!cancelled) setClarityId(id);
      });
      return () => {
        cancelled = true;
      };
    }
    let cached: string | null = null;
    try {
      cached = sessionStorage.getItem(CLARITY_CACHE_KEY);
    } catch {
      // Ignore storage errors
    }

    if (cached !== null) {
      if (cached) {
        Promise.resolve(cached).then((id) => {
          if (!cancelled) setClarityId(id);
        });
      }
      return () => {
        cancelled = true;
      };
    }

    fetch('/api/funnel-settings')
      .then((res) => res.json())
      .then((data) => {
        const nextId =
          typeof data?.clarityProjectId === 'string' ? data.clarityProjectId.trim() : '';
        try {
          sessionStorage.setItem(CLARITY_CACHE_KEY, nextId);
        } catch {
          // Ignore storage errors
        }
        if (!cancelled && nextId) setClarityId(nextId);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [clarityId, isPrivateRoute]);

  // Strict alphanumeric check before injecting into inline script
  if (isPrivateRoute || !clarityId || !/^[a-zA-Z0-9_-]{4,32}$/.test(clarityId)) {
    return null;
  }

  return (
    <Script id="ms-clarity-init" strategy="afterInteractive">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${clarityId}");
      `}
    </Script>
  );
}
