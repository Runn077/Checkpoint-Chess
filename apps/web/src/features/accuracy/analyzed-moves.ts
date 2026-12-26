import {
  type AnalyzedMove,
  finalEvaluation,
  type PlayedMove,
  type PositionAnalysis,
} from "@checkpoint-chess/chess-core";

/**
 * The moves from the start of the game up to the first one Stockfish hasn't
 * analyzed yet. A gap would make the moves around it look worse or better.
 */
export function analyzedMoves(
  moves: PlayedMove[],
  analyses: ReadonlyMap<string, PositionAnalysis>,
): AnalyzedMove[] {
  const analyzed: AnalyzedMove[] = [];
  for (const move of moves) {
    const before = analyses.get(move.fenBefore);
    const after =
      finalEvaluation(move.fenAfter) ?? analyses.get(move.fenAfter)?.evaluation;
    if (!before || !after) break;
    analyzed.push({ move, before, after });
  }
  return analyzed;
}

/**
 * The moves up to the end of the game by the rules. Some games go on after a
 * draw, but Stockfish has nothing to compare those moves with.
 */
export function movesThatCount(moves: PlayedMove[]): PlayedMove[] {
  const end = moves.findIndex(({ fenAfter }) => finalEvaluation(fenAfter));
  return end === -1 ? moves : moves.slice(0, end + 1);
}
