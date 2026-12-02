import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Podcasts — What's Your Story? & 100+ Guest Appearances",
  description:
    "Listen to Scott Leese on What's Your Story? and 100+ top B2B SaaS, startup sales, leadership, and founder podcasts.",
  alternates: {
    canonical: '/podcast',
  },
};

export default function PodcastLayout({ children }: { children: React.ReactNode }) {
  const podcastJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'PodcastSeries',
        name: "What's Your Story? with Scott Leese",
        url: 'https://www.scottleese.com/podcast',
        author: {
          '@type': 'Person',
          name: 'Scott Leese',
          url: 'https://www.scottleese.com/about',
        },
        description:
          'Long-form interviews exploring the origin stories, resilience, and lessons behind top B2B founders, sales leaders, and operators.',
      },
      {
        '@type': 'PodcastSeries',
        name: 'The Surf & Sales Podcast',
        url: 'https://www.scottleese.com/podcast',
        author: {
          '@type': 'Person',
          name: 'Scott Leese',
        },
        description:
          'Unfiltered conversations on B2B sales leadership, scaling startups from $0 to $25M, and modern go-to-market execution.',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(podcastJsonLd) }}
      />
      {children}
    </>
  );
}
