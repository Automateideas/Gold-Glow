import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { ShopClient } from "@/components/shop-client";
import { getAllProducts } from "@/lib/catalog";
import { CATEGORY_PAGES } from "@/lib/categories";
import { SHOP_SEARCH_PARAM } from "@/lib/shop-search";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Shop the full Gold & Glow herbal range: face wash, body lotions, creams, talc, toners and aloe gel. Buy on Amazon, Flipkart or Meesho.",
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const sp = await searchParams;
  // Old filter links (/shop?category=Face+Wash) now live at their own page.
  const target = CATEGORY_PAGES.find((c) => c.name === sp.category);
  if (target) permanentRedirect(`/shop/${target.slug}`);
  const allProducts = await getAllProducts();
  return (
    <div className="container py-10 sm:py-14">
      <h1 className="display text-5xl sm:text-7xl xl:text-8xl">Everything we make</h1>
      <div className="mt-10">
        <ShopClient initialCategory={sp.category} allProducts={allProducts} focusSearch={sp[SHOP_SEARCH_PARAM] === "1"} />
      </div>
    </div>
  );
}
