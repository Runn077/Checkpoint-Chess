import type { GameEnding } from "./player-games";

/** What chess.com writes for the loser, or for both players after a draw. */
const ENDINGS: Partial<Record<string, GameEnding>> = {
  checkmated: "checkmate",
  resigned: "resignation",
  timeout: "time",
  // One side ran out of time, but the other had too few pieces to win.
  timevsinsufficient: "time",
  abandoned: "abandonment",
  repetition: "repetition",
  agreed: "agreement",
  stalemate: "stalemate",
  insufficient: "insufficient-material",
  "50move": "fifty-moves",
};

/** Why a game was over, from the result of a player who didn't win. */
export function gameEnding(result: string): GameEnding {
  return ENDINGS[result] ?? "other";
}
