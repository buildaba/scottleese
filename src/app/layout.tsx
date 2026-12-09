import type { Metadata } from 'next';
import { Inter, Newsreader } from 'next/font/google';
import './globals.css';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import MetaPixel from '@/components/MetaPixel';
import MicrosoftClarity from '@/components/MicrosoftClarity';
import VisitorIdScripts from '@/components/VisitorIdScripts';
import FirstPartyAnalytics from '@/components/FirstPartyAnalytics';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
});

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: {
    default: "Scott Leese — I take startups from zero to $25M.",
    template: "%s | Scott Leese",
  },
  description:
    "Strategic GTM + RevOps Advisor to 200+ companies, including 12 unicorns and 15 exits. 417K+ followers. 3x bestselling author.",
  metadataBase: new URL("https://www.scottleese.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.scottleese.com",
    siteName: "Scott Leese",
    title: "Scott Leese — I take startups from zero to $25M.",
    description:
      "Strategic GTM + RevOps Advisor to 200+ companies, including 12 unicorns and 15 exits. 417K+ followers. 3x bestselling author.",
    images: [
      {
        url: "/images/og-preview.png",
        width: 1200,
        height: 630,
        alt: "Scott Leese — I take startups from zero to $25M.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@thescottleese",
    creator: "@thescottleese",
    title: "Scott Leese — I take startups from zero to $25M.",
    description:
      "Strategic GTM + RevOps Advisor to 200+ companies, including 12 unicorns and 15 exits.",
    images: ["/images/og-preview.png"],
  },
  keywords: [
    "Scott Leese",
    "GTM advisor",
    "fractional CRO",
    "sales consulting",
    "startup sales",
    "B2B sales",
    "sales leadership",
    "RevOps",
    "go-to-market strategy",
    "Surf and Sales",
    "Milos Ventures",
  ],
  authors: [{ name: "Scott Leese", url: "https://www.scottleese.com" }],
  creator: "Scott Leese",
  publisher: "Scott Leese Consulting",
  alternates: {
    types: {
      "application/rss+xml": [
        {
          url: "https://www.scottleese.com/rss.xml",
          title: "Scott Leese — The Leese Effect & Field Notes",
        },
      ],
    },
  },
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? {
          other: {
            "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION,
          },
        }
      : {}),
  },
  other: {
    "facebook-domain-verification": "wa83pvixptlwg1yz0ho78pkbdos4f9",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${newsreader.variable} font-sans bg-[#faf9f5] text-[#141413] antialiased min-h-screen flex flex-col tracking-tight selection:bg-[#e0dcd0] selection:text-[#141413]`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Person",
                  "@id": "https://www.scottleese.com/#scott-leese",
                  name: "Scott Leese",
                  url: "https://www.scottleese.com",
                  image: "https://www.scottleese.com/images/site/scottleese-e7dee9.jpg",
                  jobTitle: "Founder & CEO, Strategic GTM & Sales Advisor",
                  description:
                    "6x VP of Sales ($0 to $25M ARR) and Strategic GTM + RevOps Advisor to 200+ startups, including 12 unicorns and 15 exits. 3x bestselling author.",
                  email: "scott@scottleeseconsulting.com",
                  worksFor: { "@id": "https://www.scottleese.com/#organization" },
                  sameAs: [
                    "https://www.linkedin.com/in/scottleese/",
                    "https://www.instagram.com/thescottleese",
                    "https://www.tiktok.com/@therealscottleese",
                    "https://www.youtube.com/@thescottleese",
                    "https://x.com/thescottleese",
                    "https://www.salesforce.com/blog/author/scott-leese/",
                    "https://www.gong.io/author/scott-leese",
                  ],
                  knowsAbout: [
                    "Sales Leadership",
                    "Go-To-Market Strategy",
                    "Fractional CRO",
                    "Revenue Operations",
                    "Founder-Led Sales",
                    "B2B SaaS Sales Playbooks",
                  ],
                },
                {
                  "@type": "Organization",
                  "@id": "https://www.scottleese.com/#organization",
                  name: "Scott Leese Consulting",
                  url: "https://www.scottleese.com",
                  founder: { "@id": "https://www.scottleese.com/#scott-leese" },
                  email: "scott@scottleeseconsulting.com",
                  sameAs: [
                    "https://www.g2.com/products/scott-leese-consulting/reviews",
                    "https://www.linkedin.com/in/scottleese/",
                    "https://www.youtube.com/@thescottleese",
                  ],
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.scottleese.com/#website",
                  name: "Scott Leese",
                  url: "https://www.scottleese.com",
                  publisher: { "@id": "https://www.scottleese.com/#organization" },
                },
              ],
            }),
          }}
        />
        <MetaPixel />
        <MicrosoftClarity />
        <VisitorIdScripts />
        <FirstPartyAnalytics />
        <Navigation />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
