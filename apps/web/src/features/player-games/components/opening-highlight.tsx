import { NO_HIGHLIGHT_WORDS, REST_WORDS } from "../game-words";
import type { OpeningResult } from "../openings";
import { OpeningRow } from "./opening-row";

type OpeningHighlightProps = {
  label: string;
  /** Null if there are too few games to tell. */
  opening: OpeningResult | null;
  /** Whether games are still to come, which can change the opening. */
  isLoading: boolean;
  isSelected: boolean;
  onSelect: (opening: OpeningResult) => void;
};

/** An opening that stands out, such as the player's best one. */
export function OpeningHighlight({
  label,
  opening,
  isLoading,
  isSelected,
  onSelect,
}: OpeningHighlightProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-md border border-border bg-card p-4 text-card-foreground text-sm">
      <h3 className="font-medium text-muted-foreground">{label}</h3>
      {opening && !isLoading ? (
        <div className="-mx-2">
          <OpeningRow
            opening={opening}
            isSelected={isSelected}
            onSelect={() => onSelect(opening)}
          />
        </div>
      ) : (
        // Two lines like the opening, so the page keeps its height.
        <div className="py-2">
          <p>–</p>
          <p className="text-muted-foreground">
            {isLoading ? REST_WORDS.loading : NO_HIGHLIGHT_WORDS}
          </p>
        </div>
      )}
    </div>
  );
}
