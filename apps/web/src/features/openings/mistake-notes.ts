import {
  applyMove,
  finalEvaluation,
  isWhiteMove,
  type PlayedMove,
  type PositionAnalysis,
  rateMove,
  winChance,
} from "@checkpoint-chess/chess-core";
import { mistakeShare } from "./met-mistakes";
import { betterReplyNote, mistakeNote, punishedNote } from "./mistake-words";
import type { MetMistakes } from "./store";

/** What Stockfish found so far, by position. */
export type Analyses = ReadonlyMap<string, PositionAnalysis>;

/** Points out a common mistake that the opponent just made. */
export function newMistakeNote(
  metMistakes: MetMistakes,
  move: PlayedMove,
): string | null {
  const share = mistakeShare(metMistakes, move);
  return share === null ? null : mistakeNote(move, share);
}

/** Says how well the last move answers the common mistake before it, if any. */
export function verdictNote(
  metMistakes: MetMistakes,
  moves: PlayedMove[],
  analyses: Analyses,
): string | null {
  const [mistake, reply] = moves.slice(-2);
  if (!mistake || !reply || mistakeShare(metMistakes, mistake) === null) {
    return null;
  }

  const beforeMistake = analyses.get(mistake.fenBefore);
  const before = analyses.get(reply.fenBefore);
  const after =
    finalEvaluation(reply.fenAfter) ?? analyses.get(reply.fenAfter)?.evaluation;
  if (!beforeMistake || !before || !after) return null;

  const side = isWhiteMove(reply) ? "white" : "black";
  const chanceAfter = winChance(after, side);
  const rating = rateMove({ move: reply, before, after, isOpeningMove: false });
  return rating === "best" || rating === "good"
    ? punishedNote(reply, {
        from: winChance(beforeMistake.evaluation, side),
        to: chanceAfter,
      })
    : betterReplyNote(reply, {
        best: winChance(before.evaluation, side),
        now: chanceAfter,
      });
}

/** Stockfish's answer to a common mistake, or null while it isn't known. */
export function bestReply(
  { fenAfter }: PlayedMove,
  analyses: Analyses,
): PlayedMove | null {
  const analysis = analyses.get(fenAfter);
  const reply = analysis && applyMove(fenAfter, analysis.bestMove);
  return reply?.ok ? reply.value : null;
}
