import type { GraphPoint } from "../graph-points";
import { analyzedParts, VIEW_SIZE } from "../graph-shape";

/** White's part is light and Black's dark, like the bar beside the board. */
export function GraphArea({ points }: { points: GraphPoint[] }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      preserveAspectRatio="none"
      className="size-full rounded-sm bg-background"
    >
      {analyzedParts(points).map(({ start, width, whiteArea }) => (
        <g key={start}>
          <rect
            x={start}
            width={width}
            height={VIEW_SIZE}
            className="fill-secondary"
          />
          <path d={whiteArea} className="fill-foreground" />
        </g>
      ))}
      {/* Where the position is even. */}
      <line
        x2={VIEW_SIZE}
        y1={VIEW_SIZE / 2}
        y2={VIEW_SIZE / 2}
        vectorEffect="non-scaling-stroke"
        className="stroke-input"
      />
    </svg>
  );
}
