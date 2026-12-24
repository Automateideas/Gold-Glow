"use client";

import * as React from "react";
import type { Product } from "@/lib/products";
import { DripEdge } from "@/components/drip-edge";
import { HeroCaption, HeroLens } from "@/components/hero-carousel";
import { tint } from "@/lib/utils";

const SLIDE_MS = 6500;
const FIELD = 34;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The hero: the headline is split around a lens holding the product, with 3D liquid flowing
 * round it (HeroLiquid, Three.js), on a flat field of that product's colour. When the product
 * changes, its colour floods the field from the lens outwards, and the drips below follow.
 * The text and buttons (server-rendered) come in as `children`.
 */
export function HeroStage({
  products,
  titleStart,
  titleEnd,
  animated = true,
  children,
}: {
  products: Product[];
  titleStart: string;
  titleEnd: string;
  /** false = no flood, and the liquid is a still image (Admin → Settings → Homepage animations off). */
  animated?: boolean;
  children: React.ReactNode;
}) {
  const count = products.length;
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  const sectionRef = React.useRef<HTMLElement>(null);
  const baseRef = React.useRef<HTMLDivElement>(null);
  const wipeRef = React.useRef<HTMLDivElement>(null);
  const lensRef = React.useRef<HTMLDivElement>(null);
  const shownIndex = React.useRef(0);
  const wipeAnim = React.useRef<Animation | null>(null);

  /* ---- autoplay ---- */
  React.useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => clearInterval(t);
  }, [count, paused]);

  /* ---- the colour floods out of the lens when the product changes ---- */
  React.useEffect(() => {
    if (shownIndex.current === index) return;
    shownIndex.current = index;
    const section = sectionRef.current;
    const base = baseRef.current;
    const wipe = wipeRef.current;
    if (!section || !base || !wipe) return;

    const color = tint(products[index].shade, FIELD);
    section.style.setProperty("--tint", products[index].shade); // colour of the plain ring (fades via CSS)
    if (!animated || prefersReducedMotion()) {
      base.style.background = color;
      return;
    }

    // Changed again mid-flood: settle on the colour that was arriving.
    if (wipeAnim.current?.playState === "running") base.style.background = wipe.style.background;
    wipeAnim.current?.cancel();
    const s = section.getBoundingClientRect();
    const r = (lensRef.current ?? section).getBoundingClientRect();
    const x = r.left - s.left + r.width / 2;
    const y = r.top - s.top + r.height / 2;
    const maxR = Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y));

    wipe.style.background = color;
    const anim = wipe.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
      { duration: 1100, easing: "cubic-bezier(0.76, 0, 0.24, 1)" }
    );
    anim.onfinish = () => {
      base.style.background = color; // the wipe itself goes back to being clipped away
    };
    wipeAnim.current = anim;
  }, [index, products, animated]);

  React.useEffect(
    () => () => {
      wipeAnim.current?.cancel();
    },
    []
  );

  if (count === 0) return null;
  const pause = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocusCapture: () => setPaused(true),
    onBlurCapture: () => setPaused(false),
  };
  const title = "display text-[clamp(2.75rem,12.6vw,5rem)] lg:text-[clamp(4rem,7vw,6.5rem)]";

  return (
    <>
      <section
        ref={sectionRef}
        className="under-header relative overflow-hidden"
        style={{ ["--tint" as string]: products[0].shade }}
      >
        {/* The colour field. `base` is the current colour, `wipe` floods over it on a change. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div ref={baseRef} className="absolute inset-0" style={{ background: tint(products[0].shade, FIELD) }} />
          <div ref={wipeRef} className="absolute inset-0" style={{ clipPath: "circle(0px at 50% 50%)" }} />
        </div>

        <div className="container relative flex flex-col pb-10 pt-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[1fr_auto] lg:gap-x-14 lg:pb-14 lg:pt-12">
          <h1 className="contents">
            <span className={`${title} lg:self-center`}>{titleStart} </span>
            <span className={`${title} lg:col-start-3 lg:row-start-1 lg:self-center lg:text-right`}>{titleEnd}</span>
          </h1>
          <div className="mb-11 mt-12 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:my-6" {...pause}>
            <HeroLens products={products} index={index} animated={animated} lensRef={lensRef} />
          </div>
          <div
            className="lg:col-start-3 lg:row-start-2 lg:self-end"
            role="region"
            aria-label="Featured products"
            {...pause}
          >
            <HeroCaption products={products} index={index} onSelect={setIndex} />
          </div>
          <div className="mt-5 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-end">{children}</div>
        </div>
      </section>
      <div className="relative h-[max(76px,8.34vw)]">
        <DripEdge
          className="transition-colors delay-500 duration-500"
          style={{ color: tint(products[index].shade, FIELD) }}
        />
      </div>
    </>
  );
}
