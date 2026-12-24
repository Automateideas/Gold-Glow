import * as React from "react";
import { Breadcrumb } from "@/components/breadcrumb";

export type LegalSection = { heading: string; body: React.ReactNode };

/** Shared layout for the Privacy Policy and Terms pages. */
export function LegalPage({
  title,
  intro,
  updated,
  sections,
}: {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div className="container py-10 sm:py-14">
      <Breadcrumb items={[{ label: "Home", href: "/" }]} current={title} />

      <article className="mt-6 max-w-3xl">
        <h1 className="display text-5xl sm:text-7xl">{title}</h1>
        <p className="mt-5 text-muted-foreground">Last updated: {updated}</p>
        <p className="mt-6 text-xl leading-snug">{intro}</p>

        <nav aria-label="On this page" className="mt-10">
          <p className="font-semibold">On this page</p>
          <ol className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
            {sections.map((s, i) => (
              <li key={s.heading}>
                <a href={`#s${i + 1}`} className="underline-offset-4 hover:underline">
                  {i + 1}. {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-10">
          {sections.map((s, i) => (
            <section key={s.heading} id={`s${i + 1}`} className="scroll-mt-24">
              <h2 className="text-2xl font-semibold tracking-tight">
                {i + 1}. {s.heading}
              </h2>
              <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
