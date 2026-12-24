"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { ProductPhoto } from "@/components/product-photo";
import { usePhotoTrack, useReducedMotion } from "@/lib/use-photo-track";
import { cn } from "@/lib/utils";

const SLIDE_MS = 4000;
/**
 * Product photos in the capsule. With more than one, they change by themselves every few
 * seconds and can be swiped. Autoplay waits while the mouse is over them, and stops for good
 * once the visitor picks a photo (the play button restarts it).
 */
export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const count = images.length;
  const [hovered, setHovered] = React.useState(false);
  const [choice, setChoice] = React.useState<boolean | null>(null);
  const reduced = useReducedMotion();
  const playing = choice ?? !reduced;

  const { trackRef, active, show, onScroll } = usePhotoTrack(count, playing && !hovered, SLIDE_MS);

  return (
    <div
      role="group"
      aria-label={`Photos of ${name}`}
      className="flex items-center justify-center gap-4 sm:gap-8"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {count > 1 && (
        <div className="flex shrink-0 flex-col items-center gap-2">
          <div className="no-scrollbar flex max-h-[24rem] flex-col gap-3 overflow-y-auto p-1">
            {images.map((img, i) => (
              <button
                key={img}
                type="button"
                onClick={() => {
                  setChoice(false);
                  show(i);
                }}
                aria-label={`View photo ${i + 1} of ${count}`}
                aria-pressed={active === i}
                className={cn(
                  "relative aspect-[1/1.35] w-14 shrink-0 overflow-hidden rounded-full border-2 bg-white/65 sm:w-16",
                  active === i ? "border-foreground" : "border-transparent hover:border-foreground/40"
                )}
              >
                <ProductPhoto src={img} alt="" sizes="64px" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            aria-label={playing ? "Stop changing photos" : "Change photos automatically"}
            className="grid h-11 w-11 place-items-center glass-drop rounded-full"
          >
            {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          </button>
        </div>
      )}
      <div className="glass-lens relative aspect-[1/1.35] w-full max-w-[17rem] overflow-hidden rounded-full bg-white/65 sm:max-w-sm lg:max-w-[26rem]">
        <div
          ref={trackRef}
          className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          onScroll={onScroll}
          onPointerDown={() => count > 1 && setChoice(false)}
        >
          {images.map((img, i) => (
            <div key={img} aria-hidden={active !== i} className="relative h-full w-full shrink-0 snap-center snap-always">
              <ProductPhoto
                src={img}
                alt={count > 1 ? `${name}, photo ${i + 1}` : name}
                eager
                priority={i === 0}
                sizes="(max-width: 1024px) 80vw, 416px"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
