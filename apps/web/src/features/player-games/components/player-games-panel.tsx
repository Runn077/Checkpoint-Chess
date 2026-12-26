// Next.js: this file runs in the browser because it loads and filters the games.
"use client";

import { usePlayerGames } from "../hooks/use-player-games";
import { FoundGames } from "./found-games";
import type { OpenGame } from "./game-list";
import { LoadProblem } from "./load-problem";

type PlayerGamesPanelProps = {
  username: string;
  onOpenGame: OpenGame;
};

/** A chess.com player with their recent results and games. */
export function PlayerGamesPanel({
  username,
  onOpenGame,
}: PlayerGamesPanelProps) {
  const { state, retry } = usePlayerGames(username);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="wrap-anywhere font-semibold text-2xl">
        {state.status === "found" ? state.found.username : username}
      </h1>
      {state.status === "loading" && (
        <p role="status" className="text-muted-foreground text-sm">
          Loading games
        </p>
      )}
      {state.status === "failed" && (
        <LoadProblem problem={state.problem} onRetry={retry} />
      )}
      {state.status === "found" && (
        <FoundGames
          found={state.found}
          loadedAt={state.loadedAt}
          onOpen={onOpenGame}
        />
      )}
    </div>
  );
}
