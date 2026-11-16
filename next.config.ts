import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export. cacheComponents/partialPrefetching were removed: cacheComponents
  // enables PPR, which fails `next build` with "PPR cannot be enabled in export mode",
  // and partialPrefetching cannot be set without cacheComponents.
  output: "export",
  // Static export has no image-optimisation server, so next/image serves files as-is: no
  // resizing, no srcset, no WebP/AVIF conversion. Covers must be shipped pre-sized and
  // pre-compressed (see CLAUDE.md, "Images").
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
