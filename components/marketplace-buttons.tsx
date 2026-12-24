"use client";

import { MARKETPLACES, buyUrl, type Product } from "@/lib/products";
import { cn } from "@/lib/utils";
import type { Marketplace } from "@/lib/products";

/** Counts the click for Admin → Analytics. Never blocks or delays the link. */
function track(product: Product, marketplace: Marketplace) {
  try {
    const body = JSON.stringify({ productId: product.id, name: product.name, marketplace });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/track", { method: "POST", body, keepalive: true });
    }
  } catch {
    /* ignore */
  }
}

/** "Buy on <marketplace>" buttons — used on the product page. */
export function MarketplaceButtons({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {MARKETPLACES.map((m) => (
        <a
          key={m.id}
          href={buyUrl(product, m.id)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(product, m.id)}
          className="flex h-14 items-center gap-3 rounded-full border border-foreground bg-white pl-4 pr-6 text-lg font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={m.logo}
            alt=""
            width={28}
            height={28}
            loading="lazy"
            decoding="async"
            className="h-9 w-9 rounded-full bg-white object-contain p-1"
          />
          Buy on {m.name}
        </a>
      ))}
    </div>
  );
}

/** The three shops side by side, each in its own equal-width button. Used on product cards. */
export function MarketplaceChips({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-3 gap-1.5 sm:gap-2", className)}>
      {MARKETPLACES.map((m) => (
        <a
          key={m.id}
          href={buyUrl(product, m.id)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(product, m.id)}
          title={`Buy on ${m.name}`}
          aria-label={`Buy ${product.name} on ${m.name}`}
          className="grid h-11 place-items-center rounded-full border border-transparent bg-white transition-colors hover:border-foreground"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={m.logo}
            alt={m.name}
            width={24}
            height={24}
            loading="lazy"
            decoding="async"
            className="h-6 w-6 object-contain"
          />
        </a>
      ))}
    </div>
  );
}
