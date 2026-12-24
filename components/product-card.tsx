import Link from "next/link";
import { type Product } from "@/lib/products";
import { cn, formatINR } from "@/lib/utils";
import { CardPhotos } from "@/components/card-photos";
import { KeepHyphens } from "@/components/keep-hyphens";
import { MarketplaceChips } from "@/components/marketplace-buttons";

/**
 * A product on a block of glass in its own colour, with its photos in the capsule and the three shops
 * along the bottom.
 * `eager`: for products visible without scrolling (the first row of a grid). Their image
 * can be the page's Largest Contentful Paint, so it must not be lazy-loaded.
 * `wide`: on large screens, photo on the left and details on the right (for two cards a row).
 */
export function ProductCard({
  product,
  eager = false,
  wide = false,
}: {
  product: Product;
  eager?: boolean;
  wide?: boolean;
}) {
  const discounted = !!product.compareAt && product.compareAt > product.price;
  const href = `/product/${product.slug}`;

  return (
    <div
      className={cn(
        "glass-card relative flex h-full min-w-0 flex-col rounded-[1.75rem] p-3 pt-5 text-center sm:rounded-[2.25rem] sm:p-5 sm:pt-7",
        wide && "lg:flex-row lg:gap-8 lg:p-7 lg:text-left"
      )}
      style={{ ["--tint" as string]: product.shade }}
    >
      {/* The name below is the link for keyboards and screen readers */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className={cn("mx-auto block w-[88%]", wide && "lg:mx-0 lg:w-[42%] lg:shrink-0")}
      >
        <CardPhotos images={product.images} eager={eager} offset={product.slug.length} />
      </Link>
      <div className={cn("mt-3 flex min-w-0 flex-1 flex-col", wide && "lg:mt-0 lg:pt-4")}>
        <h3 className={cn("text-balance text-lg font-medium leading-tight", wide && "lg:text-3xl lg:tracking-tight")}>
          <Link href={href} className="underline-offset-4 hover:underline">
            <KeepHyphens text={product.name} />
          </Link>
        </h3>
        {wide && <p className="mt-3 hidden leading-snug lg:line-clamp-3">{product.short}</p>}
        <p className={cn("mb-4 mt-1.5", wide && "lg:mt-4 lg:text-lg")}>
          <span className="font-semibold">{formatINR(product.price)}</span>
          {discounted && (
            <s className="ml-2 text-foreground/75">
              <span className="sr-only">was </span>
              {formatINR(product.compareAt!)}
            </s>
          )}{" "}
          <span className="ml-1 inline-block text-foreground/75">{product.size}</span>
        </p>
        <MarketplaceChips product={product} className="mt-auto" />
      </div>
    </div>
  );
}
