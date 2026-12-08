'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  captureVisitorTokenFromUrl,
  sendFirstPartyPageview,
} from '@/lib/firstPartyAnalytics';
import { usePageEngagement } from '@/hooks/usePageEngagement';

export default function FirstPartyAnalytics() {
  const pathname = usePathname();
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0] || '/';

  useEffect(() => {
    captureVisitorTokenFromUrl();
    sendFirstPartyPageview(cleanPath);
  }, [cleanPath]);

  // /audit mounts usePageEngagement directly with its ad-angle variant & funnel steps
  usePageEngagement({
    path: cleanPath,
    enabled: cleanPath !== '/audit',
  });

  return null;
}
