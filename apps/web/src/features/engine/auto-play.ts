import { isAiTurn } from "@chess-chat/chess-core";
import { activeAiSide, useGameStore } from "@/features/board";
import { playBestMove } from "./play-best-move";
import { useAutoPlayStore } from "./store";

/** Longer than a normal search, so the label shows only when something is slow. */
export const SLOW_MOVE_MS = 2_000;

/**
 * The position Stockfish should move in, because it's the AI's turn or the
 * person asked for the next move. Null if it has nothing to do.
 */
export function useFenToPlay(): string | null {
  const requestedAfter = useAutoPlayStore((state) => state.requestedAfter);
  return useGameStore((game) =>
    game.moves === requestedAfter || isAiTurn(game.fen, activeAiSide(game))
      ? game.fen
      : null,
  );
}

/** Has Stockfish play one move for the side to move. */
export function requestNextMove() {
  const { moves } = useGameStore.getState();
  useAutoPlayStore.setState({ requestedAfter: moves, failedFen: null });
}

/** Stops Stockfish, including a move the person asked for, or resumes the AI. */
export function setIsPaused(isPaused: boolean) {
  useGameStore.getState().setIsAiPaused(isPaused);
  useAutoPlayStore.setState({ requestedAfter: null });
}

/** Plays one move for the AI. Returns a function that cancels it. */
export function startAutoMove(fen: string): () => void {
  const search = new AbortController();
  const slowTimer = setTimeout(
    () => useAutoPlayStore.setState({ isSlow: true }),
    SLOW_MOVE_MS,
  );

  function settle() {
    clearTimeout(slowTimer);
    useAutoPlayStore.setState({ isSlow: false });
  }

  void playBestMove(fen, search.signal).then((outcome) => {
    // A canceled search has already settled, and a new one may be running.
    if (search.signal.aborted) return;
    settle();
    if ("failure" in outcome) useAutoPlayStore.setState({ failedFen: fen });
  });

  return () => {
    search.abort();
    settle();
  };
}
