'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { isSelfExcluded } from '@/lib/firstPartyAnalytics';

const VISITOR_ID_CACHE_KEY = 'slc_visitor_id_v1';
const RB2B_RE = /^[a-zA-Z0-9_-]{6,32}$/;
const WARMLY_RE = /^[a-zA-Z0-9_-]{6,64}$/;

interface VisitorIds {
  rb2bKey: string;
  warmlyClientId: string;
}

let sessionLookupDone = false;

export default function VisitorIdScripts() {
  const pathname = usePathname();
  const isPrivateRoute = /^\/(admin|unlock|brief)(\/|$)/i.test(pathname || '');

  const [ids, setIds] = useState<VisitorIds>({ rb2bKey: '', warmlyClientId: '' });

  useEffect(() => {
    if (isPrivateRoute || isSelfExcluded() || sessionLookupDone) return;
    if (ids.rb2bKey && ids.warmlyClientId) return;
    sessionLookupDone = true;

    let cancelled = false;
    const envRb2b = (process.env.NEXT_PUBLIC_RB2B_KEY || '').trim();
    const envWarmly = (process.env.NEXT_PUBLIC_WARMLY_CLIENT_ID || '').trim();
    if (envRb2b && envWarmly) {
      Promise.resolve({ rb2bKey: envRb2b, warmlyClientId: envWarmly }).then((next) => {
        if (!cancelled) setIds(next);
      });
      return () => {
        cancelled = true;
      };
    }
    try {
      const rawCached = sessionStorage.getItem(VISITOR_ID_CACHE_KEY);
      if (rawCached) {
        const parsed = JSON.parse(rawCached) as Partial<VisitorIds>;
        const nextRb2b = typeof parsed.rb2bKey === 'string' ? parsed.rb2bKey.trim() : '';
        const nextWarmly =
          typeof parsed.warmlyClientId === 'string' ? parsed.warmlyClientId.trim() : '';
        if (nextRb2b || nextWarmly) {
          Promise.resolve({ rb2bKey: nextRb2b, warmlyClientId: nextWarmly }).then((next) => {
            if (!cancelled) {
              setIds((prev) => ({
                rb2bKey: prev.rb2bKey || next.rb2bKey,
                warmlyClientId: prev.warmlyClientId || next.warmlyClientId,
              }));
            }
          });
        }
        return () => {
          cancelled = true;
        };
      }
    } catch {
      // Ignore storage errors
    }

    fetch('/api/funnel-settings')
      .then((res) => res.json())
      .then((data) => {
        const nextRb2b = typeof data?.rb2bKey === 'string' ? data.rb2bKey.trim() : '';
        const nextWarmly =
          typeof data?.warmlyClientId === 'string' ? data.warmlyClientId.trim() : '';
        try {
          sessionStorage.setItem(
            VISITOR_ID_CACHE_KEY,
            JSON.stringify({ rb2bKey: nextRb2b, warmlyClientId: nextWarmly })
          );
        } catch {
          // Ignore storage errors
        }
        if (!cancelled && (nextRb2b || nextWarmly)) {
          setIds((prev) => ({
            rb2bKey: prev.rb2bKey || nextRb2b,
            warmlyClientId: prev.warmlyClientId || nextWarmly,
          }));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [ids.rb2bKey, ids.warmlyClientId, isPrivateRoute]);

  if (isPrivateRoute) return null;

  const validRb2b = RB2B_RE.test(ids.rb2bKey) ? ids.rb2bKey : '';
  const validWarmly = WARMLY_RE.test(ids.warmlyClientId) ? ids.warmlyClientId : '';

  if (!validRb2b && !validWarmly) return null;

  return (
    <>
      {validRb2b && (
        <Script id="rb2b-init" strategy="afterInteractive">
          {`
            !function(){var reb2b=window.reb2b=window.reb2b||[];
            if(reb2b.invoked)return;reb2b.invoked=true;reb2b.methods=["identify","collect"];
            reb2b.factory=function(method){return function(){var args=Array.prototype.slice.call(arguments);
            args.unshift(method);reb2b.push(args);return reb2b;}};
            for(var i=0;i<reb2b.methods.length;i++){var key=reb2b.methods[i];reb2b[key]=reb2b.factory(key);}
            reb2b.load=function(key){var script=document.createElement("script");script.type="text/javascript";
            script.async=true;script.src="https://s3-us-west-2.amazonaws.com/b2bjsstore/b/"+key+"/reb2b.js.gz";
            var first=document.getElementsByTagName("script")[0];first.parentNode.insertBefore(script,first);};
            reb2b.SNIPPET_VERSION="1.0.1";reb2b.load("${validRb2b}");}();
          `}
        </Script>
      )}
      {validWarmly && (
        <Script
          id="warmly-script-loader"
          src={`https://opps-widget.getwarmly.com/warmly.js?clientId=${encodeURIComponent(validWarmly)}`}
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
