import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Trail of links to the current page. The last item is the page itself. */
export function Breadcrumb({ items, current }: { items: { label: string; href: string }[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-foreground/75">
      {items.map((i) => (
        <React.Fragment key={i.href}>
          <Link href={i.href} className="shrink-0 underline-offset-4 hover:underline">
            {i.label}
          </Link>
          <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0" />
        </React.Fragment>
      ))}
      <span aria-current="page" className="truncate text-foreground">
        {current}
      </span>
    </nav>
  );
}
