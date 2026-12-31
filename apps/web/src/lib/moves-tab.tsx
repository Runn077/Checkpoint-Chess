// Next.js: this file runs in the browser because it follows the game.
"use client";

import { useHasGame } from "@/features/board";
import { GameGraph } from "@/features/game-graph";
import { MoveHistory } from "@/features/history";
import { RatingError } from "@/features/ratings";
import { TopMoves } from "@/features/top-moves";
import { Welcome } from "@/features/welcome";
import { focusBoardSearch } from "./board-search";
import { reviewGame } from "./review-game";
import { TabArea } from "./tab-area";

/** What happened in the game, or ways to start before there is one. */
export function MovesTab() {
  const hasGame = useHasGame();
  if (!hasGame) {
    return (
      <TabArea>
        <Welcome onFindGames={focusBoardSearch} onImport={reviewGame} />
      </TabArea>
    );
  }

  return (
    <TabArea>
      <RatingError />
      <GameGraph />
      <TopMoves />
      {/* On phones this doesn't fit, so then the tab scrolls. */}
      <div className="flex min-h-40 flex-1 flex-col">
        <MoveHistory />
      </div>
    </TabArea>
  );
}
