import type { MetadataRoute } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://pulsie.vinodjangid.site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/privacy", "/safety"],
      disallow: ["/dashboard", "/profile", "/login", "/api", "/t/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
