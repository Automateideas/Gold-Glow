"use client";

import * as React from "react";
import { Loader2, X, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES, MARKETPLACES, type Product } from "@/lib/products";
import { saveProductAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EditPanel } from "@/components/admin/edit-panel";
import { Field, SELECT, Toggle, uploadImage } from "@/components/admin/fields";
import { Textarea } from "@/components/ui/textarea";
import { ProductCard } from "@/components/product-card";
import { hexToShade, shadeToHex } from "@/lib/shade";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** A titled group of fields. */
function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-xl font-medium tracking-tight">{title}</h3>
      {hint && <p className="mt-1 text-muted-foreground">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

type FormState = {
  name: string;
  slug: string;
  tagline: string;
  category: string;
  price: string;
  compareAt: string;
  size: string;
  rating: string;
  reviews: string;
  bestSeller: boolean;
  isNew: boolean;
  inHero: boolean;
  published: boolean;
  shade: string;
  short: string;
  description: string;
  keyIngredients: string;
  benefits: string;
  howToUse: string;
  skinType: string;
  amazon: string;
  flipkart: string;
  meesho: string;
  sortOrder: string;
};

function initialState(p: Product | null): FormState {
  return {
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    tagline: p?.tagline ?? "",
    category: p?.category ?? CATEGORIES[0].name,
    price: p ? String(p.price) : "",
    compareAt: p?.compareAt ? String(p.compareAt) : "",
    size: p?.size ?? "",
    rating: p ? String(p.rating) : "4.6",
    reviews: p ? String(p.reviews) : "0",
    bestSeller: p?.bestSeller ?? false,
    isNew: p?.new ?? false,
    inHero: p?.hero ?? false,
    published: p?.published ?? true,
    shade: p?.shade ?? "335 82% 46%",
    short: p?.short ?? "",
    description: p?.description ?? "",
    keyIngredients: (p?.keyIngredients ?? []).join("\n"),
    benefits: (p?.benefits ?? []).join("\n"),
    howToUse: p?.howToUse ?? "",
    skinType: p?.skinType ?? "",
    amazon: p?.links?.amazon ?? "",
    flipkart: p?.links?.flipkart ?? "",
    meesho: p?.links?.meesho ?? "",
    sortOrder: String(p?.sortOrder ?? 0),
  };
}

export function AdminProductForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [f, setF] = React.useState<FormState>(() => initialState(initial));
  const [images, setImages] = React.useState<string[]>(initial?.images ?? []);
  const [start] = React.useState(() => JSON.stringify([f, images]));
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  function set<K extends keyof FormState>(key: K, val: FormState[K]) {
    setF((prev) => ({ ...prev, [key]: val }));
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    for (const file of files) {
      const url = await uploadImage(file);
      if (url) setImages((prev) => [...prev, url]);
    }
    setUploading(false);
    e.target.value = "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Add at least one photo.");
      return;
    }
    setSaving(true);
    const slug = (f.slug || slugify(f.name)).trim();
    const row = {
      slug,
      name: f.name.trim(),
      tagline: f.tagline.trim(),
      category: f.category,
      price: parseInt(f.price || "0", 10) || 0,
      compare_at: f.compareAt ? parseInt(f.compareAt, 10) : null,
      size: f.size.trim(),
      rating: Math.min(5, Math.max(0, parseFloat(f.rating || "4.6"))),
      reviews: parseInt(f.reviews || "0", 10) || 0,
      best_seller: f.bestSeller,
      is_new: f.isNew,
      in_hero: f.inHero,
      published: f.published,
      images,
      shade: f.shade.trim() || "335 82% 46%",
      short: f.short.trim(),
      description: f.description.trim(),
      key_ingredients: f.keyIngredients.split("\n").map((s) => s.trim()).filter(Boolean),
      benefits: f.benefits.split("\n").map((s) => s.trim()).filter(Boolean),
      how_to_use: f.howToUse.trim(),
      skin_type: f.skinType.trim(),
      links: {
        ...(f.amazon.trim() ? { amazon: f.amazon.trim() } : {}),
        ...(f.flipkart.trim() ? { flipkart: f.flipkart.trim() } : {}),
        ...(f.meesho.trim() ? { meesho: f.meesho.trim() } : {}),
      },
      sort_order: parseInt(f.sortOrder || "0", 10) || 0,
    };

    const res = await saveProductAction({ id: initial?.id, row });

    setSaving(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(initial ? "Product updated" : "Product added");
    onSaved();
  }

  const preview: Product = {
    id: "preview",
    slug: "preview",
    name: f.name || "Product name",
    tagline: f.tagline,
    category: f.category as Product["category"],
    price: parseInt(f.price || "0", 10) || 0,
    compareAt: parseInt(f.compareAt || "0", 10) || undefined,
    size: f.size,
    rating: 0,
    reviews: 0,
    images: images.length ? images : ["/products/logo-wordmark.jpg"],
    shade: f.shade,
    short: f.short,
    description: "",
    keyIngredients: [],
    benefits: [],
    howToUse: "",
    skinType: "",
  };

  return (
    <EditPanel
      title={initial ? "Edit product" : "Add product"}
      dirty={JSON.stringify([f, images]) !== start}
      onClose={onClose}
      className="sm:max-w-2xl lg:max-w-5xl"
    >
      <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-12 pt-1">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="grid min-w-0 gap-12">
              <Group title="Photos" hint="The first photo is the main one. With two or more, the card becomes a carousel.">
                <div className="flex flex-wrap gap-4">
                  {images.map((url, i) => (
                    <div key={url} className="w-20 text-center">
                      <div className="relative">
                        <div className="aspect-[1/1.35] overflow-hidden rounded-full bg-secondary">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-contain p-1.5 mix-blend-multiply" />
                        </div>
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((u) => u !== url))}
                          className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-foreground text-white hover:bg-destructive"
                          aria-label={`Remove photo ${i + 1}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {i === 0 ? (
                        <span className="mt-2 block text-sm">Main</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setImages((prev) => [url, ...prev.filter((u) => u !== url)])}
                          className="mt-2 text-sm font-medium underline underline-offset-4"
                        >
                          Make main
                        </button>
                      )}
                    </div>
                  ))}
                  <label className="grid aspect-[1/1.35] w-20 cursor-pointer place-items-center self-start rounded-full border border-dashed border-foreground transition-colors focus-within:ring-2 focus-within:ring-ring hover:bg-secondary">
                    {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      aria-label="Add photos"
                      onChange={handleUpload}
                      disabled={uploading}
                    />
                  </label>
                </div>
              </Group>

              <Group title="Name and price">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Name" required className="sm:col-span-2">
                    <Input value={f.name} onChange={(e) => set("name", e.target.value)} required />
                  </Field>
                  <Field label="Price (₹)" required>
                    <Input type="number" min="0" value={f.price} onChange={(e) => set("price", e.target.value)} required />
                  </Field>
                  <Field label="MRP (₹)" hint="shown struck through">
                    <Input type="number" min="0" value={f.compareAt} onChange={(e) => set("compareAt", e.target.value)} />
                  </Field>
                  <Field label="Size">
                    <Input value={f.size} onChange={(e) => set("size", e.target.value)} placeholder="100 ml" />
                  </Field>
                  <Field label="Category">
                    <select value={f.category} onChange={(e) => set("category", e.target.value)} className={SELECT}>
                      {CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Colour" hint="fills its card and page" className="sm:col-span-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={shadeToHex(f.shade)}
                        onChange={(e) => set("shade", hexToShade(e.target.value))}
                        aria-label="Pick a colour"
                        className="h-11 w-16 shrink-0 cursor-pointer rounded-xl border border-input bg-background p-1"
                      />
                      <span className="text-muted-foreground">Pick the main colour of the pack.</span>
                    </div>
                  </Field>
                </div>
              </Group>

              <Group title="Where it shows">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Toggle label="On the site" checked={f.published} onChange={(v) => set("published", v)} />
                  <Toggle label="In the home page hero" checked={f.inHero} onChange={(v) => set("inHero", v)} />
                  <Toggle label="Bestseller" checked={f.bestSeller} onChange={(v) => set("bestSeller", v)} />
                  <Toggle label="New" checked={f.isNew} onChange={(v) => set("isNew", v)} />
                  <Field label="Position in the shop" hint="lower comes first">
                    <Input
                      type="number"
                      value={f.sortOrder}
                      onChange={(e) => set("sortOrder", e.target.value)}
                      className="w-28"
                    />
                  </Field>
                </div>
              </Group>

              <Group title="About the product">
                <div className="grid gap-5">
                  <Field label="Short description" hint="one or two sentences">
                    <Textarea value={f.short} onChange={(e) => set("short", e.target.value)} rows={2} />
                  </Field>
                  <Field label="Full description">
                    <Textarea value={f.description} onChange={(e) => set("description", e.target.value)} rows={5} />
                  </Field>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Key ingredients" hint="one per line">
                      <Textarea value={f.keyIngredients} onChange={(e) => set("keyIngredients", e.target.value)} rows={4} />
                    </Field>
                    <Field label="What it does" hint="one per line">
                      <Textarea value={f.benefits} onChange={(e) => set("benefits", e.target.value)} rows={4} />
                    </Field>
                  </div>
                  <Field label="How to use it">
                    <Textarea value={f.howToUse} onChange={(e) => set("howToUse", e.target.value)} rows={2} />
                  </Field>
                  <Field label="Who it suits">
                    <Input value={f.skinType} onChange={(e) => set("skinType", e.target.value)} placeholder="All skin types" />
                  </Field>
                  <Field label="Tagline">
                    <Input value={f.tagline} onChange={(e) => set("tagline", e.target.value)} />
                  </Field>
                </div>
              </Group>

              <Group title="Buy links" hint="Leave one empty and its button searches that shop for the product.">
                <div className="grid gap-3">
                  {MARKETPLACES.map((m) => (
                    <div key={m.id} className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.logo} alt="" className="h-7 w-7 shrink-0 object-contain" />
                      <Input
                        value={f[m.id as "amazon" | "flipkart" | "meesho"]}
                        onChange={(e) => set(m.id as "amazon" | "flipkart" | "meesho", e.target.value)}
                        placeholder={`${m.name} product link`}
                        aria-label={`${m.name} product link`}
                      />
                    </div>
                  ))}
                </div>
              </Group>

              <Group title="Rating and web address">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Rating" hint="0 to 5, use the real one">
                    <Input type="number" step="0.1" min="0" max="5" value={f.rating} onChange={(e) => set("rating", e.target.value)} />
                  </Field>
                  <Field label="Number of reviews">
                    <Input type="number" min="0" value={f.reviews} onChange={(e) => set("reviews", e.target.value)} />
                  </Field>
                  <Field label="Web address" hint="after /product/" className="sm:col-span-2">
                    <Input value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder={slugify(f.name)} />
                  </Field>
                </div>
              </Group>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-0" inert>
                <p className="mb-3 text-muted-foreground">On the site</p>
                <ProductCard product={preview} />
              </div>
            </aside>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving || uploading}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {initial ? "Save changes" : "Add product"}
          </Button>
        </div>
      </form>
    </EditPanel>
  );
}
