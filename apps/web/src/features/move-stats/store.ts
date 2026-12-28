import { positionKey } from "@checkpoint-chess/chess-core";
import {
  type MoveStats,
  type MoveStatsProblem,
  type MoveStatsResult,
  RATING_GROUPS,
  type RatingGroup,
  type RatingRange,
} from "@checkpoint-chess/lichess/move-stats";
import { create } from "zustand";

type MoveStatsStore = {
  /** The players whose games count. */
  ratingRange: RatingRange;
  /** Every answer so far, by statsKey, so no position is looked up twice. */
  statsByKey: ReadonlyMap<string, MoveStats>;
  /** Why the last lookup failed. Lookups wait until the user tries again. */
  problem: MoveStatsProblem | null;
  /** Each end moves the other one along instead of passing it. */
  setLowest: (lowest: RatingGroup) => void;
  setHighest: (highest: RatingGroup) => void;
  addResult: (key: string, result: MoveStatsResult) => void;
  retry: () => void;
};

const [FIRST_GROUP] = RATING_GROUPS;
const LAST_GROUP = RATING_GROUPS[RATING_GROUPS.length - 1] ?? FIRST_GROUP;

/** Counts the games of all players. */
export const ALL_RATINGS: RatingRange = {
  lowest: FIRST_GROUP,
  highest: LAST_GROUP,
};

export const useMoveStatsStore = create<MoveStatsStore>((set) => ({
  ratingRange: ALL_RATINGS,
  statsByKey: new Map(),
  problem: null,
  setLowest: (lowest) =>
    set(({ ratingRange: { highest } }) => ({
      ratingRange:
        highest < lowest ? { lowest, highest: lowest } : { lowest, highest },
    })),
  setHighest: (highest) =>
    set(({ ratingRange: { lowest } }) => ({
      ratingRange:
        lowest > highest ? { lowest: highest, highest } : { lowest, highest },
    })),
  addResult: (key, result) =>
    set(({ statsByKey }) =>
      result.ok
        ? { statsByKey: new Map(statsByKey).set(key, result.value) }
        : { problem: result.problem },
    ),
  retry: () => set({ problem: null }),
}));

/** The same for equal positions, even if the moves came in another order. */
export function statsKey(fen: string, { lowest, highest }: RatingRange) {
  return `${lowest}-${highest} ${positionKey(fen)}`;
}
