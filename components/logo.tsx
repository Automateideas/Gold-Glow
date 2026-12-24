import Link from "next/link";
import { cn } from "@/lib/utils";

/** The wordmark exactly as printed on the packs, in the current text colour. Set a width on it. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("wordmark", className)}
      style={{ ["--wordmark-ratio" as string]: "1522 / 205" }}
    />
  );
}

export function Logo({ className, withTagline = false }: { className?: string; withTagline?: boolean }) {
  return (
    <Link href="/" className={cn("inline-block text-primary", className)} aria-label="Gold & Glow home">
      <Wordmark className="w-36 sm:w-40" />
      {withTagline && (
        <span className="mt-1.5 block text-xs font-normal tracking-wide text-foreground">
          precised care, poetic glow
        </span>
      )}
    </Link>
  );
}
