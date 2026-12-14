import type { MetadataRoute } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://pulsie.vinodjangid.site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/privacy", "/safety"].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  }));
}
