import type {
  PlayerGame,
  PlayerGames,
} from "@checkpoint-chess/chesscom/player-games";
import { gamesWithin } from "../day-range";
import { useDayRange } from "../hooks/use-day-range";
import { useTimeClass } from "../hooks/use-time-class";
import { gamesOf } from "../time-class";
import { DayRangePicker } from "./day-range-picker";
import { GameList, type OpenGame } from "./game-list";
import { PlayerStats } from "./player-stats";
import { TimeClassPicker } from "./time-class-picker";

type FoundGamesProps = {
  found: PlayerGames;
  /** The time that the days count back from. */
  loadedAt: number;
  onOpen: OpenGame;
};

/** A player's loaded games: which ones to look at, their numbers and a list. */
export function FoundGames({ found, loadedAt, onOpen }: FoundGamesProps) {
  const { days, setDays } = useDayRange();
  const { played, timeClass, setTimeClass } = useTimeClass(found.games);
  const games: PlayerGame[] = timeClass ? gamesOf(found.games, timeClass) : [];
  const gamesInRange = gamesWithin(games, days, loadedAt);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {timeClass && (
          <TimeClassPicker
            played={played}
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
          timeClass={timeClass}
          days={days}
        />
      )}
      <GameList
        games={gamesInRange}
        timeClass={timeClass}
        days={days}
        hasOtherVariants={found.hasOtherVariants}
        onOpen={onOpen}
      />
    </>
  );
}
