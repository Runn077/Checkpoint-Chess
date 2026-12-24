import type { ToolHandlers } from "@chess-chat/ai";
import { describePosition } from "@chess-chat/chess-core";
import { useGameStore } from "@/features/board";
import { findBestMove } from "./find-best-move";

/** What the AI can ask Stockfish to do. */
export const engineToolHandlers = {
  playEngineMove: async ({ side }, { abortSignal }) => {
    const { fen } = useGameStore.getState();
    const position = describePosition(fen);
    if (!position.ok) return position;

    const { turn, status, legalMoves } = position.value;
    if (legalMoves.length === 0) {
      return { ok: false, error: `The game is over: ${status}.` };
    }
    // Also stops Stockfish from moving for the user after their move failed.
    if (turn !== side) {
      return { ok: false, error: `It is ${turn}'s turn, not ${side}'s.` };
    }

    const bestMove = await findBestMove(fen, abortSignal);
    if (!bestMove.ok) {
      // Stopping it is not a problem to look into.
      if (!abortSignal.aborted) console.error(bestMove.error);
      return {
        ok: false,
        failure: "Stockfish couldn't choose a move.",
      };
    }

    // The board stays usable meanwhile, so the move may no longer fit.
    const game = useGameStore.getState();
    if (game.fen !== fen) {
      return {
        ok: false,
        error: "The board changed while Stockfish was thinking.",
      };
    }
    const played = game.playMove(bestMove.value);
    return played.ok
      ? { ok: true, value: `Played ${played.value.label}` }
      : played;
  },
} satisfies Partial<ToolHandlers>;
