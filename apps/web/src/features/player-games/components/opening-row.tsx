import { Button } from "@checkpoint-chess/ui/components/button";
import { openingResultWords } from "../game-words";
import type { OpeningResult } from "../openings";
import { OpeningBoard } from "./opening-board";

type OpeningRowProps = {
  opening: OpeningResult;
  isSelected: boolean;
  onSelect: () => void;
};

/** One opening and how the player does in it. Selecting it lists its games. */
export function OpeningRow({ opening, isSelected, onSelect }: OpeningRowProps) {
  return (
    <Button
      variant="ghost"
      size="compact"
      aria-pressed={isSelected}
      onClick={onSelect}
      className="w-full justify-start gap-3 py-2 text-left"
    >
      <OpeningBoard line={opening.usualLine} side={opening.side} />
      <span className="flex min-w-0 flex-col">
        <span className="line-clamp-2">{opening.name}</span>
        <span className="font-normal text-muted-foreground">
          {openingResultWords(opening)}
        </span>
      </span>
    </Button>
  );
}
