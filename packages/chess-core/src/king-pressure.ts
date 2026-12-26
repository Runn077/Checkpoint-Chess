import { type Chess, type Color, KING, SQUARES } from "chess.js";

type KingArea = { kingOf: Color; by: Color };

/**
 * How often a side attacks a king's square and the squares around it. For its
 * own king, that means how often it guards them.
 */
export function kingPressure(chess: Chess, { kingOf, by }: KingArea): number {
  const [king] = chess.findPiece({ type: KING, color: kingOf });
  if (!king) return 0;
  return SQUARES.filter((square) => isNextTo(square, king)).reduce(
    (sum, square) => sum + chess.attackers(square, by).length,
    0,
  );
}

/** Also true for the square itself. */
function isNextTo(square: string, other: string): boolean {
  return [0, 1].every(
    (axis) => Math.abs(square.charCodeAt(axis) - other.charCodeAt(axis)) <= 1,
  );
}
