"use client";

import * as React from "react";
import { ProductPhoto } from "@/components/product-photo";
import { usePhotoTrack, useReducedMotion } from "@/lib/use-photo-track";
import { cn } from "@/lib/utils";

const SIZES = "(max-width: 1024px) 45vw, 250px";

/**
 * The capsule on a product card. With more than one photo it changes by itself and can be
 * swiped; the dots show how many there are. `offset` staggers cards so they don't all move at once.
 */
export function CardPhotos({ images, eager, offset }: { images: string[]; eager: boolean; offset: number }) {
  const count = images.length;
  const reduced = useReducedMotion();
  const [held, setHeld] = React.useState(false);
  const [near, setNear] = React.useState(false); // the extra photos download only once the card is on screen
  const { trackRef, active, onScroll } = usePhotoTrack(count, near && !held && !reduced, 3600 + (offset % 4) * 700);

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el || count < 2) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      io.disconnect();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [count, trackRef]);

  return (
    <span className="block">
      <span className="glass-lens relative block aspect-[1/1.35] overflow-hidden rounded-full bg-white/65">
        <span
          ref={trackRef}
          tabIndex={-1}
          className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          onScroll={onScroll}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
          onPointerDown={(e) => e.pointerType !== "mouse" && setHeld(true)}
        >
          {images.map((img, i) => (
            <span key={img} className="relative block h-full w-full shrink-0 snap-center snap-always">
              {(i === 0 || near) && (
                <ProductPhoto src={img} alt="" eager={i === 0 ? eager : true} priority={i === 0 && eager} sizes={SIZES} />
              )}
            </span>
          ))}
        </span>
      </span>
      {/* Always takes its space, so names line up across a row */}
      <span aria-hidden className="mt-3 flex h-2 items-center justify-center gap-2">
        {count > 1 &&
          images.map((img, i) => (
            <span
              key={img}
              className={cn("h-2 w-2 rounded-full border border-foreground", active === i && "bg-foreground")}
            />
          ))}
      </span>
    </span>
  );
}
