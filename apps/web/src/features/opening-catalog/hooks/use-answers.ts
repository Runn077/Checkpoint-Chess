import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { useState } from "react";
import { goodAnswers } from "../good-answers";
import { choosingSide } from "../line-words";
import { sideToPlay } from "../play-role";
import type { ListedGroup } from "../with-rest";
import { useAnswerRatings } from "./use-answer-ratings";
import { useCommonVariations } from "./use-common-variations";

/**
 * Splits the variations by who chooses them: the person's good answers to the
 * opening, and what the opponent may play.
 */
export function useAnswers(opening: OpeningGroup, variations: OpeningGroup[]) {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const { common, rest, isLoading, hasProblem } = useCommonVariations(
    opening.name,
    variations,
  );
  const side = sideToPlay(opening.moves, "against");
  const isAnswer = ({ moves }: ListedGroup) => choosingSide(moves) === side;
  const extra = isShowingAll ? rest : [];
  const commonAnswers = common.filter(isAnswer);
  const extraAnswers = extra.filter(isAnswer);
  const { ratings, hasFailed, retry } = useAnswerRatings(
    [...commonAnswers, ...extraAnswers],
    opening.moves,
  );
  const isPending = (answers: ListedGroup[]) =>
    !hasFailed && answers.some(({ name }) => !ratings.has(name));
  const isCheckingExtra = isPending(extraAnswers);

  return {
    side,
    // The others come after the common ones, so those stay where they are.
    answers: [
      ...goodAnswers(commonAnswers, ratings),
      ...(isCheckingExtra ? [] : goodAnswers(extraAnswers, ratings)),
    ],
    replies: [...common, ...extra].filter((variation) => !isAnswer(variation)),
    /** Whether the common ones aren't sorted out yet. */
    isLoading: isLoading || isPending(commonAnswers),
    isCheckingExtra,
    hasProblem,
    hasFailed,
    retry,
    hasRest: rest.length > 0,
    isShowingAll,
    setIsShowingAll,
  };
}
