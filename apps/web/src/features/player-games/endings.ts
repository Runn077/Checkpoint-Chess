import type {
  GameEnding,
  PlayerGame,
} from "@checkpoint-chess/chesscom/player-games";

export type Outcome = PlayerGame["outcome"];

export type EndingCount = { ending: GameEnding; count: number };

const DECISIVE_ENDINGS: GameEnding[] = [
  "checkmate",
  "resignation",
  "time",
  "abandonment",
];

/**
 * How a game with each outcome can end. Every one is always listed, so the page
 * keeps its height when the numbers arrive.
 */
const ENDINGS: Record<Outcome, GameEnding[]> = {
  won: DECISIVE_ENDINGS,
  drawn: [
    "repetition",
    "agreement",
    "stalemate",
    "insufficient-material",
    "fifty-moves",
    "time",
  ],
  lost: DECISIVE_ENDINGS,
};

/** How many games with an outcome ended each way, always in the same order. */
export function countEndings(
  games: PlayerGame[],
  outcome: Outcome,
): EndingCount[] {
  const counts = new Map<GameEnding, number>(
    ENDINGS[outcome].map((ending) => [ending, 0]),
  );
  for (const game of games) {
    if (game.outcome !== outcome) continue;
    counts.set(game.ending, (counts.get(game.ending) ?? 0) + 1);
  }
  return [...counts].map(([ending, count]) => ({ ending, count }));
}
