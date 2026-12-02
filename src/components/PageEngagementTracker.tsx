'use client';

import { usePageEngagement } from '@/hooks/usePageEngagement';

export default function PageEngagementTracker({
  path,
  variant,
}: {
  path: string;
  variant?: string;
}) {
  usePageEngagement({ path, variant });
  return null;
}
