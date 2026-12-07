import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Executive GTM & RevOps Briefing',
  description:
    'Scaling B2B startups from $1M to $25M ARR with hands-on sales playbooks, CRM & RevOps execution, and executive hiring.',
  openGraph: {
    title: '20-Min GTM & RevOps Diagnosis — Scott Leese Consulting',
    description:
      '6x VP of Sales • 200+ founders advised • 12 unicorns • 15 exits • 100% inbound for 6+ years. Built for Seed–Series B teams past $500K ARR.',
    url: 'https://www.scottleese.com/audit',
    siteName: 'Scott Leese Consulting',
    images: [{ url: 'https://www.scottleese.com/images/og-preview.png', width: 1200, height: 630 }],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuditLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
