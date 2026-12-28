import { type KnownMove, positionKey } from "@checkpoint-chess/chess-core";
import type { PopularReply } from "@/features/common-mistakes";
import type { MetMistakes } from "./store";

type PickOptions = {
  /** The opening's moves here, most usual first. Empty outside the opening. */
  knownMoves: KnownMove[];
  metMistakes: MetMistakes;
  /** From 0 up to 1. It decides between moves that are all fine to play. */
  chance: number;
};

/**
 * Chooses the opponent's move when it makes common mistakes. A mistake the
 * person hasn't met comes first, the most played one. After that, the mistakes
 * and the opening's moves come up as often as people play them. Null when there
 * is nothing popular to choose from.
 */
export function pickReply(
  replies: PopularReply[],
  { knownMoves, metMistakes, chance }: PickOptions,
): PopularReply | null {
  const newMistake = replies.find(
    ({ isMistake, move }) =>
      isMistake && !metMistakes.has(positionKey(move.fenAfter)),
  );
  if (newMistake) return newMistake;

  const options = replies.filter(
    ({ isMistake, move }) =>
      isMistake || knownMoves.some(({ san }) => san === move.san),
  );
  return pickByShare(options, chance);
}

function pickByShare(
  options: PopularReply[],
  chance: number,
): PopularReply | null {
  const total = options.reduce((sum, { share }) => sum + share, 0);
  let remaining = chance * total;
  for (const option of options) {
    remaining -= option.share;
    if (remaining < 0) return option;
  }
  return options.at(-1) ?? null;
}
