import { Chess, QUEEN } from "chess.js";

export type LegalTarget = {
  square: string;
  /** Includes en passant, where the target square itself is empty. */
  isCapture: boolean;
};

/** Where the piece on a square can legally go. Empty if it can't move. */
export function legalTargets(fen: string, from: string): LegalTarget[] {
  return (
    new Chess(fen)
      .moves({ verbose: true })
      .filter((move) => move.from === from)
      // chess.js lists a promotion once per piece, so keep only the queen.
      .filter(({ promotion }) => !promotion || promotion === QUEEN)
      .map(({ to, captured }) => ({
        square: to,
        isCapture: captured !== undefined,
      }))
  );
}
