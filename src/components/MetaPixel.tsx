'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { isSelfExcluded } from '@/lib/firstPartyAnalytics';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function getCookieValue(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

export function fireBrowserMetaEvent(
  eventName:
    | 'Lead'
    | 'Schedule'
    | 'ViewContent'
    | 'QualifiedLead'
    | 'EarlyStageLead'
    | 'DiagnosticComplete'
    | 'FormStart'
    | 'BookingStart',
  params: Record<string, unknown>,
  eventId?: string
) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function' || isSelfExcluded()) return;
  const isStandard =
    eventName === 'Lead' || eventName === 'Schedule' || eventName === 'ViewContent';
  if (eventId) {
    window.fbq(isStandard ? 'track' : 'trackCustom', eventName, params, { eventID: eventId });
  } else {
    window.fbq(isStandard ? 'track' : 'trackCustom', eventName, params);
  }
}

export default function MetaPixel() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const pathname = usePathname();
  const isPrivateRoute = /^\/(admin|unlock|brief)(\/|$)/i.test(pathname || '');
  const [pixelReady, setPixelReady] = useState(false);
  const lastViewContentPath = useRef<string | null>(null);
  const lastPageViewPath = useRef<string | null>(null);

  // Fire SPA PageView on Next.js client-side route transitions (initial PageView fires in inline script)
  useEffect(() => {
    if (!pixelId || isPrivateRoute || isSelfExcluded() || typeof window === 'undefined' || typeof window.fbq !== 'function') return;
    if (lastPageViewPath.current === null) {
      lastPageViewPath.current = pathname;
      return;
    }
    if (lastPageViewPath.current !== pathname) {
      lastPageViewPath.current = pathname;
      window.fbq('track', 'PageView');
    }
  }, [pathname, pixelId, pixelReady, isPrivateRoute]);

  // Fire clean high-intent BOFU ViewContent signals once per route on core commercial pages.
  useEffect(() => {
    if (!pixelId || isPrivateRoute || isSelfExcluded() || typeof window === 'undefined' || typeof window.fbq !== 'function') return;
    if (lastViewContentPath.current === pathname) return;

    const matchBofu = (): { content_name: string; content_category: string } | null => {
      if (pathname === '/audit') {
        return { content_name: 'Executive GTM Briefing', content_category: 'Advisory' };
      }
      if (pathname === '/advisory') {
        return { content_name: 'Advisory & Pricing', content_category: 'Advisory' };
      }
      if (pathname === '/talent') {
        return { content_name: 'GTM Recruiting', content_category: 'Recruiting' };
      }
      if (pathname === '/speaking') {
        return { content_name: 'Keynote Speaking & SKOs', content_category: 'Speaking' };
      }
      if (pathname === '/case-studies' || pathname.startsWith('/case-studies/')) {
        return {
          content_name:
            pathname === '/case-studies'
              ? 'Client Case Studies'
              : `Case Study: ${pathname.replace('/case-studies/', '')}`,
          content_category: 'Advisory',
        };
      }
      return null;
    };

    const bofu = matchBofu();
    if (bofu) {
      lastViewContentPath.current = pathname;
      fireBrowserMetaEvent('ViewContent', bofu);
    }
  }, [pathname, pixelId, pixelReady, isPrivateRoute]);

  if (!pixelId || isPrivateRoute) return null;

  return (
    <Script
      id="meta-pixel-init"
      strategy="afterInteractive"
      onReady={() => setPixelReady(true)}
    >
      {`
        (function() {
          try {
            if (document.cookie.indexOf('slc_internal_team=1') !== -1 || window.localStorage.getItem('slc_exclude_self') === '1') {
              return;
            }
          } catch (e) {}
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${pixelId}');
          fbq('track', 'PageView');
        })();
      `}
    </Script>
  );
}
