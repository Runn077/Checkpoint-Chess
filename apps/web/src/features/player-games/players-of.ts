import type { PlayerNames } from "@checkpoint-chess/chess-core";
import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";

/** Who had which side in a player's game. */
export function playersOf(
  { side, opponent }: PlayerGame,
  username: string,
): PlayerNames {
  return side === "white"
    ? { white: username, black: opponent }
    : { white: opponent, black: username };
}
