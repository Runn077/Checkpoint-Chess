import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { useEffect } from "react";
import { lookUpGames, useMoveStatsStore } from "@/features/move-stats";
import { rankOpenings } from "../rank-openings";
import { type Ranking, useOpeningCatalogStore } from "../store";

const NOTHING_FOUND: Ranking = { found: [], isComplete: false };

type RankingOptions = {
  /** Tells this ranking from others, such as the name of the opening. */
  id: string;
  /** How many to find one after another, for showing them early. */
  limit: number;
  /** Whether to count the games of the others too. */
  isCountingRest?: boolean;
};

/**
 * The most played openings or variations. It grows at the end while they are
 * looked up. Keep the groups the same between renders, because new ones start
 * the lookups again.
 */
export function useRanking(
  groups: OpeningGroup[],
  { id, limit, isCountingRest = false }: RankingOptions,
) {
  const hasProblem = useMoveStatsStore((state) => state.problem !== null);
  const setRanking = useOpeningCatalogStore((state) => state.setRanking);
  const ranking =
    useOpeningCatalogStore((state) => state.rankings.get(id)) ?? NOTHING_FOUND;
  const isNeeded = !ranking.isComplete && !hasProblem;

  useEffect(() => {
    if (!isNeeded) return;
    const loading = new AbortController();
    void rankOpenings(groups, {
      lookUpGames: (moves) => lookUpGames(moves, loading.signal),
      limit,
      isCountingRest,
      signal: loading.signal,
      onProgress: (progress) => {
        // After "Try again" it starts over, but what is here can stay.
        const known = useOpeningCatalogStore.getState().rankings.get(id);
        const isBehind = progress.found.length < (known?.found.length ?? 0);
        if (!isBehind) setRanking(id, progress);
      },
    });
    return () => loading.abort();
  }, [isNeeded, groups, limit, isCountingRest, id, setRanking]);

  return { found: ranking.found, isLoading: isNeeded, hasProblem };
}
