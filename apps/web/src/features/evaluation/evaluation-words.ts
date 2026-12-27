import type { Evaluation } from "@checkpoint-chess/chess-core";

const CENTIPAWNS_PER_PAWN = 100;

/** From here on a lead has no decimal, which keeps it short. */
const WHOLE_PAWNS_FROM = 10;

const RESULTS = { white: "1-0", black: "0-1", draw: "½" };
const SIDE_NAMES = { white: "White", black: "Black" };

/** Who is ahead or has won. Null if the position is even or the game a draw. */
export function leadingSide(evaluation: Evaluation): "white" | "black" | null {
  if (evaluation.kind !== "score") return evaluation.winner;
  if (isEven(evaluation.centipawns)) return null;
  return evaluation.centipawns > 0 ? "white" : "black";
}

/**
 * A score that fits in the bar, such as "0.3", "M3" or "1-0". It doesn't say
 * who is ahead, because its place in the bar does.
 */
export function shortScore(evaluation: Evaluation): string {
  switch (evaluation.kind) {
    case "score":
      return formatPawns(evaluation.centipawns);
    case "mate":
      return `M${evaluation.moves}`;
    case "over":
      return RESULTS[evaluation.winner ?? "draw"];
  }
}

/** A score that says who is ahead: "+0.3" for White, "-0.3" for Black. */
export function signedScore(evaluation: Evaluation): string {
  const signs = { white: "+", black: "-" };
  const leader = leadingSide(evaluation);
  return `${leader ? signs[leader] : ""}${shortScore(evaluation)}`;
}

/** The same in a sentence, for screen readers and people new to chess scores. */
export function describeEvaluation(evaluation: Evaluation): string {
  switch (evaluation.kind) {
    case "score": {
      const { centipawns } = evaluation;
      if (isEven(centipawns)) return "The position is even";
      const leader = centipawns > 0 ? SIDE_NAMES.white : SIDE_NAMES.black;
      return `${leader} is ahead by ${formatPawns(centipawns)} pawns`;
    }
    case "mate": {
      const { winner, moves } = evaluation;
      const unit = moves === 1 ? "move" : "moves";
      return `${SIDE_NAMES[winner]} can force checkmate in ${moves} ${unit}`;
    }
    case "over":
      return evaluation.winner
        ? `${SIDE_NAMES[evaluation.winner]} won`
        : "The game is a draw";
  }
}

/** The size of a lead, without saying whose it is. */
function formatPawns(centipawns: number): string {
  const pawns = Math.abs(centipawns) / CENTIPAWNS_PER_PAWN;
  const oneDecimal = pawns.toFixed(1);
  return Number(oneDecimal) < WHOLE_PAWNS_FROM ? oneDecimal : pawns.toFixed(0);
}

/** Whether a lead is too small to show. */
function isEven(centipawns: number): boolean {
  return formatPawns(centipawns) === formatPawns(0);
}
