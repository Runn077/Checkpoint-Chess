import { parseBestMove, parseScoredLine, type ScoredLine } from "./uci";

/**
 * Makes a reader for a search that compares moves. When it ends, it gives the
 * newest complete list, best move first. The time can run out in the middle of
 * a list, and mixing two lists could repeat a move.
 */
export function createLinesReader(): (line: string) => ScoredLine[] | null {
  let complete: ScoredLine[] = [];
  let current: ScoredLine[] = [];
  return (line) => {
    const scored = parseScoredLine(line);
    if (scored) {
      if (scored.rank === 1) current = [];
      if (scored.rank === current.length + 1) current.push(scored);
      if (current.length >= complete.length) complete = current;
    }
    return parseBestMove(line) === null ? null : complete;
  };
}
