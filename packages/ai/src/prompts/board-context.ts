import type { AiSide, PositionDescription } from "@chess-chat/chess-core";
import type { BoardState } from "../board-state";
import { describeMoves } from "../move-record";

const NONE = "none";

const AI_SIDE_WORDS: Record<AiSide, string> = {
  white: "White",
  black: "Black",
  both: "both sides",
  none: "neither side",
};

/** Describes the current game to the AI. */
export function boardContext(
  { fen, moves, aiSide, isAiPaused }: BoardState,
  { turn, status, legalMoves }: PositionDescription,
): string {
  return `Current board
FEN: ${fen}
Side to move: ${turn}
You play: ${AI_SIDE_WORDS[aiSide]}${isAiPaused ? " (paused by the user)" : ""}
Status: ${status}
Moves so far: ${describeMoves(moves) || NONE}
Legal moves: ${legalMoves.join(", ") || NONE}`;
}
