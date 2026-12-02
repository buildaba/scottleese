import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Media Kit & B2B Creator Sponsorships',
  description:
    'Partner with Scott Leese across 406.5K+ B2B sales leaders, founders, and RevOps operators—LinkedIn, The Leese Effect newsletter, podcasts, and Surf & Sales.',
  alternates: {
    canonical: '/media',
  },
};

export default function MediaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
