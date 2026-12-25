import type { PlayedMove } from "../apply-move";
import type { OpeningNames } from "./opening-index";
import { positionKey } from "./position-key";

/** Names the last known opening a game went through, or null before the first. */
export function nameOpening(
  names: OpeningNames,
  moves: Pick<PlayedMove, "fenAfter">[],
): string | null {
  const lastKnown = moves.findLast(({ fenAfter }) =>
    names.has(positionKey(fenAfter)),
  );
  return lastKnown
    ? (names.get(positionKey(lastKnown.fenAfter)) ?? null)
    : null;
}
