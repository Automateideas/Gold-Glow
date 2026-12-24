import { cn } from "@/lib/utils";

/** [centre x, width, length] of each run, on a 1440 x 120 canvas. */
const RUNS = [
  [96, 40, 70],
  [250, 64, 104],
  [372, 34, 58],
  [560, 46, 84],
  [668, 30, 50],
  [806, 58, 96],
  [930, 36, 64],
  [1120, 50, 88],
  [1236, 32, 54],
  [1366, 62, 108],
] as const;

const TOP = 14;
const FILLET = 24;

const PATH =
  `M0 0V${TOP}` +
  RUNS.map(([x, w, len]) => {
    const l = x - w / 2;
    const r = x + w / 2;
    return (
      `H${l - FILLET}Q${l} ${TOP} ${l} ${TOP + FILLET}V${len - w / 2}` +
      `A${w / 2} ${w / 2} 0 0 0 ${r} ${len - w / 2}V${TOP + FILLET}Q${r} ${TOP} ${r + FILLET} ${TOP}`
    );
  }).join("") +
  "H1440V0Z";

/** The section above running down into the one below, in the current text colour. Place it at the top of the lower section. */
export function DripEdge({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 1440 120"
      preserveAspectRatio="xMidYMin slice"
      className={cn("pointer-events-none absolute inset-x-0 -top-px h-[max(76px,8.34vw)] w-full", className)}
      style={style}
    >
      <path d={PATH} fill="currentColor" />
    </svg>
  );
}
