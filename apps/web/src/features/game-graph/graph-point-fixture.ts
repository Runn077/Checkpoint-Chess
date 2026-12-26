import type { GraphPoint } from "./graph-points";

/** A point for tests, which only have to say what matters to them. */
export function graphPoint(changes: Partial<GraphPoint> = {}): GraphPoint {
  return {
    moveCount: 0,
    label: null,
    rating: "unrated",
    evaluation: { kind: "score", centipawns: 0 },
    ...changes,
  };
}
