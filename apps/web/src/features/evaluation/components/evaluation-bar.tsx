import { type Evaluation, whiteShare } from "@checkpoint-chess/chess-core";
import {
  describeEvaluation,
  leadingSide,
  shortScore,
} from "../evaluation-words";

/** Shown before the first score, as if the position were even. */
const EVEN_SHARE = 0.5;

type EvaluationBarProps = {
  /** Null before the first score. */
  evaluation: Evaluation | null;
  /** The side at the bottom of the board. */
  side: "white" | "black";
};

/**
 * Fills up from White's side of the board as White gets ahead. The score is at
 * the end of the side that leads.
 */
export function EvaluationBar({ evaluation, side }: EvaluationBarProps) {
  const isFlipped = side === "black";
  const share = evaluation ? whiteShare(evaluation) : EVEN_SHARE;
  const description = evaluation ? describeEvaluation(evaluation) : "Analyzing";
  const isBlackAhead =
    evaluation !== null && leadingSide(evaluation) === "black";
  const isScoreAtTop = isBlackAhead !== isFlipped;

  return (
    <div
      role="img"
      aria-label={description}
      title={description}
      className={`relative flex size-full overflow-hidden rounded-sm bg-secondary ${isFlipped ? "flex-col" : "flex-col-reverse"}`}
    >
      <div
        className="bg-foreground transition-[height] duration-200 ease-out motion-reduce:transition-none"
        style={{ height: `${share * 100}%` }}
      />
      {evaluation && (
        <span
          className={`absolute inset-x-0 py-1 text-center font-medium text-xs tabular-nums tracking-tighter ${isScoreAtTop ? "top-0" : "bottom-0"} ${isBlackAhead ? "text-foreground" : "text-background"}`}
        >
          {shortScore(evaluation)}
        </span>
      )}
    </div>
  );
}
