import type { GameResult } from "@checkpoint-chess/chess-core";
import type { Side } from "./sides";

const DRAW_WORDS = {
  stalemate: "Draw by stalemate: the side to move has no legal move.",
  repetition: "Draw, because the same position came up three times.",
  fiftyMoves: "Draw, because nobody took a piece or moved a pawn for 50 moves.",
  tooFewPieces: "Draw, because neither side has enough pieces for checkmate.",
};

/** How a game ended for the person who played a side. */
export function resultWords(result: GameResult, side: Side): string {
  if (result.winner === null) return DRAW_WORDS[result.reason];
  return result.winner === side
    ? "You won by checkmate."
    : "You lost by checkmate.";
}
