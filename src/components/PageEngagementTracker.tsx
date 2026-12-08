'use client';

import { usePageEngagement } from '@/hooks/usePageEngagement';

export default function PageEngagementTracker({
  path,
  variant,
  enabled = true,
}: {
  path: string;
  variant?: string;
  enabled?: boolean;
}) {
  usePageEngagement({ path, variant, enabled });
  return null;
}
