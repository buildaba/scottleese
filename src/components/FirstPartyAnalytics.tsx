'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  captureVisitorTokenFromUrl,
  sendFirstPartyPageview,
} from '@/lib/firstPartyAnalytics';

export default function FirstPartyAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    captureVisitorTokenFromUrl();
    sendFirstPartyPageview(pathname);
  }, [pathname]);

  return null;
}
