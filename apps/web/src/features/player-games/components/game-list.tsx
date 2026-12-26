import { type PlayedMove, parsePgn } from "@checkpoint-chess/chess-core";
import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { Button } from "@checkpoint-chess/ui/components/button";
import { useState } from "react";
import { useHasGame } from "@/features/board";
import type { DayRange } from "../day-range";
import { usePlayerGamesStore } from "../store";
import { GameRow } from "./game-row";

type GameListProps = {
  /** The games of the chosen days, newest first. */
  games: PlayerGame[];
  days: DayRange;
  hasOtherVariants: boolean;
  onOpen: (moves: PlayedMove[], side: PlayerGame["side"]) => void;
};

/** A player's games to pick one from. */
export function GameList({
  games,
  days,
  hasOtherVariants,
  onOpen,
}: GameListProps) {
  const [error, setError] = useState<string | null>(null);
  const { shownCount, showMore } = usePlayerGamesStore();
  const hasGame = useHasGame();
  const hasGames = games.length > 0;

  function openGame({ pgn, side }: PlayerGame) {
    const game = parsePgn(pgn);
    if (game.ok) onOpen(game.value, side);
    else setError(game.error);
  }

  return (
    <section aria-labelledby="games-heading" className="flex flex-col gap-2">
      <h2 id="games-heading" className="font-semibold text-xl">
        Games
      </h2>
      <p role="status" className="text-muted-foreground text-sm">
        {hasGames
          ? `${games.length} in the last ${days} days. Select one to analyze it.`
          : `No games in the last ${days} days.`}
        {hasGames && hasGame && " It replaces the game on the board."}
      </p>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      {hasGames && (
        <ul className="-mx-2">
          {games.slice(0, shownCount).map((game) => (
            <li key={game.id}>
              <GameRow game={game} onSelect={() => openGame(game)} />
            </li>
          ))}
        </ul>
      )}
      {games.length > shownCount && (
        <Button variant="secondary" onClick={showMore} className="self-start">
          Show more
        </Button>
      )}
      <div className="flex flex-col gap-1 text-muted-foreground text-xs">
        {hasOtherVariants && <p>Variants such as Chess960 are left out.</p>}
        <p>A game you just finished can take up to a day to appear.</p>
      </div>
    </section>
  );
}
