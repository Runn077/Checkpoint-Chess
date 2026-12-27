import { isWhiteMove, type PlayedMove } from "@checkpoint-chess/chess-core";
import { describeEvaluation, signedScore } from "@/features/evaluation";
import type { TopMove } from "../read-top-moves";

/** One move with its score and what would likely follow, cut off if too long. */
export function TopMoveRow({ topMove }: { topMove: TopMove }) {
  const { evaluation, move, followUps } = topMove;
  const words = describeEvaluation(evaluation);
  const line = followUps.map(numbered).join(" ");

  return (
    <li title={`${words}. ${move.label} ${line}`} className="flex gap-2">
      <span className="sr-only">{words}</span>
      <span
        aria-hidden="true"
        className="w-12 shrink-0 font-medium tabular-nums"
      >
        {signedScore(evaluation)}
      </span>
      <span className="shrink-0 font-mono">{move.label}</span>
      <span className="min-w-0 truncate font-mono text-muted-foreground">
        {line}
      </span>
    </li>
  );
}

/** Only White's moves need their number, because Black's come right after. */
function numbered(move: PlayedMove): string {
  return isWhiteMove(move) ? move.label : move.san;
}
