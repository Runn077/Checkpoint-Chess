import {
  countGames,
  type LookUpGames,
  type OpeningGroup,
  rankByGames,
} from "@checkpoint-chess/chess-core";
import type { Ranking } from "./store";

/** What the page and the script that saves its numbers both rank. */
export const OPENINGS_RANKING = {
  /** These show one by one, before the games of the others are counted. */
  limit: 12,
  isCountingRest: true,
};

type RankOptions = {
  lookUpGames: LookUpGames;
  /** How many to find one after another. Each takes about one lookup. */
  limit: number;
  /** Whether to count the games of the others after that. */
  isCountingRest: boolean;
  signal: AbortSignal;
  /** Gets the ranking again each time it grows. */
  onProgress: (ranking: Ranking) => void;
};

/** Ranks openings or variations by how many Lichess games reached them. */
export async function rankOpenings(
  groups: OpeningGroup[],
  { lookUpGames, limit, isCountingRest, signal, onProgress }: RankOptions,
) {
  let hasFailed = false;

  async function lookUp(moves: string[]) {
    const stats = await lookUpGames(moves);
    hasFailed = stats === null;
    return stats;
  }

  const found: Ranking["found"] = [];
  for await (const group of rankByGames(groups, lookUp)) {
    if (signal.aborted) return;
    found.push(group);
    onProgress({ found: [...found], isComplete: false });
    if (found.length === limit) break;
  }
  if (isCountingRest && !hasFailed) {
    const foundNames = new Set(found.map(({ name }) => name));
    const rest = groups.filter(({ name }) => !foundNames.has(name));
    found.push(...(await countGames(rest, lookUp)));
  }
  if (!signal.aborted) onProgress({ found, isComplete: !hasFailed });
}
