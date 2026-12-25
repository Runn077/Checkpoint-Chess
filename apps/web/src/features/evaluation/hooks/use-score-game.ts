import { isGameOver } from "@chess-chat/chess-core";
import { useEffect } from "react";
import { useGameStore } from "@/features/board";
import { evaluatePosition } from "@/features/engine";
import { useEvaluationStore } from "../store";

/** Has Stockfish score every new position. Use it in one component only. */
export function useScoreGame() {
  const fen = useGameStore((state) => state.fen);
  const hasFailed = useEvaluationStore(({ failedFen }) => failedFen === fen);

  useEffect(() => {
    if (hasFailed || isGameOver(fen)) return;
    const search = new AbortController();
    void evaluatePosition(fen, search.signal).then((result) => {
      // The game has moved on, so this score no longer fits.
      if (search.signal.aborted) return;
      if (result.ok) {
        useEvaluationStore.setState({ evaluation: result.value });
      } else {
        console.error(result.error);
        useEvaluationStore.setState({ evaluation: null, failedFen: fen });
      }
    });
    return () => search.abort();
  }, [fen, hasFailed]);
}
