import { type FinishedGame, parsePgn } from "@checkpoint-chess/chess-core";
import type {
  PlayerGame,
  PlayerGamesProblem,
  TimeClass,
} from "@checkpoint-chess/chesscom/player-games";
import { Button } from "@checkpoint-chess/ui/components/button";
import { useState } from "react";
import { useHasGame } from "@/features/board";
import type { DayRange } from "../day-range";
import { gamesLine } from "../games-line";
import type { OlderGames } from "../load-months";
import type { OpeningChoice } from "../openings";
import { playersOf } from "../players-of";
import { usePlayerGamesStore } from "../store";
import { GameRow } from "./game-row";

/** Called with a game whose moves are legal and the side the player had. */
export type OpenGame = (game: FinishedGame, side: PlayerGame["side"]) => void;

type GameListProps = {
  /** The player whose games these are. */
  username: string;
  /** The games of the chosen days, time class and opening, newest first. */
  games: PlayerGame[];
  /** Whether all games of the chosen days are here. */
  restOfRange: OlderGames;
  /** Why some aren't, if loading them failed. */
  problem: PlayerGamesProblem | null;
  /** Null for a player without any games. */
  timeClass: TimeClass | null;
  days: DayRange;
  /** Null for all openings. */
  opening: OpeningChoice | null;
  onShowAllOpenings: () => void;
  hasOtherVariants: boolean;
  onOpen: OpenGame;
};

/** A player's games to pick one from. */
export function GameList({
  username,
  games,
  restOfRange,
  problem,
  timeClass,
  days,
  opening,
  onShowAllOpenings,
  hasOtherVariants,
  onOpen,
}: GameListProps) {
  const [error, setError] = useState<string | null>(null);
  const { shownCount, showMore, loadMissing } = usePlayerGamesStore();
  const hasGame = useHasGame();
  const hasGames = games.length > 0;
  const line = gamesLine({
    count: games.length,
    timeClass,
    days,
    opening,
    rest: restOfRange,
    problem,
  });

  function openGame(playerGame: PlayerGame) {
    const game = parsePgn(playerGame.pgn);
    if (!game.ok) {
      setError(game.error);
      return;
    }
    const players = playersOf(playerGame, username);
    onOpen({ ...game.value, players }, playerGame.side);
  }

  return (
    <section aria-labelledby="games-heading" className="flex flex-col gap-2">
      {/* As tall as the button, so the list stays in place when it shows. */}
      <div className="flex min-h-8 items-center justify-between gap-2 pointer-coarse:min-h-11">
        <h2 id="games-heading" className="font-semibold text-heading text-xl">
          Games
        </h2>
        <div className="flex gap-2">
          {opening && (
            <Button
              variant="secondary"
              size="compact"
              onClick={onShowAllOpenings}
            >
              Show all games
            </Button>
          )}
          {restOfRange === "failed" && (
            <Button variant="secondary" size="compact" onClick={loadMissing}>
              Try again
            </Button>
          )}
        </div>
      </div>
      <p role="status" className="text-muted-foreground text-sm">
        {line}
      </p>
      {hasGames && hasGame && (
        <p className="text-muted-foreground text-sm">
          Opening a game replaces the one on the board.
        </p>
      )}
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
