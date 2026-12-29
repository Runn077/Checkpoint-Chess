import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { withRest } from "../with-rest";
import { useRanking } from "./use-ranking";

/** Few enough that opening several pages in a row stays under Lichess's limit. */
const COMMON_VARIATIONS = 12;

/** An opening's variations, split into the most played ones and the others. */
export function useCommonVariations(
  openingName: string,
  variations: OpeningGroup[],
) {
  const { found, isLoading, hasProblem } = useRanking(variations, {
    id: openingName,
    limit: COMMON_VARIATIONS,
  });
  const all = withRest(found, variations);
  const commonCount = Math.min(COMMON_VARIATIONS, all.length);
  return {
    // Showing others early would move them around as the lookups go on.
    common: all.slice(0, isLoading ? found.length : commonCount),
    /** How many common ones there are once all of them are found. */
    commonCount,
    /** Empty until the common ones are known. */
    rest: isLoading ? [] : all.slice(commonCount),
    isLoading,
    hasProblem,
  };
}
