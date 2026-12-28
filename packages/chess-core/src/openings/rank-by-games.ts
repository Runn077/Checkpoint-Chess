import type { OpeningGroup } from "./opening-groups";
import type { PlayedCounts } from "./popular-moves";
import { withoutCheckMark } from "./without-check-mark";

/** An opening or a variation with how many games reached it. */
export type RankedGroup = OpeningGroup & { gameCount: number };

/** Looks up the position after some moves. Null if that isn't possible. */
export type LookUpGames = (moves: string[]) => Promise<PlayedCounts | null>;

/** A position on the way through the lines. */
type Step = {
  moves: string[];
  /** The groups with a line that ends here. */
  endsHere: Set<OpeningGroup>;
  /** The groups with a line that goes on from here. */
  goesOn: Set<OpeningGroup>;
  next: Map<string, Step>;
};

type ReachedStep = { step: Step; gameCount: number };

/**
 * Yields the groups from the most played to the least, each as soon as its place
 * is certain. It follows the most played moves first: a position never has more
 * games than the one before it, so nothing found later can come higher.
 *
 * Looking up every line would take hundreds of lookups. This takes about one for
 * each group, so stop asking for more once there are enough. It ends early when
 * a lookup fails.
 */
export async function* rankByGames(
  groups: OpeningGroup[],
  lookUp: LookUpGames,
): AsyncGenerator<RankedGroup, void> {
  const start = sharedStart(createSteps(groups));
  const startGames = await lookUp(start.moves);
  if (!startGames) return;

  const found = new Set<OpeningGroup>();
  const reached: ReachedStep[] = [
    { step: start, gameCount: startGames.gameCount },
  ];
  for (let most = takeMost(reached); most; most = takeMost(reached)) {
    const { step, gameCount } = most;
    for (const group of step.endsHere) {
      if (found.has(group)) continue;
      found.add(group);
      // The way most games take can be longer than the shortest one.
      yield { ...group, moves: step.moves, gameCount };
    }
    if ([...step.goesOn].every((group) => found.has(group))) continue;

    const games = await lookUp(step.moves);
    if (!games) return;
    for (const { san, gameCount } of games.moves) {
      const next = step.next.get(withoutCheckMark(san));
      if (next && gameCount > 0) reached.push({ step: next, gameCount });
    }
  }
}

/** Takes out the step with the most games. */
function takeMost(reached: ReachedStep[]): ReachedStep | undefined {
  reached.sort((a, b) => a.gameCount - b.gameCount);
  return reached.pop();
}

/** Puts all lines in one tree, from the starting position. */
function createSteps(groups: OpeningGroup[]): Step {
  const root = createStep([]);
  for (const group of groups) {
    for (const { moves } of group.lines) {
      let step = root;
      for (const san of moves) {
        step.goesOn.add(group);
        const key = withoutCheckMark(san);
        const next = step.next.get(key) ?? createStep([...step.moves, san]);
        step.next.set(key, next);
        step = next;
      }
      step.endsHere.add(group);
    }
  }
  return root;
}

function createStep(moves: string[]): Step {
  return { moves, endsHere: new Set(), goesOn: new Set(), next: new Map() };
}

/** Skips the moves that all lines share, because they rank nothing. */
function sharedStart(root: Step): Step {
  let step = root;
  while (step.endsHere.size === 0 && step.next.size === 1) {
    const [only] = step.next.values();
    if (!only) break;
    step = only;
  }
  return step;
}
