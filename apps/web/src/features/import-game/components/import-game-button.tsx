import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@checkpoint-chess/ui/components/popover";
import { Import } from "lucide-react";
import { useState } from "react";
import { useHasGame } from "@/features/board";
import { PasteGameForm } from "./paste-game-form";

const LABEL = "Import game";

type ImportGameButtonProps = {
  /** Called with the game's moves, which are all legal. */
  onImport: (moves: PlayedMove[]) => void;
};

/** A button that opens the ways to bring in a game from elsewhere. */
export function ImportGameButton({ onImport }: ImportGameButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const hasGame = useHasGame();

  function handleImport(moves: PlayedMove[]) {
    setIsOpen(false);
    onImport(moves);
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <IconButton label={LABEL} icon={<Import className="size-4" />} />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        aria-label={LABEL}
        className="flex w-80 flex-col gap-4"
      >
        <PasteGameForm onImport={handleImport} />
        {hasGame && (
          <p className="text-muted-foreground text-sm">
            Importing replaces the current game.
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
