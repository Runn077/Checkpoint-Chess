import type { Result } from "@checkpoint-chess/chess-core";
import { findBestMove } from "./find-best-move";
import { useStrengthStore } from "./strength-store";
import { useStyleStore } from "./style-store";

/** Settles when the engine is free for the next search. */
let lastSearch: Promise<unknown> = Promise.resolve();

/**
 * Asks Stockfish for a move at the chosen strength and style, such as "e2e4". A
 * chat reply and a game on another page can ask at the same time, so the
 * searches wait for each other.
 */
export function chooseMove(
  fen: string,
  abortSignal: AbortSignal,
): Promise<Result<string>> {
  const move = lastSearch.then(() => {
    if (abortSignal.aborted) return { ok: false, error: "Stopped." } as const;
    const { rating, level } = useStrengthStore.getState();
    const { style } = useStyleStore.getState();
    return findBestMove(fen, { rating, level, style, abortSignal });
  });
  // A search that breaks must not hold up the ones after it.
  lastSearch = move.catch(() => {});
  return move;
}
