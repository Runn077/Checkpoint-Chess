import type { PlayedMove } from "@checkpoint-chess/chess-core";
import type { RatingState } from "./rating-looks";
import { type MoveFindings, readMoveRating } from "./read-move-rating";

type CachedRating = { findings: MoveFindings; rating: RatingState };

/** A move leaves by itself once no game has it any more. */
const cache = new WeakMap<PlayedMove, CachedRating>();

/**
 * Rates a move again only when something new is known about it. The list and the
 * graph show the same ratings, and rating a long game takes noticeable time.
 */
export function cachedMoveRating(
  move: PlayedMove,
  findings: MoveFindings,
): RatingState {
  const cached = cache.get(move);
  if (cached && isSame(cached.findings, findings)) return cached.rating;

  const rating = readMoveRating(move, findings);
  cache.set(move, { findings, rating });
  return rating;
}

function isSame(a: MoveFindings, b: MoveFindings): boolean {
  return (
    a.before === b.before &&
    a.after === b.after &&
    a.hasFailed === b.hasFailed &&
    a.openings === b.openings
  );
}
