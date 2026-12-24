import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllProducts } from "@/lib/catalog";
import { getPublishedReviews, getSettings } from "@/lib/site-data";
import { Button } from "@/components/ui/button";
import { CategoryShelf } from "@/components/category-shelf";
import { HeroStage } from "@/components/hero-stage";
import { IngredientWall } from "@/components/ingredient-wall";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { StarRating } from "@/components/star-rating";
import { absoluteUrl, SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [all, settings, reviews] = await Promise.all([
    getAllProducts(),
    getSettings(),
    getPublishedReviews(),
  ]);
  const bestsellers = all.filter((p) => p.bestSeller).slice(0, 4);
  // Hero carousel: products flagged "In the home page hero" in the admin (falls back to bestsellers).
  const flagged = all.filter((p) => p.hero);
  const heroProducts = (
    flagged.length ? flagged : bestsellers.length ? bestsellers : all
  ).slice(0, 6);

  // Brand + website structured data (helps Google show the brand name and logo).
  const orgLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Gold & Glow",
        url: SITE_URL,
        logo: absoluteUrl("/products/logo-wordmark.jpg"),
        email: settings.email || undefined,
        telephone: settings.phone || undefined,
        sameAs: [
          settings.instagram,
          settings.facebook,
          settings.youtube,
        ].filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Gold & Glow",
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgLd).split("<").join("\\u003c"),
        }}
      />
      <HeroStage
        products={heroProducts}
        animated={settings.homeMotion}
        titleStart={settings.heroLine1}
        titleEnd={`${settings.heroGold} ${settings.heroAccent}`}
      >
        <p className="max-w-sm text-lg leading-snug">{settings.heroDescription}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/shop">Shop all products</Link>
          </Button>
        </div>
        {settings.showRating && (
          <div className="mt-5 flex items-center gap-2 text-sm">
            <StarRating rating={5} />
            <span>
              {settings.ratingScore} {settings.ratingText}
            </span>
          </div>
        )}
      </HeroStage>

      {bestsellers.length > 0 && (
        <section className="container pb-20 pt-10 lg:pb-28" id="bestsellers">
          <SectionHeading
            title="Our bestsellers"
            description="Tap a logo to buy on Amazon, Flipkart or Meesho."
          />
          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section aria-label="Shop by ingredient">
        <div className="container pb-12">
          <SectionHeading
            title="Pick your ingredient"
            description="Each colour is one plant and the products made with it. All of them are paraben-free, cruelty-free and dermatologically tested."
          />
        </div>
        <IngredientWall products={all} id="promise" />
      </section>

      {/* Feature banner (editable in Admin → Settings) */}
      {settings.bannerEnabled && (
        <section className="container grid items-center gap-10 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
          {settings.bannerImage && (
            <div className="glass-lens relative mx-auto aspect-[1/1.35] w-full max-w-md overflow-hidden rounded-full bg-secondary">
              <Image
                src={settings.bannerImage}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 448px"
                unoptimized={/^https?:/i.test(settings.bannerImage)}
                className="object-cover"
              />
            </div>
          )}
          <div>
            <h2 className="display text-5xl sm:text-6xl lg:text-7xl">{settings.bannerTitle}</h2>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">{settings.bannerText}</p>
            {settings.bannerFeatures.length > 0 && (
              <ul className="mt-6 space-y-1 text-lg font-medium">
                {settings.bannerFeatures.slice(0, 3).map((label) => (
                  <li key={label}>{label}</li>
                ))}
              </ul>
            )}
            {settings.bannerButtonLabel && settings.bannerButtonLink && (
              <Button size="lg" className="mt-8" asChild>
                <Link href={settings.bannerButtonLink}>{settings.bannerButtonLabel}</Link>
              </Button>
            )}
          </div>
        </section>
      )}

      <section className="container pb-20 lg:pb-28">
        <SectionHeading title="What are you looking for?" />
        <div className="mt-12">
          <CategoryShelf />
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="container scroll-mt-24 pb-20 lg:pb-28" id="reviews">
          <SectionHeading title="In their words" />
          <div className="mt-12 grid gap-12 md:grid-cols-3 lg:gap-16">
            {reviews.map((r) => (
              <figure key={r.id}>
                <StarRating rating={r.rating} />
                <blockquote className="mt-4 text-xl leading-snug">{r.text}</blockquote>
                <figcaption className="mt-5">
                  <span className="font-medium">{[r.name, r.city].filter(Boolean).join(", ")}</span>
                  {r.product && <span className="block text-muted-foreground">{r.product}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
