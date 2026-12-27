import { applyMove, type PlayedMove } from "./apply-move";

/**
 * Plays moves one after another, such as the ones an engine expects. It ends
 * before the first move that isn't legal.
 */
export function playMoves(fen: string, moves: string[]): PlayedMove[] {
  const played: PlayedMove[] = [];
  for (const move of moves) {
    const result = applyMove(played.at(-1)?.fenAfter ?? fen, move);
    if (!result.ok) break;
    played.push(result.value);
  }
  return played;
}
