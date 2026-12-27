import { Chess } from "chess.js";

/** Every legal move except one, all written as squares, such as "e2e4". */
export function otherMoves(fen: string, move: string): string[] {
  return new Chess(fen)
    .moves({ verbose: true })
    .map(({ lan }) => lan)
    .filter((other) => other !== move);
}
