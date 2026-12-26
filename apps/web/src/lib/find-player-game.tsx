// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the search to the rest.
"use client";

import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useBoardViewStore } from "@/features/board";
import { PlayerSearch } from "@/features/player-games";
import { reviewGame } from "./review-game";

/** Shows a game's analysis from the side the searched player had. */
function reviewPlayerGame(moves: PlayedMove[], side: "white" | "black") {
  useBoardViewStore.getState().showFrom(side);
  reviewGame(moves);
}

/** The search for a player's games, which opens the picked one. */
export function FindPlayerGame() {
  return <PlayerSearch onOpenGame={reviewPlayerGame} />;
}
