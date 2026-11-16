"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

// A project cover that removes itself if the file is missing or fails, revealing the glyph
// fallback underneath (CSS alone can hide alt text but not the browser's broken-image icon).
// The ref check catches images that failed before hydration, when onError never fires.
export function CoverImage(props: Omit<ImageProps, "onError" | "ref">) {
  const [hasFailed, setHasFailed] = useState(false);
  if (hasFailed) return null;

  return (
    <Image
      {...props}
      alt={props.alt}
      onError={() => setHasFailed(true)}
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) setHasFailed(true);
      }}
    />
  );
}
