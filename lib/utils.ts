import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** A product's accent ("H S% L%") mixed into white: a flat, solid field of its colour. */
export function tint(shade: string, percent: number) {
  return `color-mix(in oklab, hsl(${shade}) ${percent}%, white)`;
}
