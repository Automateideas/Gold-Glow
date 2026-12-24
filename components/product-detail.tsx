import * as React from "react";
import { type Product } from "@/lib/products";
import { categoryHref } from "@/lib/categories";
import { formatINR, tint } from "@/lib/utils";
import { Breadcrumb } from "@/components/breadcrumb";
import { KeepHyphens } from "@/components/keep-hyphens";
import { ProductGallery } from "@/components/product-gallery";
import { StarRating } from "@/components/star-rating";
import { MarketplaceButtons } from "@/components/marketplace-buttons";

export function ProductDetail({ product }: { product: Product }) {
  const off =
    product.compareAt && product.compareAt > product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : 0;

  return (
    <>
      {/* The product on a field of its own colour */}
      <section className="under-header" style={{ background: tint(product.shade, 34) }}>
        <div className="container pb-14 pt-4 lg:pb-20">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: product.category, href: categoryHref(product.category) },
            ]}
            current={product.name}
          />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <ProductGallery images={product.images} name={product.name} />

            <div>
              <h1 className="display text-5xl lg:text-6xl xl:text-7xl"><KeepHyphens text={product.name} /></h1>
              <p className="mt-5 max-w-lg text-lg leading-snug">{product.short}</p>

              <p className="mt-6 flex flex-wrap items-baseline gap-x-3 text-lg">
                <span className="text-3xl font-semibold">{formatINR(product.price)}</span>
                {off > 0 && (
                  <>
                    <s>
                      <span className="sr-only">was </span>
                      {formatINR(product.compareAt!)}
                    </s>
                    <span className="font-medium">{off}% off</span>
                  </>
                )}
                <span>for {product.size}</span>
              </p>
              <div className="mt-2 flex items-center gap-2">
                <StarRating rating={product.rating} size={16} />
                <span>
                  {product.rating} from {product.reviews} reviews
                </span>
              </div>

              <MarketplaceButtons product={product} className="mt-8" />
              <p className="mt-4 max-w-md text-sm">
                The price here is a guide. Amazon, Flipkart or Meesho shows the final price and handles delivery and
                returns.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Everything about it, open on the page */}
      <section className="container grid gap-12 py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-24">
        <p className="max-w-2xl text-2xl leading-snug sm:text-3xl"><KeepHyphens text={product.description} /></p>
        <dl className="space-y-8 text-lg">
          <Detail title="What it does">
            <ul className="space-y-1">
              {product.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </Detail>
          <Detail title="How to use it">{product.howToUse}</Detail>
          <Detail title="Key ingredients">{product.keyIngredients.join(", ")}</Detail>
          <Detail title="Who it suits">{product.skinType}</Detail>
        </dl>
      </section>
    </>
  );
}

function Detail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{title}</dt>
      <dd className="mt-1.5 text-muted-foreground">{children}</dd>
    </div>
  );
}
