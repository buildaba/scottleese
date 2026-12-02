import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Speaking, Keynotes & Sales Kickoffs',
  description:
    'Book Scott Leese for Sales Kickoffs (SKOs), SaaS conferences, and executive workshops. 6x VP of Sales, 200+ startups advised, 12 unicorns, 15 exits.',
  alternates: {
    canonical: '/speaking',
  },
};

export default function SpeakingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
