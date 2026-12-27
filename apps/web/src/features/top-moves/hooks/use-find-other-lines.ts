import { useEffect } from "react";
import { findOtherLines } from "@/features/engine";
import { TOP_MOVE_COUNT } from "../constants";
import { useOtherLinesStore } from "../store";

/**
 * How long the board has to stay on a position first. Longer than one step of
 * holding an arrow key, so going through a game quickly starts no searches.
 */
const SETTLE_MS = 450;

type OtherLinesRequest = {
  fen: string;
  /** Null while the list has to wait, such as for the best move. */
  bestMove: string | null;
};

/** Has Stockfish find the next best moves after the best one. */
export function useFindOtherLines({ fen, bestMove }: OtherLinesRequest) {
  const { addLines, addFailure } = useOtherLinesStore();
  const isSettled = useOtherLinesStore(
    ({ linesByFen, failedFens }) => linesByFen.has(fen) || failedFens.has(fen),
  );

  useEffect(() => {
    if (bestMove === null || isSettled) return;
    const search = new AbortController();
    const timer = setTimeout(async () => {
      const lines = await findOtherLines(fen, {
        bestMove,
        count: TOP_MOVE_COUNT - 1,
        abortSignal: search.signal,
      });
      if (lines.ok) {
        // Worth keeping even if the board has moved on, for coming back.
        addLines(fen, lines.value);
      } else if (!search.signal.aborted) {
        console.error(lines.error);
        addFailure(fen);
      }
    }, SETTLE_MS);
    return () => {
      clearTimeout(timer);
      search.abort();
    };
  }, [fen, bestMove, isSettled, addLines, addFailure]);
}
