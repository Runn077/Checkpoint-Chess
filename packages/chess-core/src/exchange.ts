import {
  type Chess,
  type Move,
  type PieceSymbol,
  SQUARES,
  type Square,
} from "chess.js";

/** What a piece is worth, in pawns. The king comes last, so it captures last. */
export const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
};

/**
 * How many pawns' worth the side to move wins by capturing on a square, when
 * both sides keep taking back there while it pays. 0 if capturing doesn't pay.
 */
export function exchangeGain(chess: Chess, square: Square): number {
  const capture = cheapestCapture(chess, square);
  if (!capture?.captured) return 0;

  chess.move(capture);
  const gain = PIECE_VALUES[capture.captured] - exchangeGain(chess, square);
  chess.undo();
  return Math.max(0, gain);
}

/** The most the side to move wins with one capture, in pawns' worth. */
export function biggestThreat(chess: Chess): number {
  return Math.max(...SQUARES.map((square) => exchangeGain(chess, square)));
}

/** The capture on a square by the least valuable piece that legally can. */
function cheapestCapture(chess: Chess, square: Square): Move | undefined {
  const target = chess.get(square);
  if (!target || target.color === chess.turn()) return undefined;
  // Listing every legal move is slow, so this asks only the pieces in reach.
  return chess
    .attackers(square, chess.turn())
    .flatMap((from) => chess.moves({ square: from, verbose: true }))
    .filter(({ to }) => to === square)
    .sort((a, b) => PIECE_VALUES[a.piece] - PIECE_VALUES[b.piece])[0];
}
