'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_SOCIAL_SUMMARY, type SocialReachSummary } from '@/lib/socialFormat';

let cachedSummary: SocialReachSummary | null = null;
let inflightPromise: Promise<SocialReachSummary> | null = null;

async function fetchSocialSummary(): Promise<SocialReachSummary> {
  if (cachedSummary) return cachedSummary;
  if (!inflightPromise) {
    inflightPromise = fetch('/api/social')
      .then((res) => (res.ok ? res.json() : DEFAULT_SOCIAL_SUMMARY))
      .then((data: SocialReachSummary) => {
        if (data && typeof data.totalReach === 'number' && data.totalReach > 0) {
          cachedSummary = data;
          return data;
        }
        return DEFAULT_SOCIAL_SUMMARY;
      })
      .catch(() => DEFAULT_SOCIAL_SUMMARY)
      .finally(() => {
        inflightPromise = null;
      });
  }
  return inflightPromise;
}

export function useLiveSocialReach(initial?: SocialReachSummary): SocialReachSummary {
  const [summary, setSummary] = useState<SocialReachSummary>(
    initial || cachedSummary || DEFAULT_SOCIAL_SUMMARY
  );

  useEffect(() => {
    if (initial) {
      cachedSummary = initial;
      return;
    }
    let mounted = true;
    fetchSocialSummary().then((next) => {
      if (mounted) setSummary(next);
    });
    return () => {
      mounted = false;
    };
  }, [initial]);

  return summary;
}
