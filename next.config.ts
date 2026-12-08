import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["node:sqlite"],
  async redirects() {
    return [
      // Eliminate browser /favicon.ico 404s by redirecting to App Router icon.png
      {
        source: "/favicon.ico",
        destination: "/icon.png",
        permanent: true,
      },
      // Old Linktree users hitting the lander redirect
      {
        source: "/lander",
        destination: "/links",
        permanent: true,
      },
      // Anyone hitting the old consulting-style paths
      {
        source: "/consulting",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/services",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/advisory#contact",
        permanent: true,
      },
      {
        source: "/reserve",
        destination: "/events",
        permanent: true,
      },
      {
        source: "/talk-track",
        destination: "/events",
        permanent: true,
      },
      {
        source: "/podcasts",
        destination: "/podcast",
        permanent: true,
      },
      // Retired tools, calculators, checklists, scorecard & synthetic SEO pages -> core Scott pages
      {
        source: "/audit/checklist",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/diagnostic",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/revops",
        destination: "/advisory#pricing",
        permanent: true,
      },
      {
        source: "/tools/:path*",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/compare/:path*",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/resources/:path*",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/playbooks/:path*",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/guides/:path*",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/kabonk",
        destination: "/",
        permanent: true,
      },
      {
        source: "/checklists/:path*",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/scorecard/:path*",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/calculators/:path*",
        destination: "/advisory",
        permanent: true,
      },
      // Prepared legacy scottleeseconsulting.com & common B2B path redirects
      {
        source: "/what-we-do",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/working-with-us",
        destination: "/advisory#pricing",
        permanent: true,
      },
      {
        source: "/pricing",
        destination: "/advisory#pricing",
        permanent: true,
      },
      {
        source: "/get-started",
        destination: "/advisory#contact",
        permanent: true,
      },
      {
        source: "/who-we-are",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/team",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/clients",
        destination: "/case-studies",
        permanent: true,
      },
      {
        source: "/clients/:path*",
        destination: "/case-studies",
        permanent: true,
      },
      {
        source: "/coaching",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/downloads/:path*",
        destination: "/books",
        permanent: true,
      },
      {
        source: "/newsletter/:slug",
        destination: "/blog/:slug",
        permanent: true,
      },
      {
        source: "/checkout",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/paypal-checkout",
        destination: "/advisory",
        permanent: true,
      },
      {
        source: "/order-confirmation",
        destination: "/advisory",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/images/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/brief/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0",
          },
        ],
      },
      {
        source: "/brief",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
