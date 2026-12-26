import { describeEvaluation } from "@/features/evaluation";
import { ratingLook } from "@/features/ratings";
import type { GraphPoint } from "./graph-points";

/** What the start is called, where other points have their move. */
const START = "Start";

/** A point's move, rating and score, for people to read. */
export function pointWords({ label, rating, evaluation }: GraphPoint) {
  return {
    move: label ?? START,
    rating: ratingLook(rating).name,
    score: evaluation && describeEvaluation(evaluation),
  };
}

/** The same in one line, for screen readers. */
export function describePoint(point: GraphPoint): string {
  const { move, rating, score } = pointWords(point);
  return [move, rating, score].filter((part) => part !== null).join(", ");
}
