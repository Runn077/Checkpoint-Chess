import { LEVEL_SETTINGS, type Level } from "./levels";
import { allowMistakes, pickMove } from "./move-picker";
import { parseBestMove, parseScoredMove } from "./uci";

/**
 * Makes a reader for one search. It collects the scores of all moves, and picks
 * one that fits the level when the search ends. Null for every line before that.
 */
export function createLevelMoveReader(
  level: Level,
  random?: () => number,
): (line: string) => string | null {
  const { searchDepth, mistakeTolerance } = LEVEL_SETTINGS[level];
  const scores = new Map<string, number>();

  return (line) => {
    const scored = parseScoredMove(line);
    // Each depth replaces the scores of the one before.
    if (scored && scored.depth <= searchDepth) {
      scores.set(scored.move, scored.score);
    }

    const bestMove = parseBestMove(line);
    if (bestMove === null) return null;
    const candidates = Array.from(scores, ([move, score]) => ({ move, score }));
    return (
      pickMove(candidates, allowMistakes(mistakeTolerance), random) ?? bestMove
    );
  };
}
