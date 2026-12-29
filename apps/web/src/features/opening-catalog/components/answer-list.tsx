import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { MoveStatsNote } from "@/features/move-stats";
import { useAnswers } from "../hooks/use-answers";
import { AnswersError } from "./answers-error";
import { VariationCards } from "./variation-cards";
import { VariationSection } from "./variation-section";

/** Holds the place of cards whose number isn't known yet. One full row. */
const EMPTY_CARDS = 3;

type AnswerListProps = {
  opening: OpeningGroup;
  variations: OpeningGroup[];
};

/** Good answers to an opening, and then what the opponent may play in it. */
export function AnswerList({ opening, variations }: AnswerListProps) {
  const {
    side,
    answers,
    replies,
    isLoading,
    isCheckingExtra,
    hasProblem,
    hasFailed,
    retry,
    hasRest,
    isShowingAll,
    setIsShowingAll,
  } = useAnswers(opening, variations);
  const [person, opponent] =
    side === "white" ? ["White", "Black"] : ["Black", "White"];
  const cards = {
    openingName: opening.name,
    openingMoves: opening.moves,
    playRole: "against",
  } as const;
  const isChecking = isLoading || isCheckingExtra;
  const hasNoAnswers = !isChecking && !hasFailed && answers.length === 0;

  return (
    <>
      {hasProblem && (
        <div className="text-sm">
          <MoveStatsNote stats="unavailable" />
        </div>
      )}
      <VariationSection heading={`Ways you can answer as ${person}`}>
        <p role="status" className="text-muted-foreground text-sm">
          {isChecking && "Looking for good answers"}
          {hasNoAnswers && "No good answer here has a name of its own."}
          {!isChecking &&
            answers.length > 0 &&
            "Good replies to this opening, best first. Choose one to learn it."}
        </p>
        {hasFailed && <AnswersError onRetry={retry} />}
        <VariationCards
          {...cards}
          variations={isLoading ? [] : answers}
          emptyCount={isChecking ? EMPTY_CARDS : 0}
        />
      </VariationSection>
      {/* Only after the answers, because their number decides where it goes. */}
      {!isLoading && replies.length > 0 && (
        <VariationSection heading={`What ${opponent} might play`}>
          <p className="text-muted-foreground text-sm">
            Your opponent decides on these. Choose one to learn how to meet it.
          </p>
          <VariationCards {...cards} variations={replies} />
        </VariationSection>
      )}
      {!isLoading && hasRest && (
        <Button
          variant="secondary"
          aria-expanded={isShowingAll}
          onClick={() => setIsShowingAll(!isShowingAll)}
          className="self-start"
        >
          {isShowingAll ? "Show fewer" : "Show less common ones"}
        </Button>
      )}
    </>
  );
}
