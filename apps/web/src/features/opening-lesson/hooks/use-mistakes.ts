import { useEffect, useMemo, useState } from "react";
import type { LineProblem } from "../choose-main-move";
import type { MainLine } from "../find-main-line";
import {
  type CommonMistake,
  findMistakes,
  opponentTurns,
} from "../find-mistakes";
import type { Side } from "../sides";

type Search = {
  mistakes: CommonMistake[];
  /** How many of the opponent's turns were looked at. */
  searchedCount: number;
  problem: LineProblem | null;
};

const SEARCH_START: Search = { mistakes: [], searchedCount: 0, problem: null };

/**
 * The common mistakes in a variation. They come one by one, in the order of the
 * line, while the line itself may still be growing.
 */
export function useMistakes(line: MainLine, side: Side) {
  const [search, setSearch] = useState(SEARCH_START);
  const { mistakes, searchedCount, problem } = search;
  const turns = useMemo(() => opponentTurns(line, side), [line, side]);
  const turn = turns[searchedCount];
  // The turns are new objects when the line grows. The position stays the same,
  // so going by it keeps a running search going.
  const fen = turn?.fen;

  // biome-ignore lint/correctness/useExhaustiveDependencies: fen stands for turn.
  useEffect(() => {
    if (!turn || problem) return;
    const lookup = new AbortController();
    void findMistakes(turn, side, lookup.signal).then((found) => {
      if (lookup.signal.aborted) return;
      setSearch((current) =>
        found.ok
          ? {
              mistakes: [...current.mistakes, ...found.value],
              searchedCount: current.searchedCount + 1,
              problem: null,
            }
          : { ...current, problem: found.problem },
      );
    });
    return () => lookup.abort();
  }, [fen, side, problem]);

  return {
    mistakes,
    problem,
    isSearching: !problem && (line.status === "searching" || Boolean(turn)),
    /** Carries on with the turn that failed. */
    retry: () => setSearch({ ...search, problem: null }),
  };
}
