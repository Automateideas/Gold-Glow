"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Built-in photos that were shot in a scene. Uploaded ones are recognised when they load. */
const SCENIC =
  /\/products\/(aloe-cream-alt\d|aloe-lotion|classic-deo-talc-alt1|fruit-cream-alt\d|fruit-lotion|honey-almond-cream-alt1|honey-almond-lotion|talc-trio|talc-trio-banner|vitamin-c-facewash-banner)\.jpg$/;

/** True when the photo has a plain white backdrop (all four corners are near-white). */
function hasWhiteBackdrop(img: HTMLImageElement): boolean {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 16;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return true;
    ctx.drawImage(img, 0, 0, 16, 16);
    return [[0, 0], [15, 0], [0, 15], [15, 15]].every(([x, y]) =>
      ctx.getImageData(x, y, 1, 1).data.slice(0, 3).every((v) => v > 232)
    );
  } catch {
    return true; // image from another site: can't be inspected
  }
}

/**
 * A product photo that fills its (positioned) parent. Photos shot in a scene cover it;
 * cut-outs on white keep a margin, and their white melts into the colour behind.
 */
export function ProductPhoto({
  src,
  alt,
  sizes,
  eager = false,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  eager?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const known = src.startsWith("/products/");
  const [uploadedScenic, setUploadedScenic] = React.useState(false);
  const scenic = known ? SCENIC.test(src) : uploadedScenic;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      onLoad={known ? undefined : (e) => setUploadedScenic(!hasWhiteBackdrop(e.currentTarget))}
      className={cn(
        scenic ? "object-cover" : "object-contain p-[14%] mix-blend-multiply brightness-[1.03]",
        className
      )}
    />
  );
}
