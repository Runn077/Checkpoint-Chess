import type {
  PlayerGame,
  TimeClass,
} from "@checkpoint-chess/chesscom/player-games";
import type { DayRange } from "../day-range";
import {
  countWords,
  rateWords,
  ratingChangeWords,
  TIME_CLASS_WORDS,
} from "../game-words";
import {
  countOutcomes,
  MIN_GAMES_FOR_RATE,
  ratingTrend,
  winRate,
} from "../player-stats";
import { StatCard } from "./stat-card";

type PlayerStatsProps = {
  /** All loaded games of the time class, newest first. */
  games: PlayerGame[];
  /** The ones from the chosen days. */
  gamesInRange: PlayerGame[];
  timeClass: TimeClass;
  days: DayRange;
};

/** The player's rating and results in one time class. */
export function PlayerStats({
  games,
  gamesInRange,
  timeClass,
  days,
}: PlayerStatsProps) {
  const rating = ratingTrend(games, gamesInRange);
  const { won, drawn, lost } = countOutcomes(gamesInRange);
  const rate = winRate(gamesInRange);
  const rateAs = (side: PlayerGame["side"]) =>
    rateWords(winRate(gamesInRange.filter((game) => game.side === side)));

  return (
    <dl className="grid gap-2 sm:grid-cols-3">
      <StatCard
        label={`${TIME_CLASS_WORDS[timeClass]} rating`}
        value={rating && String(rating.current)}
        details={[ratingChangeWords(rating, days)]}
      />
      <StatCard
        label="Games"
        value={countWords(gamesInRange.length)}
        details={[
          `${countWords(won)} won`,
          `${countWords(drawn)} drawn`,
          `${countWords(lost)} lost`,
        ]}
      />
      <StatCard
        label="Win rate"
        value={rate === null ? null : rateWords(rate)}
        details={
          rate === null
            ? [`Needs ${MIN_GAMES_FOR_RATE} games`]
            : [`${rateAs("white")} as White`, `${rateAs("black")} as Black`]
        }
      />
    </dl>
  );
}
