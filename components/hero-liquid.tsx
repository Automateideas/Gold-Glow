"use client";

import * as React from "react";
import { preload } from "react-dom";
import type { LiquidScene } from "@/lib/liquid-scene";
import { cn } from "@/lib/utils";

const SHINE = "/hero/liquid-first-frame.webp";
const BOX = "absolute -left-[40%] -top-[24.07%] h-[148.15%] w-[180%]";

/**
 * The liquid's outline in its first frame (map() in lib/liquid-scene.ts at uTime = 4, without beads),
 * so the drawn ring turns into the moving one without a jump. Units are the scene's, y down.
 */
const FIRST_FRAME =
  "M-1.22 -0.26Q-1.22 -0.35 -1.22 -0.46Q-1.21 -0.56 -1.18 -0.67Q-1.16 -0.77 -1.12 -0.87Q-1.08 -0.97 -1.02 -1.07Q-0.96 -1.16 -0.89 -1.24Q-0.82 -1.33 -0.73 -1.39Q-0.64 -1.46 -0.54 -1.51Q-0.44 -1.55 -0.33 -1.57Q-0.22 -1.58 -0.11 -1.58Q0 -1.57 0.1 -1.55Q0.21 -1.53 0.31 -1.5Q0.41 -1.48 0.51 -1.44Q0.61 -1.4 0.7 -1.35Q0.8 -1.3 0.88 -1.23Q0.96 -1.15 1.02 -1.06Q1.08 -0.97 1.12 -0.87Q1.16 -0.77 1.17 -0.67Q1.19 -0.56 1.19 -0.46Q1.19 -0.35 1.18 -0.26Q1.17 -0.18 1.16 -0.09Q1.16 0 1.16 0.09Q1.16 0.17 1.16 0.26Q1.17 0.35 1.17 0.45Q1.17 0.56 1.15 0.66Q1.14 0.76 1.1 0.86Q1.06 0.96 1.01 1.06Q0.95 1.15 0.88 1.23Q0.81 1.31 0.72 1.38Q0.63 1.45 0.54 1.5Q0.44 1.56 0.33 1.6Q0.23 1.65 0.11 1.67Q0 1.69 -0.12 1.68Q-0.23 1.67 -0.34 1.63Q-0.45 1.58 -0.54 1.51Q-0.63 1.44 -0.7 1.35Q-0.77 1.27 -0.83 1.18Q-0.89 1.09 -0.94 1.01Q-0.98 0.92 -1.02 0.83Q-1.07 0.74 -1.1 0.64Q-1.13 0.55 -1.15 0.45Q-1.16 0.35 -1.17 0.26Q-1.19 0.17 -1.19 0.09Q-1.2 0 -1.21 -0.09Q-1.22 -0.18 -1.22 -0.26ZM-0.88 -0.26Q-0.88 -0.35 -0.87 -0.43Q-0.86 -0.5 -0.84 -0.57Q-0.81 -0.65 -0.78 -0.71Q-0.74 -0.78 -0.69 -0.83Q-0.64 -0.89 -0.59 -0.94Q-0.53 -0.98 -0.47 -1.02Q-0.41 -1.06 -0.34 -1.09Q-0.28 -1.12 -0.21 -1.15Q-0.15 -1.18 -0.07 -1.21Q0 -1.23 0.08 -1.23Q0.16 -1.24 0.23 -1.22Q0.31 -1.2 0.38 -1.16Q0.44 -1.12 0.5 -1.06Q0.55 -1.01 0.6 -0.95Q0.65 -0.9 0.69 -0.84Q0.74 -0.78 0.78 -0.71Q0.81 -0.65 0.85 -0.58Q0.88 -0.5 0.9 -0.43Q0.91 -0.35 0.92 -0.26Q0.93 -0.18 0.94 -0.09Q0.94 0 0.94 0.09Q0.94 0.17 0.94 0.26Q0.93 0.35 0.91 0.43Q0.9 0.51 0.87 0.58Q0.84 0.65 0.8 0.72Q0.76 0.79 0.71 0.84Q0.66 0.9 0.6 0.95Q0.54 1 0.48 1.03Q0.42 1.07 0.35 1.09Q0.28 1.11 0.21 1.12Q0.14 1.12 0.07 1.11Q0 1.11 -0.07 1.1Q-0.13 1.1 -0.2 1.1Q-0.27 1.09 -0.35 1.09Q-0.42 1.08 -0.5 1.06Q-0.58 1.04 -0.65 1Q-0.72 0.96 -0.78 0.89Q-0.83 0.83 -0.87 0.76Q-0.91 0.68 -0.92 0.6Q-0.94 0.52 -0.94 0.43Q-0.94 0.35 -0.93 0.26Q-0.91 0.17 -0.91 0.09Q-0.9 0 -0.89 -0.09Q-0.88 -0.17 -0.88 -0.26Z";

