"use client";

import * as React from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(REDUCED);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false
  );
}

/**
 * A sideways scroll-snap row of photos that moves on by itself while `running`.
 * Put `trackRef` and `onScroll` on the scrolling element. It does nothing while out of sight.
 */
export function usePhotoTrack(count: number, running: boolean, delay: number) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);
  const reduced = useReducedMotion();

  const show = React.useCallback(
    (i: number) => {
      const track = trackRef.current;
      track?.scrollTo({ left: i * track.clientWidth, behavior: reduced ? "instant" : "smooth" });
    },
    [reduced]
  );

  React.useEffect(() => {
    if (count < 2 || !running) return;
    let timer = setTimeout(next, delay);
    function next() {
      const r = trackRef.current?.getBoundingClientRect();
      if (r && r.bottom > 0 && r.top < window.innerHeight && !document.hidden) show((active + 1) % count);
      else timer = setTimeout(next, delay); // out of sight: try again later
    }
    return () => clearTimeout(timer);
  }, [count, running, delay, active, show]);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) =>
    setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth));

  return { trackRef, active, show, onScroll };
}
