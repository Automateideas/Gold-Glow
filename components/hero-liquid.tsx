"use client";

import * as React from "react";
import type { LiquidScene } from "@/lib/liquid-scene";
import { cn } from "@/lib/utils";

/** Resolves once the page has loaded and the browser has nothing more urgent to do. */
async function whenIdle() {
  if (document.readyState !== "complete") {
    await new Promise((r) => window.addEventListener("load", r, { once: true }));
  }
  await new Promise<void>((r) => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => r(), { timeout: 2000 });
    else setTimeout(r, 200); // Safari
  });
}

/**
 * Three.js liquid drawn over the product lens (see lib/liquid-scene.ts). Purely decorative:
 * Three.js is only downloaded after the page is up, and until it runs, or if WebGL is
 * missing, visitors see the plain tinted ring below.
 */
export function HeroLiquid({ shade, still }: { shade: string; still: boolean }) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const sceneRef = React.useRef<LiquidScene | null>(null);
  const shadeRef = React.useRef(shade);
  const [live, setLive] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    const stop = () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    whenIdle()
      .then(() => import("@/lib/liquid-scene"))
      .then(({ createLiquidScene }) => {
        if (cancelled || !hostRef.current) return;
        sceneRef.current = createLiquidScene(hostRef.current, {
          shade: shadeRef.current,
          still: still || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => setLive(true),
          onLost: () => {
            stop();
            setLive(false);
          },
        });
      })
      .catch(() => {
        // No WebGL (or the chunk didn't load): the plain ring stays.
      });
    return () => {
      cancelled = true;
      stop();
    };
  }, [still]);

  React.useEffect(() => {
    if (shadeRef.current === shade) return;
    shadeRef.current = shade;
    sceneRef.current?.setShade(shade);
  }, [shade]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className={cn(
          "absolute -inset-[4%] rounded-full border-[14px] transition-[opacity,border-color] duration-1000",
          live && "opacity-0"
        )}
        style={{ borderColor: "hsl(var(--tint))" }}
      />
      {/* Covers VIEW_HALF (1.8 x 2.0) around a lens of 1 x 1.35 half-units. */}
      <div ref={hostRef} className="absolute -left-[40%] -top-[24.07%] h-[148.15%] w-[180%]" />
    </div>
  );
}
