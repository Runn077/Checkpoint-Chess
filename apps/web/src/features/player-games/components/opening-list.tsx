import { OPENING_ROLE_WORDS } from "../game-words";
import type { OpeningRole } from "../opening-role";
import {
  isSameOpening,
  type OpeningChoice,
  type OpeningResult,
  openingText,
} from "../openings";
import { OpeningRow } from "./opening-row";

type OpeningListProps = {
  role: OpeningRole;
  openings: OpeningResult[];
  /** Whether games are still to come, which makes the numbers unknown. */
  isLoading: boolean;
  choice: OpeningChoice | null;
  onSelect: (choice: OpeningChoice) => void;
};

/** The openings the player chooses, or the ones their opponents choose. */
export function OpeningList({
  role,
  openings,
  isLoading,
  choice,
  onSelect,
}: OpeningListProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <h3 className="font-medium text-muted-foreground text-sm">
        {OPENING_ROLE_WORDS[role]}
      </h3>
      {/* As tall as the first openings, so the games below stay in place when
          these load. */}
      <div className="min-h-120">
        {isLoading && (
          <p className="py-2 text-muted-foreground text-sm">Loading</p>
        )}
        {!isLoading && openings.length === 0 && (
          <p className="py-2 text-muted-foreground text-sm">
            None in these games.
          </p>
        )}
        {!isLoading && (
          <ul className="-mx-2">
            {openings.map((opening) => (
              <li key={openingText(opening)}>
                <OpeningRow
                  opening={opening}
                  isSelected={isSameOpening(choice, opening)}
                  onSelect={() => onSelect(opening)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
