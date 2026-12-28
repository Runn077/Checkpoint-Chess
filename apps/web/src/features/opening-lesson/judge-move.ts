import {
  type Evaluation,
  type PlayedMove,
  type PositionAnalysis,
  rateMove,
} from "@checkpoint-chess/chess-core";
import { evaluateLonger } from "@/features/engine";
import { SOUND_RATINGS } from "./constants";

type MoveToJudge = {
  move: PlayedMove;
  before: PositionAnalysis;
  /** What a short search found after the move. */
  after: Evaluation;
};

/** Whether a move is good, and who is ahead after it. */
export type Verdict = { isSound: boolean; after: Evaluation };

/**
 * Decides whether the person's move is good. A short search can be wrong about a
 * strong move by a few percent, so Stockfish looks longer at a close call before
 * the move is turned down.
 */
export async function judgeMove(
  facts: MoveToJudge,
  signal: AbortSignal,
): Promise<Verdict> {
  const { move, after } = facts;
  const verdict = { isSound: isSound(facts), after };
  if (verdict.isSound || !isCloseCall(facts)) return verdict;

  const longer = await evaluateLonger(move.fenAfter, signal);
  if (!longer.ok) {
    if (!signal.aborted) console.error(longer.error);
    return verdict;
  }
  const { evaluation } = longer.value;
  return {
    isSound: isSound({ ...facts, after: evaluation }),
    after: evaluation,
  };
}

function isSound(facts: MoveToJudge): boolean {
  return SOUND_RATINGS.includes(ratingOf(facts));
}

function isCloseCall(facts: MoveToJudge): boolean {
  // A finished game has a certain result, and nothing left to search.
  return facts.after.kind !== "over" && ratingOf(facts) === "inaccuracy";
}

function ratingOf(facts: MoveToJudge) {
  return rateMove({ ...facts, isOpeningMove: false });
}
