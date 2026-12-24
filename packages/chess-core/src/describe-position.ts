import { Chess, WHITE } from "chess.js";
import type { Result } from "./result";

export type GameStatus =
  "in progress" | "check" | "checkmate" | "stalemate" | "draw";

export type PositionDescription = {
  turn: "White" | "Black";
  status: GameStatus;
  /** Every legal move in standard notation. */
  legalMoves: string[];
};

/** Works out the facts of a position, or returns an error if the FEN is invalid. */
export function describePosition(fen: string): Result<PositionDescription> {
  const chess = new Chess();
  try {
    chess.load(fen);
  } catch {
    // chess.js throws on an invalid FEN, which can happen with outside data.
    return { ok: false, error: "The position is not a valid FEN." };
  }
  return {
    ok: true,
    value: {
      turn: chess.turn() === WHITE ? "White" : "Black",
      status: gameStatus(chess),
      legalMoves: chess.moves(),
    },
  };
}

function gameStatus(chess: Chess): GameStatus {
  if (chess.isCheckmate()) return "checkmate";
  if (chess.isStalemate()) return "stalemate";
  if (chess.isDraw()) return "draw";
  if (chess.isCheck()) return "check";
  return "in progress";
}
