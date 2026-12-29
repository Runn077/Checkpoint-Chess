import type { MoveRating, OpeningGroup } from "@checkpoint-chess/chess-core";
import { useEffect, useState } from "react";
import { rateAnswer } from "../rate-answer";

/**
 * Rates the variations that the person can choose, one after another. Keep each
 * variation the same between renders, because a new one starts its rating again.
 */
export function useAnswerRatings(
  answers: OpeningGroup[],
  openingMoves: string[],
) {
  const [ratings, setRatings] = useState<ReadonlyMap<string, MoveRating>>(
    new Map(),
  );
  const [hasFailed, setHasFailed] = useState(false);
  const next = answers.find(({ name }) => !ratings.has(name));

  useEffect(() => {
    if (!next || hasFailed) return;
    const search = new AbortController();
    void rateAnswer(next, openingMoves, search.signal).then((rating) => {
      if (search.signal.aborted) return;
      if (rating) {
        setRatings((known) => new Map(known).set(next.name, rating));
      } else setHasFailed(true);
    });
    return () => search.abort();
  }, [next, hasFailed, openingMoves]);

  return { ratings, hasFailed, retry: () => setHasFailed(false) };
}
