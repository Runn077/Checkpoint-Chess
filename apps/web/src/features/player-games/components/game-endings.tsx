import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { countEndings, type Outcome } from "../endings";
import { REST_WORDS } from "../game-words";
import type { OlderGames } from "../load-months";
import { EndingCard } from "./ending-card";

const CARDS: { outcome: Outcome; label: string }[] = [
  { outcome: "won", label: "Won by" },
  { outcome: "drawn", label: "Drawn by" },
  { outcome: "lost", label: "Lost by" },
];

type GameEndingsProps = {
  /** The games of the chosen days and time class. */
  games: PlayerGame[];
  /** Whether all games of the chosen days are here. */
  restOfRange: OlderGames;
};

/** How the player's games end, such as by checkmate or on time. */
export function GameEndings({ games, restOfRange }: GameEndingsProps) {
  const isLoading = restOfRange === "loading";
  return (
    <section aria-labelledby="endings-heading" className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="endings-heading" className="font-semibold text-heading text-xl">
          How games end
        </h2>
        {restOfRange !== "loaded" && (
          <p className="text-muted-foreground text-sm">
            {REST_WORDS[restOfRange]}
          </p>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {CARDS.map(({ outcome, label }) => (
          <EndingCard
            key={outcome}
            label={label}
            endings={countEndings(games, outcome)}
            isLoading={isLoading}
            isPartial={restOfRange === "failed"}
          />
        ))}
      </div>
    </section>
  );
}
