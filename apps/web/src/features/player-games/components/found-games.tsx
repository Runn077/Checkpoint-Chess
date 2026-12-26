import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { useRef } from "react";
import { coversRange, gamesWithin } from "../day-range";
import { useDayRange } from "../hooks/use-day-range";
import { useOpeningChoice } from "../hooks/use-opening-choice";
import { useTimeClass } from "../hooks/use-time-class";
import { olderGamesOf } from "../load-months";
import { gamesWithOpening, type OpeningChoice } from "../openings";
import type { FoundState } from "../store";
import { gamesOf } from "../time-class";
import { DayRangePicker } from "./day-range-picker";
import { GameEndings } from "./game-endings";
import { GameList, type OpenGame } from "./game-list";
import { PlayerOpenings } from "./player-openings";
import { PlayerStats } from "./player-stats";
import { TimeClassPicker } from "./time-class-picker";

type FoundGamesProps = {
  state: FoundState;
  onOpen: OpenGame;
};

/** A player's loaded games: which ones to look at, their numbers and a list. */
export function FoundGames({ state, onOpen }: FoundGamesProps) {
  const { found, problem, loadedAt } = state;
  const { days, setDays } = useDayRange();
  const { options, timeClass, setTimeClass } = useTimeClass(state);
  const { choice, setChoice } = useOpeningChoice();
  const listRef = useRef<HTMLDivElement>(null);
  const games: PlayerGame[] = timeClass ? gamesOf(found.games, timeClass) : [];
  const gamesInRange = gamesWithin(games, days, loadedAt);
  const olderGames = olderGamesOf(state);
  const restOfRange = coversRange(found.games, days, loadedAt)
    ? "loaded"
    : olderGames;

  function chooseOpening(newChoice: OpeningChoice | null) {
    setChoice(newChoice);
    // The list is often below the edge of the screen, where a change to it
    // would go unnoticed.
    if (newChoice) listRef.current?.scrollIntoView();
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {timeClass && (
          <TimeClassPicker
            options={options}
            timeClass={timeClass}
            onTimeClassChange={setTimeClass}
          />
        )}
        <DayRangePicker days={days} onDaysChange={setDays} />
      </div>
      {timeClass && gamesInRange.length > 0 && (
        <>
          <PlayerStats
            games={games}
            gamesInRange={gamesInRange}
            olderGames={olderGames}
            restOfRange={restOfRange}
            timeClass={timeClass}
            days={days}
          />
          <GameEndings games={gamesInRange} restOfRange={restOfRange} />
          <PlayerOpenings
            games={gamesInRange}
            restOfRange={restOfRange}
            choice={choice}
            onChoiceChange={chooseOpening}
          />
        </>
      )}
      <div ref={listRef} className="scroll-mt-4">
        <GameList
          username={found.username}
          games={choice ? gamesWithOpening(gamesInRange, choice) : gamesInRange}
          restOfRange={restOfRange}
          problem={problem}
          timeClass={timeClass}
          days={days}
          opening={choice}
          onShowAllOpenings={() => setChoice(null)}
          hasOtherVariants={found.hasOtherVariants}
          onOpen={onOpen}
        />
      </div>
    </>
  );
}
