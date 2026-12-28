import type { RatingRange } from "@checkpoint-chess/lichess/move-stats";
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
  /** The players whose games count. Another choice starts a new search. */
  ratings: RatingRange;
  mistakes: CommonMistake[];
  /** How many of the opponent's turns were looked at. */
  searchedCount: number;
  problem: LineProblem | null;
};

function newSearch(ratings: RatingRange): Search {
  return { ratings, mistakes: [], searchedCount: 0, problem: null };
}

/**
 * The mistakes that players of some ratings often make in a variation. They come
 * one by one, in the order of the line, while the line may still be growing.
 */
export function useMistakes(line: MainLine, side: Side, ratings: RatingRange) {
  const [latest, setSearch] = useState(() => newSearch(ratings));
  const search = latest.ratings === ratings ? latest : newSearch(ratings);
  const { mistakes, searchedCount, problem } = search;
  const turns = useMemo(() => opponentTurns(line, side), [line, side]);
  const turn = turns[searchedCount];
  // The turns are new objects when the line grows. The position stays the same,
  // so going by it keeps a running search going.
  const fen = turn?.fen;

  // biome-ignore lint/correctness/useExhaustiveDependencies: fen stands for turn, and the search only changes with the others.
  useEffect(() => {
    if (!turn || problem) return;
    const lookup = new AbortController();
    const { signal } = lookup;
    void findMistakes(turn, { side, ratings, signal }).then((found) => {
      if (signal.aborted) return;
      setSearch(
        found.ok
          ? {
              ratings,
              mistakes: [...mistakes, ...found.value],
              searchedCount: searchedCount + 1,
              problem: null,
            }
          : { ...search, problem: found.problem },
      );
    });
    return () => lookup.abort();
  }, [fen, side, ratings, problem]);

  return {
    mistakes,
    problem,
    isSearching: !problem && (line.status === "searching" || Boolean(turn)),
    /** Carries on with the turn that failed. */
    retry: () => setSearch({ ...search, problem: null }),
  };
}
