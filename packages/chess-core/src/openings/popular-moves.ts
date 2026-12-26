import type { OpeningIndex } from "./opening-index";
import { describeVariation, type Variation, variationsAt } from "./variations";

/** How often moves were played in a position. */
export type PlayedCounts = {
  /** How many games reached the position. */
  gameCount: number;
  moves: { san: string; gameCount: number }[];
};

export type PopularMove = Variation & {
  /** The part of the games that went on with this move, from 0 to 1. */
  share: number;
};

/** A move without a named opening has to be played this often to be listed. */
const MIN_UNNAMED_SHARE = 0.01;

/**
 * The known moves in a position and the other popular ones, most played first.
 * Empty when no game reached the position.
 */
export function popularMoves(
  index: OpeningIndex,
  fen: string,
  { gameCount, moves }: PlayedCounts,
): PopularMove[] {
  if (gameCount === 0) return [];
  const known = variationsAt(index, fen);
  const knownSans = new Set(known.map(({ san }) => san));
  const shares = new Map<string, number>();
  const others: Variation[] = [];

  for (const { san, gameCount: moveCount } of moves) {
    const move = describeVariation(index, fen, { san, lineCount: 0 });
    if (!move) continue;
    const share = moveCount / gameCount;
    shares.set(move.san, share);
    if (!knownSans.has(move.san) && share >= MIN_UNNAMED_SHARE) {
      others.push(move);
    }
  }
  return [...known, ...others]
    .map((move) => ({ ...move, share: shares.get(move.san) ?? 0 }))
    .sort((a, b) => b.share - a.share);
}
