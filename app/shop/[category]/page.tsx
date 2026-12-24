import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProducts } from "@/lib/catalog";
import { categoryMeta } from "@/lib/categories";
import { getCategoryPage } from "@/lib/site-data";
import { absoluteUrl } from "@/lib/site-url";
import { tint } from "@/lib/utils";
import { Breadcrumb } from "@/components/breadcrumb";
import { CategoryShelf } from "@/components/category-shelf";
import { Button } from "@/components/ui/button";
import { KeepHyphens } from "@/components/keep-hyphens";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const page = await getCategoryPage(category);
  if (!page) return { title: "Category not found", robots: { index: false, follow: false } };
  const image = categoryMeta(page.name)?.image;
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: { canonical: `/shop/${page.slug}` },
    openGraph: {
      title: `${page.metaTitle} · Gold & Glow`,
      description: page.metaDescription,
      type: "website",
      images: image ? [{ url: image, alt: page.h1 }] : undefined,
    },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const page = await getCategoryPage(category);
  if (!page) notFound();

  const all = await getAllProducts();
  const items = all.filter((p) => p.category === page.name);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: page.h1,
        description: page.metaDescription,
        url: absoluteUrl(`/shop/${page.slug}`),
        mainEntity: {
          "@type": "ItemList",
          itemListElement: items.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/product/${p.slug}`),
            name: p.name,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Shop", item: absoluteUrl("/shop") },
          { "@type": "ListItem", position: 3, name: page.name },
        ],
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).split("<").join("\\u003c") }}
      />

      <header className="under-header" style={{ background: tint(items[0]?.shade ?? "336 100% 45%", 34) }}>
        <div className="container pb-12 pt-4 lg:pb-16">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
            ]}
            current={page.name}
          />
          <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-end lg:gap-16">
            <h1 className="display text-5xl sm:text-7xl"><KeepHyphens text={page.h1} /></h1>
            <div className="max-w-xl space-y-3 text-lg leading-snug">
              {page.intro.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      </header>

      <section className="container py-14 lg:py-20" aria-label={`${page.name} products`}>
        {items.length === 0 ? (
          <div>
            <p className="text-2xl font-medium">Nothing in this category yet</p>
            <p className="mt-2 text-lg text-muted-foreground">We are adding products here. The full range is in the shop.</p>
            <Button size="lg" className="mt-6" asChild>
              <Link href="/shop">Shop all products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {items.map((p, i) => (
              <ProductCard key={p.id} product={p} eager={i < 4} />
            ))}
          </div>
        )}
      </section>

      {/* Choosing between them: built from the live product data */}
      {items.length > 0 && (
        <section className="container grid gap-12 pb-20 lg:grid-cols-2 lg:gap-20 lg:pb-28">
          <div>
            <SectionHeading title={`Which ${page.name.toLowerCase()} is right for you?`} />
            <ul className="mt-7 max-w-xl list-disc space-y-3 pl-5 text-lg text-muted-foreground marker:text-primary">
              {page.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="text-lg">
            <ul className="space-y-5">
              {items.map((p) => (
                <li key={p.id}>
                  <Link href={`/product/${p.slug}`} className="font-medium underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                  <span className="block text-muted-foreground">{[p.skinType, p.size].filter(Boolean).join(", ")}</span>
                </li>
              ))}
            </ul>
            <h2 className="mt-10 font-medium">Where to buy {page.name.toLowerCase()}</h2>
            <p className="mt-1 max-w-xl text-muted-foreground">
              Open a product and tap Buy on Amazon, Flipkart or Meesho. The marketplace you choose handles the order,
              delivery and returns.
            </p>
          </div>
        </section>
      )}

      <section className="container pb-20 lg:pb-28">
        <SectionHeading title="Other categories" />
        <div className="mt-12">
          <CategoryShelf exclude={page.name} />
        </div>
      </section>
    </div>
  );
}
