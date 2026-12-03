import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Partner Brief — Scott Leese Consulting',
  description: 'Private platform, funnel, paid acquisition, and partnership brief.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function BriefLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
