import Link from "next/link";
import type { Product } from "@/lib/products";
import { ProductPhoto } from "@/components/product-photo";
import { cn, tint } from "@/lib/utils";

/** Products are grouped by their lead (first-listed) ingredient. */
const FAMILIES = [
  { name: "Aloe vera", match: /aloe/i, line: "Soothes and hydrates, without the sticky feel.", row: 0, grow: "lg:grow-[7]" },
  { name: "Vitamin-C", match: /vitamin-?\s?c\b/i, line: "Brightens dull, uneven skin.", row: 0, grow: "lg:grow-[5]" },
  { name: "Honey and almond", match: /honey|almond/i, line: "Richer care for dry skin.", row: 1, grow: "lg:grow-[4]" },
  { name: "Apple and jojoba", match: /apple|jojoba/i, line: "Light, fruity, everyday moisture.", row: 1, grow: "lg:grow-[4]" },
  { name: "Rose", match: /rose/i, line: "Tones, cools and refreshes.", row: 1, grow: "lg:grow-[4]" },
];

/** The range by ingredient: a wall of flat colour, one block per plant. */
export function IngredientWall({ products, id }: { products: Product[]; id?: string }) {
  const blocks = FAMILIES.map((f) => ({
    ...f,
    items: products.filter((p) => f.match.test(p.keyIngredients[0] ?? "")).slice(0, 3),
  })).filter((f) => f.items.length > 0);
  const rows = [0, 1].map((n) => blocks.filter((f) => f.row === n)).filter((row) => row.length > 0);

  return (
    <div id={id} className="scroll-mt-24">
      {rows.map((row) => (
        // Blocks start from zero width and share what is left after padding, so the page margin
        // added at both ends never eats into the first or last block's own space.
        <div key={row[0].name} className="lg:flex">
          {row.map((f, i) => (
        <section
          key={f.name}
          className={cn(
            "flex min-w-0 flex-col justify-between gap-10 px-4 py-12 sm:px-10 lg:basis-0 lg:py-14",
            f.grow,
            i === 0 && "lg:pl-[max(2.5rem,calc((100vw-78rem)/2))]",
            i === row.length - 1 && "lg:pr-[max(2.5rem,calc((100vw-78rem)/2))]"
          )}
          style={{ background: tint(f.items[0].shade, 46) }}
        >
          <div>
            <h3 className="display text-4xl sm:text-5xl lg:text-4xl 2xl:text-[2.75rem]">{f.name}</h3>
            <p className="mt-3 text-lg">{f.line}</p>
          </div>
          <ul className="flex gap-4 sm:gap-6">
            {f.items.map((p) => (
              <li key={p.id} className="w-full max-w-44">
                <Link href={`/product/${p.slug}`} className="group block rounded-[2.5rem]">
                  <span className="glass-lens relative block aspect-[1/1.35] overflow-hidden rounded-full bg-white/65">
                    <ProductPhoto src={p.images[0]} alt="" sizes="180px" />
                  </span>
                  <span className="mt-3 block text-balance text-center text-base font-medium leading-tight lg:min-h-[2lh] underline-offset-4 group-hover:underline">
                    {p.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
          ))}
        </div>
      ))}
    </div>
  );
}
