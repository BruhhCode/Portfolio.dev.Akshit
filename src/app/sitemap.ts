import type { MetadataRoute } from "next";
import { getCaseStudies } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/about", "/lab", "/contact", "/how-this-site-is-built"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "monthly" as const, priority: p ? 0.7 : 1 })),
    ...getCaseStudies().map((p) => ({ url: `${siteUrl}/work/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
