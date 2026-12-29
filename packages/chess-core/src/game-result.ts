import { Chess, WHITE } from "chess.js";
import type { PlayedMove } from "./apply-move";
import { positionKey } from "./openings/position-key";
import { STARTING_FEN } from "./starting-fen";

/** The game is a draw when a position comes up this often. */
const REPETITIONS_FOR_DRAW = 3;

/** How a finished game ended. The winner is null after a draw. */
export type GameResult =
  | { winner: "white" | "black"; reason: "checkmate" }
  | {
      winner: null;
      reason: "stalemate" | "repetition" | "fiftyMoves" | "tooFewPieces";
    };

/**
 * The result of a game from the starting position, or null while it goes on. It
 * needs all the moves, because a position alone doesn't tell how often it came up.
 */
export function gameResult(
  moves: Pick<PlayedMove, "fenAfter">[],
): GameResult | null {
  const fens = [STARTING_FEN, ...moves.map(({ fenAfter }) => fenAfter)];
  const fen = fens.at(-1) ?? STARTING_FEN;
  const chess = new Chess(fen);
  if (chess.isCheckmate()) {
    // The side to move is the one that got checkmated.
    const winner = chess.turn() === WHITE ? "black" : "white";
    return { winner, reason: "checkmate" };
  }
  if (chess.isStalemate()) return { winner: null, reason: "stalemate" };
  if (chess.isInsufficientMaterial()) {
    return { winner: null, reason: "tooFewPieces" };
  }
  if (chess.isDrawByFiftyMoves()) return { winner: null, reason: "fiftyMoves" };

  const key = positionKey(fen);
  const count = fens.filter((earlier) => positionKey(earlier) === key).length;
  return count >= REPETITIONS_FOR_DRAW
    ? { winner: null, reason: "repetition" }
    : null;
}
