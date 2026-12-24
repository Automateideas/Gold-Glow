import Link from "next/link";
import { MousePointerClick } from "lucide-react";
import type { Analytics } from "@/lib/site-data";
import { MARKETPLACES } from "@/lib/products";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AdminError, EmptyState } from "@/components/admin/admin-notice";
import { cn } from "@/lib/utils";

const RANGES = [7, 30, 90];

export function AdminAnalytics({
  data,
  loadError,
}: {
  data: Analytics;
  loadError?: string;
}) {
  const maxDaily = Math.max(1, ...data.daily.map((d) => d.n));
  const maxMk = Math.max(1, ...data.byMarketplace.map((m) => m.n));

  return (
    <>
      <AdminPageHeader
        title="Analytics"
        description="How often visitors tapped a Buy on Amazon, Flipkart or Meesho button."
      >
        <div className="flex gap-1">
          {RANGES.map((d) => (
            <Link
              key={d}
              href={`/admin/analytics?days=${d}`}
              className={cn(
                "rounded-full px-4 py-2.5 text-base font-medium transition-colors",
                data.days === d
                  ? "bg-secondary text-primary"
                  : "hover:bg-secondary/60"
              )}
            >
              {d} days
            </Link>
          ))}
        </div>
      </AdminPageHeader>

      {loadError ? (
        <AdminError message={loadError} />
      ) : data.total === 0 ? (
        <EmptyState
          icon={MousePointerClick}
          title="No clicks recorded yet"
          text={`Nothing in the last ${data.days} days. Once visitors start tapping the marketplace buttons, you will see which products and marketplaces work best here.`}
        />
      ) : (
        <>
          <div className="mt-8 grid max-w-5xl gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.4fr]">
            <section>
              <h2 className="text-2xl font-medium tracking-tight">
                {data.total.toLocaleString("en-IN")} {data.total === 1 ? "tap" : "taps"} in {data.days} days
              </h2>
              <ul className="mt-6 space-y-5">
                {MARKETPLACES.map((m) => {
                  const n = data.byMarketplace.find((x) => x.marketplace === m.id)?.n ?? 0;
                  return (
                    <li key={m.id}>
                      <div className="flex items-center gap-2.5 text-lg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.logo} alt="" className="h-6 w-6 object-contain" />
                        {m.name}
                        <span className="ml-auto font-medium tabular-nums">{n.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="mt-2 h-3 rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${(n / maxMk) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-tight">Taps per day</h2>
              <div
                className="mt-6 flex h-44 items-end gap-0.5 border-b border-foreground"
                role="img"
                aria-label={`Taps per day, at most ${maxDaily} in a day`}
              >
                {data.daily.map((d) => (
                  <div key={d.day} className="group relative flex h-full flex-1 items-end">
                    <div
                      className="w-full rounded-t bg-primary transition-colors group-hover:bg-foreground"
                      style={{ height: d.n ? `${Math.max(3, (d.n / maxDaily) * 100)}%` : 0 }}
                    />
                    <span className="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-3 py-1 text-sm text-background group-hover:block">
                      {d.day}: {d.n}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-sm text-muted-foreground">
                <span>{data.daily[0]?.day}</span>
                <span>Busiest day: {maxDaily}</span>
                <span>{data.daily.at(-1)?.day}</span>
              </div>
            </section>
          </div>

          {/* Top products */}
          <section className="mt-14 max-w-5xl">
            <h2 className="text-2xl font-medium tracking-tight">Products people tap most</h2>
            <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-base tabular-nums">
              <thead className="border-b text-left text-muted-foreground">
                <tr>
                  <th className="py-3 pl-6 first:pl-0 font-medium">Product</th>
                  <th className="py-3 pl-6 first:pl-0 text-right font-medium">Amazon</th>
                  <th className="py-3 pl-6 first:pl-0 text-right font-medium">Flipkart</th>
                  <th className="py-3 pl-6 first:pl-0 text-right font-medium">Meesho</th>
                  <th className="py-3 pl-6 first:pl-0 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.topProducts.map((p) => (
                  <tr key={p.product_id} className="border-b last:border-0">
                    <td className="py-3 pl-6 first:pl-0 font-medium">{p.name}</td>
                    <td className="py-3 pl-6 first:pl-0 text-right text-muted-foreground">{p.amazon}</td>
                    <td className="py-3 pl-6 first:pl-0 text-right text-muted-foreground">{p.flipkart}</td>
                    <td className="py-3 pl-6 first:pl-0 text-right text-muted-foreground">{p.meesho}</td>
                    <td className="py-3 pl-6 first:pl-0 text-right font-semibold">{p.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}
