"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Width in px of the curved rim that bends what is behind it. */
const RIM = 26;
/** How far, in px, the rim can pull the background. */
const BEND = 64;

/**
 * A displacement map for a pill of w x h: red moves pixels sideways, green up and down.
 * Flat (no movement) in the middle, bending harder towards the rim, like the edge of a lens.
 */
function rimMap(w: number, h: number): string | null {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  const r = Math.min(w, h) / 2;
  const rim = Math.min(RIM, r);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Vector from the pill's spine to this pixel, and its distance to the edge.
      const dx = x + 0.5 - Math.min(Math.max(x + 0.5, r), w - r);
      const dy = y + 0.5 - Math.min(Math.max(y + 0.5, r), h - r);
      const len = Math.hypot(dx, dy) || 1;
      const t = Math.min(1, Math.max(0, 1 - (r - len) / rim));
      const pull = t * t;
      const i = (y * w + x) * 4;
      img.data[i] = 128 - (dx / len) * pull * 127;
      img.data[i + 1] = 128 - (dy / len) * pull * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

/** Only Chromium can bend a backdrop with an SVG filter; phones skip it to keep scrolling smooth. */
function canRefract() {
  return (
    "userAgentData" in navigator &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-transparency: reduce)").matches
  );
}

/**
 * Liquid glass, for things that float above the page (header, tab bar, install popup).
 * Everywhere: frosted, with light caught on the rim (`.glass` in globals.css). In desktop Chrome
 * and Edge with `refract`, the rim also bends what is behind it. For pill shapes only.
 */
export function Glass({
  refract = false,
  className,
  children,
  ...props
}: { refract?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = React.useRef<HTMLDivElement>(null);
  const id = "glass" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [map, setMap] = React.useState<{ w: number; h: number; url: string } | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!refract || !el || !canRefract()) return;
    let timer: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const [w, h] = [el.offsetWidth, el.offsetHeight];
        const url = w && h ? rimMap(w, h) : null;
        if (url) setMap({ w, h, url });
      }, 120);
    });
    ro.observe(el);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
    };
  }, [refract]);

  // The light on the glass follows the mouse.
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--light-x", `${Math.round(e.clientX - r.left)}px`);
        // Far below the glass, the light stays just under its edge instead of leaving it.
        el.style.setProperty("--light-y", `${Math.round(Math.min(r.height + 24, Math.max(-24, e.clientY - r.top)))}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn("glass", className)}
      style={map ? { backdropFilter: `url(#${id}) blur(7px) saturate(1.7)` } : undefined}
      {...props}
    >
      {map && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter
            id={id}
            x="0"
            y="0"
            width={map.w}
            height={map.h}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} result="rim" preserveAspectRatio="none" />
            <feDisplacementMap in="SourceGraphic" in2="rim" scale={BEND} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}
