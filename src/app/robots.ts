import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/unlock", "/brief", "/api/"],
    },
    sitemap: "https://www.scottleese.com/sitemap.xml",
  };
}