/** Resolves once the browser has really put the page on screen. */
function firstPaint() {
  return new Promise<void>((r) => {
    const painted = () => performance.getEntriesByName("first-contentful-paint").length > 0;
    if (painted()) return r();
    const started = performance.now();
    const timer = setInterval(() => {
      // Browsers that don't report it, and tabs opened in the background, go on after 3 s.
      if (!painted() && performance.now() - started < 3000) return;
      clearInterval(timer);
      r();
    }, 50);
  });
}

/**
 * Resolves when the drawn ring has finished pouring. Opening WebGL
 * blocks the page until the graphics card has drawn what it already has queued, so doing it
 * any earlier held the first paint up for seconds and froze the pour halfway.
 */
async function readyFor3D(ring: SVGSVGElement | null) {
  // Two frames: React has put the class on, and the browser has started the animation.
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const pour = ring?.getAnimations?.().find((a) => (a as CSSAnimation).animationName === "gel-pour");
  await pour?.finished.catch(() => {});
  await new Promise<void>((r) => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => r(), { timeout: 600 });
    else setTimeout(r, 200); // Safari
  });
}

/**
 * Three.js liquid drawn over the product lens (see lib/liquid-scene.ts). Purely decorative:
 * Three.js is only downloaded once the page is interactive, and until it runs, or if WebGL is
 * missing, visitors see the same ring as a drawing that pours round the lens and then sways (CSS, so it moves from the first paint).
 */
export function HeroLiquid({ shade, still }: { shade: string; still: boolean }) {
  preload(SHINE, { as: "image" }); // it must be there when the page first shows
  const hostRef = React.useRef<HTMLDivElement>(null);
  const ringRef = React.useRef<SVGSVGElement>(null);
  const sceneRef = React.useRef<LiquidScene | null>(null);
  const shadeRef = React.useRef(shade);
  // The pour waits for this, or on a slow device it would be over before anyone could see it.
  const [painted, setPainted] = React.useState(false);
  const [live, setLive] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    const stop = () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // Download straight away (it doesn't hold the page up), start later.
    Promise.all([import("@/lib/liquid-scene"), firstPaint().then(() => {
      if (cancelled) return;
      setPainted(true);
      return readyFor3D(ringRef.current);
    })])
      .then(([{ createLiquidScene }]) => {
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
      {/* Both cover VIEW_HALF (1.8 x 2.0) around a lens of 1 x 1.35 half-units. */}
      <svg
        ref={ringRef}
        viewBox="-1.8 -2 3.6 4"
        className={cn(BOX, "transition-opacity delay-150 duration-300", !still && (painted ? "gel-sway" : "invisible"), live && "opacity-0")}
      >
        <path d={FIRST_FRAME} fillRule="evenodd" className="transition-[fill] duration-1000" style={{ fill: "color-mix(in oklab, hsl(var(--tint)) 64%, hsl(46 78% 74%))" }} />
        {/* Light, shade and shadow of the scene's real first frame, with the colour taken out so it suits any product. */}
        <image href={SHINE} x="-1.8" y="-2" width="3.6" height="4" />
      </svg>
      <div ref={hostRef} className={cn(BOX, "transition-opacity duration-300", !live && "opacity-0")} />
    </div>
  );
}
