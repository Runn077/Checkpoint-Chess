import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";

/** A game for tests, which only have to say what matters to them. */
export function playerGame(changes: Partial<PlayerGame> = {}): PlayerGame {
  return {
    id: "game",
    opponent: "Ben",
    side: "white",
    outcome: "won",
    ending: "resignation",
    opening: "Kings Pawn Opening",
    timeControl: "600",
    timeClass: "rapid",
    isRated: true,
    rating: 1500,
    endedAt: 0,
    pgn: "1. e4 e5 1-0",
    ...changes,
  };
}
