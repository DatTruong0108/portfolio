import type { MetadataRoute } from "next";
import { SITE } from "@/data/portfolio";

// Static export: the sitemap is written to out/sitemap.xml at build time.
export const dynamic = "force-static";

// Single-page site: the only indexable URL is the root. It matches the canonical in layout.tsx.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE.url }];
}
