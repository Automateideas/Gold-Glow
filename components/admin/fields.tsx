"use client";

import * as React from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** An on/off switch, drawn on a normal checkbox. */
export const SWITCH =
  "relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-input transition-colors before:absolute before:left-0.5 before:top-0.5 before:h-5 before:w-5 before:rounded-full before:bg-white before:transition-transform checked:bg-primary checked:before:translate-x-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-50";

export const SELECT =
  "h-11 rounded-xl border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** Round icon button for row actions. */
export function IconButton({
  label,
  danger,
  className,
  ...props
}: { label: string; danger?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        "grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-30 [&_svg]:h-[1.1rem] [&_svg]:w-[1.1rem]",
        danger ? "text-destructive hover:bg-destructive/10" : "hover:bg-secondary",
        className
      )}
      {...props}
    />
  );
}

/** The list of things you can edit on a screen: a column on wide screens, a sideways row on phones. */
export function PickList<T extends string>({
  label,
  items,
  value,
  onPick,
}: {
  label: string;
  items: { id: T; label: string; edited?: boolean }[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="no-scrollbar relative -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:self-start lg:px-0"
    >
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          aria-pressed={i.id === value}
          onClick={() => onPick(i.id)}
          className={cn(
            "flex shrink-0 items-baseline justify-between gap-3 rounded-full px-4 py-2.5 text-left text-base font-medium transition-colors",
            i.id === value ? "bg-secondary text-primary" : "hover:bg-secondary/60"
          )}
        >
          {i.label}
          {i.edited && <span className="text-sm font-normal text-muted-foreground">Edited</span>}
        </button>
      ))}
    </div>
  );
}

/** Labelled form row used across the admin screens. */
export function Field({
  label,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid gap-1.5 ${className ?? ""}`}>
      <Label>
        {label}
        {required && <span className="text-destructive"> *</span>}
        {hint && <span className="ml-1 font-normal text-muted-foreground">({hint})</span>}
      </Label>
      {children}
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-base font-medium leading-6">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={SWITCH}
      />
      {label}
    </label>
  );
}

/** Uploads one image to the server (auto-resized to WebP). Returns its public URL. */
export async function uploadImage(file: File): Promise<string | null> {
  try {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body });
    const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !json.url) {
      toast.error(`${file.name}: ${json.error ?? "upload failed"}`);
      return null;
    }
    return json.url;
  } catch {
    toast.error(`${file.name}: network error while uploading`);
    return null;
  }
}

/** Single-image picker with preview (used for the homepage banner). */
export function ImageField({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [busy, setBusy] = React.useState(false);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    const url = await uploadImage(file);
    setBusy(false);
    if (url) onChange(url);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative aspect-[1/1.35] w-24 shrink-0 overflow-hidden rounded-full bg-secondary">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">
            No image
          </div>
        )}
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-foreground px-4 py-2 text-sm font-medium transition-colors hover:bg-foreground hover:text-background">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
        {value ? "Replace image" : "Upload image"}
        <input type="file" accept="image/*" className="hidden" onChange={pick} disabled={busy} />
      </label>
      {value && (
        <button type="button" onClick={() => onChange("")} className="text-sm font-medium underline underline-offset-4">
          Remove
        </button>
      )}
    </div>
  );
}
