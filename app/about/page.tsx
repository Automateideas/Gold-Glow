import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IngredientWall } from "@/components/ingredient-wall";
import { SectionHeading } from "@/components/section-heading";
import { getAllProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The story behind Gold & Glow: herbal-inspired face, body and talc care with clean formulas, made for precise care and a poetic, golden glow.",
  alternates: { canonical: "/about" },
};

export const dynamic = "force-dynamic";

const values = [
  {
    title: "Plants you already know",
    text: "Vitamin-C, aloe, honey, rose and jojoba. We pick each one for what it does for skin.",
  },
  {
    title: "Tested on skin, never on animals",
    text: "Every product is dermatologically tested, pH-balanced and cruelty-free.",
  },
  {
    title: "No parabens",
    text: "Not in the face wash, not in the lotions, not in the talc.",
  },
  {
    title: "Made in India",
    text: "For Indian summers, Indian winters and everyday skin.",
  },
];

export default async function AboutPage() {
  const products = await getAllProducts();
  return (
    <div>
      <section className="container grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:pb-28 lg:pt-16">
        <div>
          <h1 className="display text-5xl sm:text-7xl xl:text-8xl">Herbal care for every day</h1>
          <div className="mt-8 max-w-xl space-y-4 text-lg text-muted-foreground">
            <p>
              Gold &amp; Glow began with a simple belief: skincare can work well and still be a pleasure to use. We
              blend familiar herbal ingredients with modern, skin-friendly formulas.
            </p>
            <p>
              The range runs from a brightening Vitamin-C face wash to cooling Blossom talc and pure rose water. Each
              one is made to fit into the routine you already have.
            </p>
          </div>
          <Button size="lg" className="mt-8" asChild>
            <Link href="/shop">Shop all products</Link>
          </Button>
        </div>
        <div className="glass-lens relative mx-auto aspect-[1/1.35] w-full max-w-md overflow-hidden rounded-full bg-secondary">
          <Image
            src="/products/talc-trio-banner.jpg"
            alt="The three Gold & Glow Blossom talcs"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 448px"
            className="object-cover"
          />
        </div>
      </section>

      <section aria-label="Ingredients">
        <div className="container pb-12">
          <SectionHeading title="What goes in" description="Five ingredient families, and the products made with each." />
        </div>
        <IngredientWall products={products} id="ingredients" />
      </section>

      <section className="container grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:py-28">
        <SectionHeading title="What we promise" />
        <dl className="grid gap-x-12 gap-y-10 text-lg sm:grid-cols-2">
          {values.map((v) => (
            <div key={v.title}>
              <dt className="text-xl font-medium">{v.title}</dt>
              <dd className="mt-2 text-muted-foreground">{v.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
