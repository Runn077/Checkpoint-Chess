import { isWhiteMove, type PlayedMove } from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { showOrPlayMove } from "@/features/best-move";
import { describeEvaluation, signedScore } from "@/features/evaluation";
import type { TopMove } from "../read-top-moves";

type TopMoveRowProps = {
  topMove: TopMove;
  /** Whether the board points out this move. */
  isShown: boolean;
  /** Runs after the move was played. */
  onPlay: () => void;
};

/**
 * One move with its score and what would likely follow, cut off if too long.
 * Selecting it points out the move on the board, and then plays it.
 */
export function TopMoveRow({ topMove, isShown, onPlay }: TopMoveRowProps) {
  const { evaluation, move, followUps } = topMove;
  const words = describeEvaluation(evaluation);
  const line = followUps.map(numbered).join(" ");
  const action = isShown ? "Play" : "Show";

  function handleClick() {
    showOrPlayMove(move, isShown);
    if (isShown) onPlay();
  }

  return (
    <li>
      <Button
        variant="ghost"
        size="compact"
        aria-pressed={isShown}
        aria-label={`${action} ${move.label}. ${words}`}
        title={`${action} ${move.label} ${line}. ${words}`}
        onClick={handleClick}
        className="w-full justify-start gap-2"
      >
        <span className="w-12 shrink-0 text-left tabular-nums">
          {signedScore(evaluation)}
        </span>
        <span className="shrink-0 font-mono font-normal">{move.label}</span>
        <span className="min-w-0 truncate font-mono font-normal text-muted-foreground">
          {line}
        </span>
      </Button>
    </li>
  );
}

/** Only White's moves need their number, because Black's come right after. */
function numbered(move: PlayedMove): string {
  return isWhiteMove(move) ? move.label : move.san;
}
