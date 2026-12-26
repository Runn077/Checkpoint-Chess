// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the games to the board.
"use client";

import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useRouter } from "next/navigation";
import { useBoardViewStore } from "@/features/board";
import { PlayerGamesPanel } from "@/features/player-games";
import { BOARD_PATH } from "./paths";
import { reviewGame } from "./review-game";

/** A player's games. The picked one opens on the board, from their side. */
export function PlayerScreen({ username }: { username: string }) {
  const router = useRouter();

  function openOnBoard(moves: PlayedMove[], side: "white" | "black") {
    useBoardViewStore.getState().showFrom(side);
    reviewGame(moves);
    router.push(BOARD_PATH);
  }

  return <PlayerGamesPanel username={username} onOpenGame={openOnBoard} />;
}
