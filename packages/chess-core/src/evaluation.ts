import { Chess, WHITE } from "chess.js";

type Side = "white" | "black";

/** Who is ahead in a position. */
export type Evaluation =
  /** In hundredths of a pawn. Above 0 means White is ahead. */
  | { kind: "score"; centipawns: number }
  /** The winner can force checkmate in this many moves. */
  | { kind: "mate"; winner: Side; moves: number }
  /** The game is over. The winner is null after a draw. */
  | { kind: "over"; winner: Side | null };

/** What an engine found out about a position where the game goes on. */
export type PositionAnalysis = {
  evaluation: Evaluation;
  /** The move it would play, such as "e2e4". */
  bestMove: string;
};

/** An engine's score for the side to move, which is negative when it's behind. */
export type EngineScore = { unit: "centipawns" | "mate"; amount: number };

/**
 * How fast a lead fills the bar. Lichess measured it from real games, so the bar
 * shows the chance to win: https://lichess.org/page/accuracy
 */
const WIN_CHANCE_PER_CENTIPAWN = 0.00368208;

/** The result of a finished game. Null while it can go on. */
export function finalEvaluation(fen: string): Evaluation | null {
  const chess = new Chess(fen);
  if (!chess.isGameOver()) return null;
  // The side to move is the one that got checkmated.
  const winner = chess.turn() === WHITE ? "black" : "white";
  return { kind: "over", winner: chess.isCheckmate() ? winner : null };
}

/** Turns an engine's score for the side to move into who is ahead. */
export function evaluationFromScore(
  fen: string,
  { unit, amount }: EngineScore,
): Evaluation {
  const isWhiteTurn = new Chess(fen).turn() === WHITE;
  if (unit === "centipawns") {
    return { kind: "score", centipawns: isWhiteTurn ? amount : -amount };
  }
  const isWhiteWinning = amount > 0 === isWhiteTurn;
  return {
    kind: "mate",
    winner: isWhiteWinning ? "white" : "black",
    moves: Math.abs(amount),
  };
}

/** White's part of an evaluation bar, from 0 to 1. Even is 0.5. */
export function whiteShare(evaluation: Evaluation): number {
  if (evaluation.kind === "score") {
    const { centipawns } = evaluation;
    return 1 / (1 + Math.exp(-WIN_CHANCE_PER_CENTIPAWN * centipawns));
  }
  if (evaluation.winner === null) return 0.5;
  return evaluation.winner === "white" ? 1 : 0;
}
