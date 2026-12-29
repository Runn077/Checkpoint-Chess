import {
  finalEvaluation,
  MOVE_RATINGS,
  type MoveRating,
  type OpeningGroup,
  type PlayedMove,
  playMoves,
  rateMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { analyzePosition } from "@/features/evaluation";
import { choosingSide } from "./line-words";

/**
 * How good a variation is for the side that chooses it: the rating of its worst
 * move after the opening. Null if Stockfish doesn't answer.
 */
export async function rateAnswer(
  variation: OpeningGroup,
  openingMoves: string[],
  signal: AbortSignal,
): Promise<MoveRating | null> {
  const side = choosingSide(variation.moves);
  const answers = playMoves(STARTING_FEN, variation.moves).filter(
    (_, index) =>
      index >= openingMoves.length &&
      choosingSide(variation.moves.slice(0, index + 1)) === side,
  );
  let worst: MoveRating = "best";
  for (const move of answers) {
    const rating = await rateOne(move, signal);
    if (!rating) return null;
    if (MOVE_RATINGS.indexOf(rating) > MOVE_RATINGS.indexOf(worst)) {
      worst = rating;
    }
  }
  return worst;
}

async function rateOne(
  move: PlayedMove,
  signal: AbortSignal,
): Promise<MoveRating | null> {
  const before = await analyzePosition(move.fenBefore, signal);
  if (!before) return null;
  const after =
    finalEvaluation(move.fenAfter) ??
    (await analyzePosition(move.fenAfter, signal))?.evaluation;
  return after ? rateMove({ move, before, after, isOpeningMove: false }) : null;
}
