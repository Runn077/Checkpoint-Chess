import type { ToolOutcome } from "@checkpoint-chess/ai";
import { useGameStore } from "@/features/board";
import { chooseMove } from "./choose-move";

/** Plays Stockfish's choice for a position, unless the board changes meanwhile. */
export async function playBestMove(
  fen: string,
  abortSignal: AbortSignal,
): Promise<ToolOutcome> {
  const bestMove = await chooseMove(fen, abortSignal);
  if (!bestMove.ok) {
    // Stopping it is not a problem to look into.
    if (!abortSignal.aborted) console.error(bestMove.error);
    return { ok: false, failure: "Stockfish couldn't choose a move." };
  }

  // The board stays usable meanwhile, so the move may no longer fit.
  const game = useGameStore.getState();
  if (game.fen !== fen) {
    return {
      ok: false,
      error: "The board changed while Stockfish was thinking.",
    };
  }
  const played = game.playMove(bestMove.value, { isAiMove: true });
  return played.ok
    ? { ok: true, value: `Played ${played.value.label}` }
    : played;
}
