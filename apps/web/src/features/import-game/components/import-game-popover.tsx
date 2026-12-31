import type { FinishedGame } from "@checkpoint-chess/chess-core";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@checkpoint-chess/ui/components/popover";
import { type ComponentProps, type ReactNode, useState } from "react";
import { useHasGame } from "@/features/board";
import { IMPORT_LABEL } from "../constants";
import { PasteGameForm } from "./paste-game-form";

type ImportGamePopoverProps = {
  /** The button that opens it. */
  children: ReactNode;
  /** The side of the button it opens on, if there is room. */
  side: ComponentProps<typeof PopoverContent>["side"];
  /** Called with a game whose moves are all legal. */
  onImport: (game: FinishedGame) => void;
};

/** The ways to bring in a game from elsewhere, opened by any button. */
export function ImportGamePopover({
  children,
  side,
  onImport,
}: ImportGamePopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const hasGame = useHasGame();

  function handleImport(game: FinishedGame) {
    setIsOpen(false);
    onImport(game);
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        side={side}
        aria-label={IMPORT_LABEL}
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
