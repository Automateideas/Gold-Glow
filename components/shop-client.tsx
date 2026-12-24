"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { CATEGORIES, type Category, type Product } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SEARCH_PROXY_ID, SHOP_SEARCH_ID, SHOP_SEARCH_PARAM } from "@/lib/shop-search";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
  { key: "rating", label: "Top rated" },
];

const ALL = "All" as const;
/** Cards in the first two rows of the grid: their images load eagerly. */
const ABOVE_THE_FOLD_CARDS = 4;

export function ShopClient({
  initialCategory,
  allProducts,
  focusSearch = false,
}: {
  initialCategory?: string;
  allProducts: Product[];
  /** Open with the search box focused (the "Search" tab on phones). */
  focusSearch?: boolean;
}) {
  const searchRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (!focusSearch) return;
    searchRef.current?.focus();
    // Take over from the tab bar's temporary input (it exists only to open the iOS keyboard)...
    document.getElementById(SEARCH_PROXY_ID)?.remove();
    // ...and drop "?search=1" so a reload does not pop the keyboard up again.
    const url = new URL(window.location.href);
    if (url.searchParams.has(SHOP_SEARCH_PARAM)) {
      url.searchParams.delete(SHOP_SEARCH_PARAM);
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }, [focusSearch]);

  const validInitial =
    initialCategory &&
    CATEGORIES.some((c) => c.name === initialCategory)
      ? (initialCategory as Category)
      : ALL;

  const [category, setCategory] = React.useState<Category | typeof ALL>(
    validInitial
  );
  const [sort, setSort] = React.useState<SortKey>("featured");
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    let list = allProducts.slice();
    if (category !== ALL) list = list.filter((p) => p.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.short.toLowerCase().includes(q) ||
          p.keyIngredients.some((i) => i.toLowerCase().includes(q))
      );
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        list.sort(
          (a, b) => Number(b.bestSeller ?? 0) - Number(a.bestSeller ?? 0)
        );
    }
    return list;
  }, [category, sort, query, allProducts]);

  const chips: (Category | typeof ALL)[] = [ALL, ...CATEGORIES.map((c) => c.name)];

  return (
    <div>
      {/* Category tabs: one sideways-scrolling row on phones */}
      <div
        role="group"
        aria-label="Filter by category"
        className="no-scrollbar -mx-4 flex gap-x-6 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:gap-x-8 lg:px-0"
      >
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={cn(
              "shrink-0 whitespace-nowrap py-1.5 text-2xl font-medium tracking-tight decoration-2 underline-offset-8 hover:underline lg:text-3xl",
              category === c && "text-primary underline"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id={SHOP_SEARCH_ID}
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product or ingredient"
            aria-label="Search products"
            className="h-12 rounded-full pl-11 pr-11 text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sort products"
          className="h-12 rounded-full border border-input bg-background px-4 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <p role="status" className="mt-6 text-muted-foreground">
        {filtered.length}{" "}
        {filtered.length === 1 ? "product" : "products"}
        {category !== ALL && ` in ${category}`}
      </p>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5">
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} eager={i < ABOVE_THE_FOLD_CARDS} wide />
          ))}
        </div>
      ) : (
        <div className="mt-12 flex flex-col items-start gap-3">
          <p className="text-2xl font-medium">No products match</p>
          <p className="text-muted-foreground">
            Try another word, like aloe or rose, or look in all categories.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setCategory(ALL);
            }}
          >
            Show all products
          </Button>
        </div>
      )}
    </div>
  );
}
