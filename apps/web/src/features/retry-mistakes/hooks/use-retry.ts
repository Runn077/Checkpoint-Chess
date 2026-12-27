import { useMemo } from "react";
import { useGameStore } from "@/features/board";
import { type RatingState, useMoveRatings } from "@/features/ratings";
import { readAttempt } from "../read-attempt";
import { useRetryStore } from "../store";

/** The mistake being retried and how that is going. Null without one. */
export function useRetry() {
  const retry = useRetryStore((state) => state.retry);
  const openedGame = useGameStore((state) => state.openedGame);
  const moves = useGameStore((state) => state.moves);

  const position = useMemo(() => {
    if (!retry || retry.game !== openedGame) return null;
    const index = retry.mistakes[retry.current];
    const mistake = index === undefined ? undefined : retry.game[index];
    if (index === undefined || !mistake) return null;
    return { retry, mistake, attempt: readAttempt(moves, retry.game, index) };
  }, [retry, openedGame, moves]);

  const movesToRate = useMemo(() => {
    if (!position) return [];
    const { mistake, attempt } = position;
    return attempt.kind === "tried" ? [mistake, attempt.move] : [mistake];
  }, [position]);
  const [mistakeRating = NOT_RATED, triedRating = NOT_RATED] =
    useMoveRatings(movesToRate);

  return position && { ...position, mistakeRating, triedRating };
}

const NOT_RATED: RatingState = "unrated";
