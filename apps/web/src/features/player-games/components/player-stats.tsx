import type {
  PlayerGame,
  TimeClass,
} from "@checkpoint-chess/chesscom/player-games";
import type { DayRange } from "../day-range";
import {
  countWords,
  REST_WORDS,
  rateWords,
  ratingChangeWords,
  TIME_CLASS_WORDS,
} from "../game-words";
import type { OlderGames } from "../load-months";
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
  /** Whether the games before the loaded ones are here too. */
  olderGames: OlderGames;
  /** Whether all games of the chosen days are here. */
  restOfRange: OlderGames;
  timeClass: TimeClass;
  days: DayRange;
};

/** The player's rating and results in one time class. */
export function PlayerStats({
  games,
  gamesInRange,
  olderGames,
  restOfRange,
  timeClass,
  days,
}: PlayerStatsProps) {
  const rating = ratingTrend(games, gamesInRange);
  // Without a game before the range, an older month may still have one.
  const restOfTrend = rating?.hasEarlierGame ? restOfRange : olderGames;
  const isLoading = restOfRange === "loading";
  const isPartial = restOfRange === "failed";
  const { won, drawn, lost } = countOutcomes(gamesInRange);
  const rate = winRate(gamesInRange);
  const rateAs = (side: PlayerGame["side"]) =>
    rateWords(winRate(gamesInRange.filter((game) => game.side === side)));

  function rateDetails() {
    if (isLoading) return [REST_WORDS.loading];
    if (rate === null) return [`Needs ${MIN_GAMES_FOR_RATE} games`];
    return [`${rateAs("white")} as White`, `${rateAs("black")} as Black`];
  }

  return (
    <dl className="grid gap-2 sm:grid-cols-3">
      <StatCard
        label={`${TIME_CLASS_WORDS[timeClass]} rating`}
        value={rating && String(rating.current)}
        details={[
          restOfTrend === "loaded"
            ? ratingChangeWords(rating, days)
            : REST_WORDS[restOfTrend],
        ]}
      />
      <StatCard
        label="Games"
        value={isLoading ? null : countWords(gamesInRange.length)}
        details={
          isLoading
            ? [REST_WORDS.loading]
            : [
                `${countWords(won)} won`,
                `${countWords(drawn)} drawn`,
                `${countWords(lost)} lost`,
              ]
        }
        isPartial={isPartial}
      />
      <StatCard
        label="Win rate"
        value={isLoading || rate === null ? null : rateWords(rate)}
        details={rateDetails()}
        isPartial={isPartial}
      />
    </dl>
  );
}
