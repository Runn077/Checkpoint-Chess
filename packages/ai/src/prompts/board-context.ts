import type { PositionDescription } from "@chess-chat/chess-core";
import type { BoardState } from "../board-state";

const NONE = "none";

/** Describes the current game to the AI. */
export function boardContext(
  { fen, moves }: BoardState,
  { turn, status, legalMoves }: PositionDescription,
): string {
  return `Current board
FEN: ${fen}
Side to move: ${turn}
Status: ${status}
Moves so far: ${moves.join(" ") || NONE}
Legal moves: ${legalMoves.join(", ") || NONE}`;
}
