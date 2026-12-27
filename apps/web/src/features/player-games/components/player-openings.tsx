import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { Button } from "@checkpoint-chess/ui/components/button";
import { HIGHLIGHT_WORDS, REST_WORDS } from "../game-words";
import { useSideFilter } from "../hooks/use-side-filter";
import type { OlderGames } from "../load-months";
import {
  type OpeningHighlights,
  openingHighlights,
} from "../opening-highlights";
import type { OpeningRole } from "../opening-role";
import { isSameOpening, type OpeningChoice, openingResults } from "../openings";
import { usePlayerGamesStore } from "../store";
import { OpeningHighlight } from "./opening-highlight";
import { OpeningList } from "./opening-list";
import { SideFilterPicker } from "./side-filter-picker";

const ROLES: OpeningRole[] = ["plays", "faces"];
const HIGHLIGHTS: (keyof OpeningHighlights)[] = ["best", "worst"];

/** How many openings of each kind show at first. */
const FIRST_OPENINGS = 5;

type PlayerOpeningsProps = {
  /** The games of the chosen days and time class. */
  games: PlayerGame[];
  /** Whether all games of the chosen days are here. */
  restOfRange: OlderGames;
  choice: OpeningChoice | null;
  /** Null goes back to all games. */
  onChoiceChange: (choice: OpeningChoice | null) => void;
};

/** What the player and their opponents choose, and how it goes. */
export function PlayerOpenings({
  games,
  restOfRange,
  choice,
  onChoiceChange,
}: PlayerOpeningsProps) {
  const { hasAllOpenings, toggleAllOpenings } = usePlayerGamesStore();
  const { sideFilter, setSideFilter } = useSideFilter();
  const isLoading = restOfRange === "loading";
  const gamesOfSide =
    sideFilter === "both"
      ? games
      : games.filter(({ side }) => side === sideFilter);
  const lists = ROLES.map((role) => {
    const openings = openingResults(gamesOfSide, role);
    return { role, openings, highlights: openingHighlights(openings) };
  });
  const hasMore = lists.some(
    ({ openings }) => openings.length > FIRST_OPENINGS,
  );

  function select({ side, name }: OpeningChoice) {
    const selected = { side, name };
    onChoiceChange(isSameOpening(choice, selected) ? null : selected);
  }

  return (
    <section aria-labelledby="openings-heading" className="flex flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between gap-2 pointer-coarse:min-h-11">
        <h2
          id="openings-heading"
          className="font-semibold text-heading text-xl"
        >
          Openings
        </h2>
        {!isLoading && hasMore && (
          <Button
            variant="secondary"
            size="compact"
            onClick={toggleAllOpenings}
          >
            {hasAllOpenings ? "Show fewer" : "Show all"}
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          {restOfRange === "failed"
            ? `${REST_WORDS.failed}. Select an opening to list its games.`
            : "Select an opening to list its games."}
        </p>
        <SideFilterPicker
          sideFilter={sideFilter}
          onSideFilterChange={setSideFilter}
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {lists.flatMap(({ role, highlights }) =>
          HIGHLIGHTS.map((highlight) => {
            const opening = highlights?.[highlight] ?? null;
            return (
              <OpeningHighlight
                key={`${role} ${highlight}`}
                label={HIGHLIGHT_WORDS[role][highlight]}
                opening={opening}
                isLoading={isLoading}
                isSelected={opening !== null && isSameOpening(choice, opening)}
                onSelect={select}
              />
            );
          }),
        )}
      </div>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        {lists.map(({ role, openings }) => (
          <OpeningList
            key={role}
            role={role}
            openings={
              hasAllOpenings ? openings : openings.slice(0, FIRST_OPENINGS)
            }
            isLoading={isLoading}
            choice={choice}
            onSelect={select}
          />
        ))}
      </div>
    </section>
  );
}
