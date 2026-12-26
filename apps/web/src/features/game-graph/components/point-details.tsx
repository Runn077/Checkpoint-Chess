import { RatingLabel } from "@/features/ratings";
import type { GraphPoint } from "../graph-points";
import { pointWords } from "../point-words";

/** One line about a point. It keeps its height, so nothing below it moves. */
export function PointDetails({ point }: { point: GraphPoint }) {
  const { move, score } = pointWords(point);
  return (
    // The graph itself says the same to screen readers.
    <p aria-hidden="true" className="flex items-center gap-1 text-xs">
      <span className="font-mono">{move}</span>
      <RatingLabel rating={point.rating} />
      <span className="ml-auto truncate text-muted-foreground">{score}</span>
    </p>
  );
}
