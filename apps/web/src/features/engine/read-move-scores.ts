import type { Candidate } from "./move-picker";
import { parseBestMove, parseScoredMove } from "./uci";

/** Makes a reader for one search that gives every move's last score at the end. */
export function createMoveScoresReader(): (line: string) => Candidate[] | null {
  const scores = new Map<string, number>();
  return (line) => {
    const scored = parseScoredMove(line);
    if (scored) scores.set(scored.move, scored.score);
    if (parseBestMove(line) === null) return null;
    return Array.from(scores, ([move, score]) => ({ move, score }));
  };
}
