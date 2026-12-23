import { Chess, type PieceSymbol, QUEEN } from "chess.js";
import type { Result } from "./result";

export type Move = {
  from: string;
  to: string;
  /** What a pawn becomes on the last rank. A queen if left out. */
  promotion?: Exclude<PieceSymbol, "p" | "k">;
};

/** Plays a move and returns the new position, or an error if it isn't legal. */
export function applyMove(
  fen: string,
  { from, to, promotion = QUEEN }: Move,
): Result<string> {
  const chess = new Chess(fen);
  try {
    // chess.js ignores the promotion unless a pawn reaches the last rank.
    chess.move({ from, to, promotion });
  } catch {
    // chess.js throws on an illegal move, but for us it's an expected case.
    return {
      ok: false,
      error: `${from} to ${to} is not legal in this position.`,
    };
  }
  return { ok: true, value: chess.fen() };
}
