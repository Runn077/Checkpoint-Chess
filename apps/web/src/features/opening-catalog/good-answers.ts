import type { MoveRating, OpeningGroup } from "@checkpoint-chess/chess-core";

/** The ratings that make an answer worth learning, in the order they show. */
const GOOD_RATINGS: MoveRating[] = ["best", "good"];

/** The good answers, best first. Equally good ones keep their order. */
export function goodAnswers<Answer extends OpeningGroup>(
  answers: Answer[],
  ratings: ReadonlyMap<string, MoveRating>,
): Answer[] {
  return GOOD_RATINGS.flatMap((rating) =>
    answers.filter(({ name }) => ratings.get(name) === rating),
  );
}
