/** A move Stockfish considered, such as "e2e4". */
export type Candidate = {
  move: string;
  /** How good it is for the side to move, in hundredths of a pawn. */
  score: number;
};

/** How likely a move is to be picked, compared with the others. 0 is never. */
export type WeighMove = (candidate: Candidate, bestScore: number) => number;

/**
 * Picks a move at random, where a higher weight means a better chance. The
 * weights decide how it plays. Null if there is nothing to pick from.
 */
export function pickMove(
  candidates: Candidate[],
  weighMove: WeighMove,
  random: () => number = Math.random,
): string | null {
  const bestScore = Math.max(...candidates.map(({ score }) => score));
  const weighted = candidates.map((candidate) => ({
    move: candidate.move,
    weight: weighMove(candidate, bestScore),
  }));
  const totalWeight = weighted.reduce((sum, { weight }) => sum + weight, 0);

  let remaining = random() * totalWeight;
  for (const { move, weight } of weighted) {
    remaining -= weight;
    if (remaining < 0) return move;
  }
  return null;
}

/**
 * Makes small mistakes common and big ones rare. A higher tolerance, in
 * hundredths of a pawn, makes every mistake more likely.
 */
export function allowMistakes(tolerance: number): WeighMove {
  return ({ score }, bestScore) => Math.exp((score - bestScore) / tolerance);
}
