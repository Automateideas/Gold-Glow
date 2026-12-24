import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  description,
  className,
}: {
  title: React.ReactNode;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="display text-4xl sm:text-5xl lg:text-6xl">{title}</h2>
      {description && <p className="mt-4 max-w-xl text-lg text-muted-foreground">{description}</p>}
    </div>
  );
}
