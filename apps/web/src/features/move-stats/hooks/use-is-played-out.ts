import { statsKey, useMoveStatsStore } from "../store";

/**
 * Whether no game went on from one of these positions. The positions after it
 * are then as good as new too, so they need no lookup.
 */
export function useIsPlayedOut(fens: string[]): boolean {
  return useMoveStatsStore(({ statsByKey, ratingRange }) =>
    fens.some(
      (fen) => statsByKey.get(statsKey(fen, ratingRange))?.moves.length === 0,
    ),
  );
}
