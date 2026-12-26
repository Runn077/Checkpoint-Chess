import type { PlayedMove } from "@checkpoint-chess/chess-core";
import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Input } from "@checkpoint-chess/ui/components/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@checkpoint-chess/ui/components/popover";
import { Search } from "lucide-react";
import { type SubmitEvent, useState } from "react";
import { usePlayerSearch } from "../hooks/use-player-search";
import { useSavedUsername } from "../hooks/use-saved-username";
import { SearchResults } from "./search-results";

const INPUT_LABEL = "Chess.com username";

type PlayerSearchProps = {
  /** Called with the game's legal moves and the side the player had. */
  onOpenGame: (moves: PlayedMove[], side: PlayerGame["side"]) => void;
};

/** A search for a chess.com player, with their newest games under it. */
export function PlayerSearch({ onOpenGame }: PlayerSearchProps) {
  const savedUsername = useSavedUsername();
  // Null until the person types, so the saved username can show.
  const [typed, setTyped] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { state, search } = usePlayerSearch();
  const username = typed ?? savedUsername;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsOpen(true);
    void search(username);
  }

  function handleOpenGame(moves: PlayedMove[], side: PlayerGame["side"]) {
    setIsOpen(false);
    onOpenGame(moves, side);
  }

  return (
    // Only a search opens it. The button would also open it, before the search.
    <Popover open={isOpen} onOpenChange={(open) => !open && setIsOpen(false)}>
      <PopoverAnchor asChild>
        <search className="block w-full">
          <form onSubmit={handleSubmit} className="flex items-center gap-1">
            <Input
              aria-label={INPUT_LABEL}
              placeholder={INPUT_LABEL}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              value={username}
              onChange={(event) => setTyped(event.target.value)}
            />
            <PopoverTrigger asChild>
              <IconButton
                type="submit"
                label="Find games"
                icon={<Search className="size-4" />}
                disabled={username.trim() === ""}
              />
            </PopoverTrigger>
          </form>
        </search>
      </PopoverAnchor>
      <PopoverContent
        align="end"
        aria-label="Chess.com games"
        className="flex w-80 flex-col gap-2"
      >
        <SearchResults
          state={state}
          onOpen={handleOpenGame}
          onRetry={() => void search(username)}
        />
      </PopoverContent>
    </Popover>
  );
}
