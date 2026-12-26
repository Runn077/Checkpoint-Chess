import { type PlayedMove, parsePgn } from "@checkpoint-chess/chess-core";
import type {
  PlayerGame,
  PlayerGames,
} from "@checkpoint-chess/chesscom/player-games";
import { useState } from "react";
import { useHasGame } from "@/features/board";
import { GameRow } from "./game-row";

type GameListProps = {
  username: string;
  found: PlayerGames;
  onOpen: (moves: PlayedMove[], side: PlayerGame["side"]) => void;
};

/** A player's newest games to pick one from. */
export function GameList({ username, found, onOpen }: GameListProps) {
  const [error, setError] = useState<string | null>(null);
  const hasGame = useHasGame();
  const { games, hasOtherVariants } = found;

  function openGame({ pgn, side }: PlayerGame) {
    const game = parsePgn(pgn);
    if (game.ok) onOpen(game.value, side);
    else setError(game.error);
  }

  return (
    <>
      <p role="status" className="break-words font-medium text-sm">
        {games.length > 0
          ? `Recent games of ${username}`
          : `No recent games of ${username} to open.`}
      </p>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      {games.length > 0 && (
        <ul className="-mx-2 max-h-96 overflow-y-auto">
          {games.map((game) => (
            <li key={game.id}>
              <GameRow game={game} onSelect={() => openGame(game)} />
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-col gap-1 text-muted-foreground text-xs">
        {hasGame && games.length > 0 && (
          <p>Opening a game replaces the current one.</p>
        )}
        {hasOtherVariants && <p>Variants such as Chess960 are left out.</p>}
        <p>A game you just finished can take up to a day to appear.</p>
      </div>
    </>
  );
}
