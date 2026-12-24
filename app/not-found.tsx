import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CategoryShelf } from "@/components/category-shelf";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="container py-14 lg:py-20">
      <h1 className="display text-5xl sm:text-7xl">This page doesn&apos;t exist</h1>
      <p className="mt-5 max-w-lg text-lg text-muted-foreground">
        The link may be old, or the address has a typo. Pick a category below or see everything we make.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button size="lg" asChild>
          <Link href="/shop">Shop all products</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href="/">Go to home</Link>
        </Button>
      </div>
      <div className="mt-16">
        <CategoryShelf />
      </div>
    </div>
  );
}
