import { isAiTurn } from "@chess-chat/chess-core";
import { useGameStore } from "@/features/board";
import { playBestMove } from "./play-best-move";
import { useAutoPlayStore } from "./store";

/** Longer than a normal search, so the label shows only when something is slow. */
export const SLOW_MOVE_MS = 2_000;

/** The position the AI should move in, or null if it isn't its turn. */
export function useAiTurnFen(): string | null {
  return useGameStore(({ fen, aiSide }) =>
    isAiTurn(fen, aiSide) ? fen : null,
  );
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
