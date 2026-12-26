import type { AiSide, PositionDescription } from "@checkpoint-chess/chess-core";
import type { BoardState } from "../board-state";
import { describeMoves } from "../move-record";
import { practiceContext } from "./practice-context";

const NONE = "none";

const AI_SIDE_WORDS: Record<AiSide, string> = {
  white: "White",
  black: "Black",
  both: "both sides",
  none: "neither side",
};

/** Describes the current game to the AI. */
export function boardContext(
  { fen, moves, aiSide, isAiPaused, practice }: BoardState,
  { turn, status, legalMoves }: PositionDescription,
): string {
  const board = `Current board
FEN: ${fen}
Side to move: ${turn}
You play: ${AI_SIDE_WORDS[aiSide]}${isAiPaused ? " (paused by the user)" : ""}
Status: ${status}
Moves so far: ${describeMoves(moves) || NONE}
Legal moves: ${legalMoves.join(", ") || NONE}`;
  return practice ? `${board}\n${practiceContext(practice)}` : board;
}
