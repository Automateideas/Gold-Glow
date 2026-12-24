"use client";

import * as React from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  PackageOpen,
  DownloadCloud,
  Copy,
  ExternalLink,
  Search,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/products";
import { CATEGORIES } from "@/lib/products";
import { cn, formatINR, tint } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminError, EmptyState } from "@/components/admin/admin-notice";
import { IconButton, SELECT, SWITCH } from "@/components/admin/fields";
import { AdminProductForm } from "@/components/admin/admin-product-form";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import {
  deleteProductAction,
  duplicateProductAction,
  importStarterAction,
  setProductPublishedAction,
} from "@/app/admin/actions";

export function AdminDashboard({
  items,
  loadError,
}: {
  items: Product[];
  loadError?: string;
}) {
  const router = useRouter();
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [seeding, setSeeding] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [status, setStatus] = React.useState<"all" | "visible" | "hidden">("all");

  const visible = items.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (status === "visible" && p.published === false) return false;
    if (status === "hidden" && p.published !== false) return false;
    const q = query.trim().toLowerCase();
    return !q || `${p.name} ${p.tagline} ${p.category}`.toLowerCase().includes(q);
  });

  const hiddenCount = items.filter((p) => p.published === false).length;

  function openForm(p: Product | null) {
    setEditing(p);
    setFormOpen(true);
  }

  async function onDelete(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setBusyId(p.id);
    const res = await deleteProductAction(p.id);
    setBusyId(null);
    if (!res.ok) return toast.error(res.error);
    toast.success(`Deleted ${p.name}`);
    router.refresh();
  }

  async function onDuplicate(p: Product) {
    setBusyId(p.id);
    const res = await duplicateProductAction(p.id);
    setBusyId(null);
    if (!res.ok) return toast.error(res.error);
    toast.success("Copy added. It stays hidden until you switch it on.");
    router.refresh();
  }

  async function onToggleVisible(p: Product) {
    setBusyId(p.id);
    const next = p.published === false;
    const res = await setProductPublishedAction(p.id, next);
    setBusyId(null);
    if (!res.ok) return toast.error(res.error);
    toast.success(next ? `${p.name} is now on the site` : `${p.name} is now hidden`);
    router.refresh();
  }

  async function seedStarter() {
    setSeeding(true);
    const res = await importStarterAction();
    setSeeding(false);
    if (!res.ok) return toast.error(res.error);
    toast.success("Starter catalogue imported (13 products)");
    router.refresh();
  }

  return (
    <>
      <AdminPageHeader
        title="Products"
        description="Switch a product off to hide it from the site without deleting it."
      >
        <Button disabled={!!loadError} onClick={() => openForm(null)}>
          <Plus className="h-4 w-4" /> Add product
        </Button>
      </AdminPageHeader>

      {loadError ? (
        <AdminError
          message={`${loadError} Your website keeps showing the built-in products until this is fixed.`}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No products yet"
          text="Import the 13 built-in Gold & Glow products and edit them, or add your own."
        >
          <div className="flex flex-wrap gap-3">
            <Button onClick={seedStarter} disabled={seeding}>
              {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <DownloadCloud className="h-4 w-4" />}
              Import 13 products
            </Button>
            <Button variant="outline" onClick={() => openForm(null)}>
              Add my own
            </Button>
          </div>
        </EmptyState>
      ) : (
        <>
          {/* Filters */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                className="rounded-full pl-10 text-base"
                aria-label="Search products"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className={SELECT}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <div role="group" aria-label="Filter by visibility" className="flex gap-1">
              {(
                [
                  ["all", "All", items.length],
                  ["visible", "On site", items.length - hiddenCount],
                  ["hidden", "Hidden", hiddenCount],
                ] as const
              ).map(([id, label, n]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={status === id}
                  onClick={() => setStatus(id)}
                  className={cn(
                    "h-11 rounded-full px-4 text-base font-medium transition-colors",
                    status === id ? "bg-secondary text-primary" : "hover:bg-secondary/60"
                  )}
                >
                  {label} {n}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 && (
            <p className="mt-10 text-lg text-muted-foreground">No products match. Try another word or filter.</p>
          )}
          <ul className="mt-5 divide-y">
            {visible.map((p) => {
              const hidden = p.published === false;
              const busy = busyId === p.id;
              const places = [p.hero && "Home hero", p.bestSeller && "Bestseller", p.new && "New"].filter(Boolean);
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
                  <button
                    type="button"
                    onClick={() => openForm(p)}
                    className="group flex min-w-0 flex-1 basis-64 items-center gap-4 rounded-3xl text-left"
                    aria-label={`Edit ${p.name}`}
                  >
                    <span
                      className={cn("relative aspect-[1/1.35] w-14 shrink-0 overflow-hidden rounded-full", hidden && "grayscale")}
                      style={{ background: tint(p.shade, 26) }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.images[0]}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-contain p-1.5 mix-blend-multiply"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-lg font-medium leading-tight underline-offset-4 group-hover:underline">
                        {p.name}
                      </span>
                      <span className="mt-1 block text-muted-foreground">
                        {p.category}, {p.size}
                      </span>
                    </span>
                  </button>
                  <span className="hidden w-40 text-muted-foreground xl:block">{places.join(", ")}</span>
                  <span className="w-28 text-lg">
                    <span className="font-medium">{formatINR(p.price)}</span>
                    {!!p.compareAt && p.compareAt > p.price && (
                      <s className="ml-2 text-base text-muted-foreground">{formatINR(p.compareAt)}</s>
                    )}
                  </span>
                  <label className="flex w-28 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={!hidden}
                      disabled={busy}
                      onChange={() => onToggleVisible(p)}
                      className={SWITCH}
                      aria-label={`Show ${p.name} on the site`}
                    />
                    <span aria-hidden>{hidden ? "Hidden" : "On site"}</span>
                  </label>
                  <span className="flex items-center">
                    <Button variant="outline" size="sm" onClick={() => openForm(p)} aria-label={`Edit ${p.name}`}>
                      <Pencil className="h-4 w-4" /> Edit
                    </Button>
                    <Link
                      href={`/product/${p.slug}`}
                      target="_blank"
                      title="View on site"
                      aria-label={`View ${p.name} on site`}
                      className={cn(
                        "ml-1 grid h-10 w-10 place-items-center rounded-full hover:bg-secondary",
                        hidden && "invisible"
                      )}
                    >
                      <ExternalLink className="h-[1.1rem] w-[1.1rem]" />
                    </Link>
                    <IconButton label={`Duplicate ${p.name}`} disabled={busy} onClick={() => onDuplicate(p)}>
                      <Copy />
                    </IconButton>
                    <IconButton label={`Delete ${p.name}`} danger disabled={busy} onClick={() => onDelete(p)}>
                      <Trash2 />
                    </IconButton>
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {formOpen && (
        <AdminProductForm
          initial={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
