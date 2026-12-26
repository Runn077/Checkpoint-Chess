import type { ToolHandlers } from "@checkpoint-chess/ai";
import { describePosition } from "@checkpoint-chess/chess-core";
import { useGameStore } from "@/features/board";
import { playBestMove } from "./play-best-move";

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

    return playBestMove(fen, abortSignal);
  },
} satisfies Partial<ToolHandlers>;
