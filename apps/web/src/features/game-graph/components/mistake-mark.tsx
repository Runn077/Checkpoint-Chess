import type { KeyRating } from "@/features/ratings";
import { heightOf, placeOf } from "../graph-shape";
import type { KeyMistake } from "../key-mistakes";

/** The shapes differ too, so telling them apart doesn't need color. */
const LOOKS: Record<KeyRating, string> = {
  mistake: "rounded-full bg-rating-mistake",
  blunder: "rotate-45 bg-rating-blunder",
};

type MistakeMarkProps = {
  mistake: KeyMistake;
  lastMoveCount: number;
};

/** A mark on the graph where a mistake was made. */
export function MistakeMark({ mistake, lastMoveCount }: MistakeMarkProps) {
  const { moveCount, rating, evaluation } = mistake;
  if (!evaluation) return null;
  return (
    <div
      className={`absolute size-2 -translate-1/2 ring-2 ring-card ${LOOKS[rating]}`}
      style={{
        left: `${placeOf(moveCount, lastMoveCount) * 100}%`,
        top: `${heightOf(evaluation) * 100}%`,
      }}
    />
  );
}
