import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { Button } from "@checkpoint-chess/ui/components/button";
import { REST_WORDS } from "../game-words";
import type { OlderGames } from "../load-months";
import type { OpeningRole } from "../opening-role";
import { type OpeningChoice, openingResults } from "../openings";
import { usePlayerGamesStore } from "../store";
import { OpeningList } from "./opening-list";

const ROLES: OpeningRole[] = ["plays", "faces"];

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
  const isLoading = restOfRange === "loading";
  const lists = ROLES.map((role) => ({
    role,
    openings: openingResults(games, role),
  }));
  const hasMore = lists.some(
    ({ openings }) => openings.length > FIRST_OPENINGS,
  );

  function select(selected: OpeningChoice) {
    const isSame =
      choice?.side === selected.side && choice.name === selected.name;
    onChoiceChange(isSame ? null : selected);
  }

  return (
    <section aria-labelledby="openings-heading" className="flex flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between gap-2 pointer-coarse:min-h-11">
        <h2 id="openings-heading" className="font-semibold text-xl">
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
      <p className="text-muted-foreground text-sm">
        {restOfRange === "failed"
          ? `${REST_WORDS.failed}. Select an opening to list its games.`
          : "Select an opening to list its games."}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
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
