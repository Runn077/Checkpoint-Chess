import { whiteShare } from "./evaluation";
import { type AnalyzedMove, isWhiteMove, moveLoss } from "./move-loss";

/** From 0 to 100. Null for a side that hasn't moved. */
export type GameAccuracy = { white: number | null; black: number | null };

const PERFECT = 100;

/**
 * How a move's accuracy falls with the chance to win it gave away, in percent.
 * Lichess publishes this curve: https://lichess.org/page/accuracy
 */
const CURVE = { scale: 103.1668, decay: 0.04354, offset: 3.1669 };

/** Added to every move, because the engine's analysis isn't perfect either. */
const ENGINE_DOUBT = 1;

/**
 * How many positions show whether a part of the game was tense: a tenth of the
 * game, within these limits.
 */
const WINDOW_PART = 0.1;
const WINDOW_SIZE = { min: 2, max: 8 };

/** Limits how much more a move in a tense part counts than one in a calm part. */
const WEIGHT = { min: 0.5, max: 12 };

/** Keeps one move with an accuracy of 0 from making the whole game 0. */
const LOWEST_IN_HARMONIC_MEAN = 1;

type WeightedMove = { accuracy: number; weight: number; isWhite: boolean };

/**
 * How close each side came to the engine's play, given the moves of a game in
 * order. It follows the method of Lichess, so the numbers are comparable.
 */
export function gameAccuracy(moves: AnalyzedMove[]): GameAccuracy {
  const weights = tensionWeights(moves);
  const weightedMoves = moves.map((analyzedMove, index) => ({
    accuracy: moveAccuracy(moveLoss(analyzedMove)),
    weight: weights[index] ?? WEIGHT.min,
    isWhite: isWhiteMove(analyzedMove.move),
  }));
  return {
    white: sideAccuracy(weightedMoves.filter(({ isWhite }) => isWhite)),
    black: sideAccuracy(weightedMoves.filter(({ isWhite }) => !isWhite)),
  };
}

function moveAccuracy(loss: number): number {
  const { scale, decay, offset } = CURVE;
  const accuracy =
    scale * Math.exp(-decay * toPercent(loss)) - offset + ENGINE_DOUBT;
  return clamp(accuracy, { min: 0, max: PERFECT });
}

/**
 * The average of two means. The first counts moves in tense parts more, and the
 * second drops quickly with every bad move, so many easy moves can't hide one.
 */
function sideAccuracy(moves: WeightedMove[]): number | null {
  if (moves.length === 0) return null;
  const weightedMean =
    sum(moves.map(({ accuracy, weight }) => accuracy * weight)) /
    sum(moves.map(({ weight }) => weight));
  const harmonicMean =
    moves.length /
    sum(
      moves.map(
        ({ accuracy }) => 1 / Math.max(accuracy, LOWEST_IN_HARMONIC_MEAN),
      ),
    );
  return (weightedMean + harmonicMean) / 2;
}

/** For each move, how much the chance to win swung in the positions around it. */
function tensionWeights(moves: AnalyzedMove[]): number[] {
  const [firstMove] = moves;
  if (!firstMove) return [];
  const chances = [
    firstMove.before.evaluation,
    ...moves.map(({ after }) => after),
  ].map((evaluation) => toPercent(whiteShare(evaluation)));
  const windowSize = clamp(Math.floor(moves.length * WINDOW_PART), WINDOW_SIZE);

  return moves.map((_, index) => {
    // Up to the position after the move. The first moves share one window.
    const end = Math.max(index + 2, windowSize);
    return clamp(spread(chances.slice(end - windowSize, end)), WEIGHT);
  });
}

/** The standard deviation. */
function spread(values: number[]): number {
  const mean = sum(values) / values.length;
  const squares = values.map((value) => (value - mean) ** 2);
  return Math.sqrt(sum(squares) / values.length);
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function clamp(value: number, { min, max }: { min: number; max: number }) {
  return Math.min(Math.max(value, min), max);
}

function toPercent(share: number): number {
  return share * 100;
}
