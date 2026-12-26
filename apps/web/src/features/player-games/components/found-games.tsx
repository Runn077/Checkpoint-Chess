import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { coversRange, gamesWithin } from "../day-range";
import { useDayRange } from "../hooks/use-day-range";
import { useTimeClass } from "../hooks/use-time-class";
import { olderGamesOf } from "../load-months";
import type { FoundState } from "../store";
import { gamesOf } from "../time-class";
import { DayRangePicker } from "./day-range-picker";
import { GameList, type OpenGame } from "./game-list";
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
  const games: PlayerGame[] = timeClass ? gamesOf(found.games, timeClass) : [];
  const gamesInRange = gamesWithin(games, days, loadedAt);
  const olderGames = olderGamesOf(state);
  const restOfRange = coversRange(found.games, days, loadedAt)
    ? "loaded"
    : olderGames;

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
        <PlayerStats
          games={games}
          gamesInRange={gamesInRange}
          olderGames={olderGames}
          restOfRange={restOfRange}
          timeClass={timeClass}
          days={days}
        />
      )}
      <GameList
        games={gamesInRange}
        restOfRange={restOfRange}
        problem={problem}
        timeClass={timeClass}
        days={days}
        hasOtherVariants={found.hasOtherVariants}
        onOpen={onOpen}
      />
    </>
  );
}
