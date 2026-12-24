import Link from "next/link";
import { CATEGORIES, products, type Category } from "@/lib/products";
import { categoryHref } from "@/lib/categories";
import { ProductPhoto } from "@/components/product-photo";
import { tint } from "@/lib/utils";

/** All categories side by side. On phones the row scrolls sideways. */
export function CategoryShelf({ exclude }: { exclude?: Category }) {
  return (
    <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 lg:mx-0 lg:gap-6 lg:px-0">
      {CATEGORIES.filter((c) => c.name !== exclude).map((c) => {
        // The category takes the colour of the product in its photo.
        const shade = products.find((p) => p.images.includes(c.image))?.shade ?? "336 100% 45%";
        return (
          <li key={c.name} className="w-36 shrink-0 snap-start sm:w-44 lg:w-auto lg:min-w-0 lg:flex-1">
            <Link href={categoryHref(c.name)} className="group block rounded-[3rem] text-center">
              <span
                className="glass-lens relative block aspect-[1/1.35] overflow-hidden rounded-full"
                style={{ background: tint(shade, 26) }}
              >
                <ProductPhoto src={c.image} alt="" sizes="200px" />
              </span>
              <span className="mt-4 block text-lg font-medium leading-tight underline-offset-4 group-hover:underline">
                {c.name}
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{c.blurb}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
