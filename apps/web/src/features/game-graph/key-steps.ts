type Place = {
  moveCount: number;
  lastMoveCount: number;
  /** Where the mistakes are, as numbers of moves, first one first. */
  mistakes: number[];
};

/** Where each key goes from a place in the game. */
const KEY_STEPS: Partial<Record<string, (place: Place) => number>> = {
  ArrowLeft: ({ moveCount }) => moveCount - 1,
  ArrowDown: ({ moveCount }) => moveCount - 1,
  ArrowRight: ({ moveCount }) => moveCount + 1,
  ArrowUp: ({ moveCount }) => moveCount + 1,
  Home: () => 0,
  End: ({ lastMoveCount }) => lastMoveCount,
  PageUp: ({ moveCount, mistakes }) =>
    mistakes.findLast((mistake) => mistake < moveCount) ?? moveCount,
  PageDown: ({ moveCount, mistakes }) =>
    mistakes.find((mistake) => mistake > moveCount) ?? moveCount,
};

/** The number of moves a key leads to. Null if the key does nothing here. */
export function stepTo(key: string, place: Place): number | null {
  const target = KEY_STEPS[key]?.(place);
  if (target === undefined) return null;
  return Math.min(Math.max(target, 0), place.lastMoveCount);
}
