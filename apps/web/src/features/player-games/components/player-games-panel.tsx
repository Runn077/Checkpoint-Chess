// Next.js: this file runs in the browser because it loads and filters the games.
"use client";

import type { PlayedMove } from "@checkpoint-chess/chess-core";
import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { gamesWithin } from "../day-range";
import { useDayRange } from "../hooks/use-day-range";
import { usePlayerGames } from "../hooks/use-player-games";
import { DayRangePicker } from "./day-range-picker";
import { GameList } from "./game-list";
import { LoadProblem } from "./load-problem";

type PlayerGamesPanelProps = {
  username: string;
  /** Called with the game's legal moves and the side the player had. */
  onOpenGame: (moves: PlayedMove[], side: PlayerGame["side"]) => void;
};

/** A chess.com player and their recent games, from the chosen days. */
export function PlayerGamesPanel({
  username,
  onOpenGame,
}: PlayerGamesPanelProps) {
  const { state, retry } = usePlayerGames(username);
  const { days, setDays } = useDayRange();
  const found = state.status === "found" ? state.found : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="wrap-anywhere min-w-0 font-semibold text-2xl">
          {found?.username ?? username}
        </h1>
        {found && <DayRangePicker days={days} onDaysChange={setDays} />}
      </div>
      {state.status === "loading" && (
        <p role="status" className="text-muted-foreground text-sm">
          Loading games
        </p>
      )}
      {state.status === "failed" && (
        <LoadProblem problem={state.problem} onRetry={retry} />
      )}
      {state.status === "found" && (
        <GameList
          games={gamesWithin(state.found.games, days, state.loadedAt)}
          days={days}
          hasOtherVariants={state.found.hasOtherVariants}
          onOpen={onOpenGame}
        />
      )}
    </div>
  );
}
