"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/products";
import { HeroLiquid } from "@/components/hero-liquid";
import { ProductPhoto } from "@/components/product-photo";
import { cn } from "@/lib/utils";

/** The product photos in their tall lens, with the liquid (HeroLiquid) flowing around the edge. */
export function HeroLens({
  products,
  index,
  animated,
  lensRef,
}: {
  products: Product[];
  index: number;
  animated: boolean;
  lensRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={lensRef}
      className="relative mx-auto aspect-[1/1.35] w-[min(50vw,13rem)] sm:w-64 lg:w-[clamp(17rem,24vw,21.5rem)]"
    >
      <div className="absolute inset-0 overflow-hidden rounded-full bg-white">
        {products.map((p, i) => (
          <Link
            key={p.id}
            href={`/product/${p.slug}`}
            aria-hidden={i !== index}
            tabIndex={i === index ? 0 : -1}
            aria-label={`${p.name}, view product`}
            className={cn(
              "absolute inset-0 rounded-full transition-opacity duration-700",
              i === index ? "opacity-100" : "pointer-events-none opacity-0"
            )}
          >
            <ProductPhoto
              src={p.images[0]}
              alt={`Gold & Glow ${p.name}`}
              eager
              priority={i === 0}
              sizes="(max-width: 1024px) 60vw, 344px"
            />
          </Link>
        ))}
      </div>
      <HeroLiquid shade={products[index].shade} still={!animated} />
    </div>
  );
}

/** Name of the product in the lens, and the controls to change it. */
export function HeroCaption({
  products,
  index,
  onSelect,
}: {
  products: Product[];
  index: number;
  onSelect: (i: number) => void;
}) {
  const count = products.length;
  const current = products[index];
  const go = (to: number) => onSelect((to + count) % count);
  const arrow =
    "grid h-11 w-11 shrink-0 place-items-center glass-drop rounded-full transition-colors hover:bg-foreground hover:bg-none hover:text-background";

  return (
    <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end lg:text-right">
      <div className="min-w-0">
        <Link
          href={`/product/${current.slug}`}
          aria-live="polite"
          className="text-xl font-medium leading-tight underline-offset-4 hover:underline"
        >
          {current.name}
        </Link>
        <p className="mt-1 hidden text-base text-foreground/75 lg:block">{current.short.split(". ")[0].replace(/\.$/, "")}.</p>
      </div>
      {count > 1 && (
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous product" className={arrow}>
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next product" className={arrow}>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
