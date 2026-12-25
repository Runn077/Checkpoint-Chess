import { useGameStore } from "@/features/board";

/**
 * Plays moves from the current position, for both sides. Moves that were taken
 * back are redone instead, so following the same line keeps the later moves.
 */
export function playLine(line: string[]) {
  for (const san of line) {
    const { moves, undoneMoves, goToMove, playMove } = useGameStore.getState();
    if (undoneMoves[0]?.san === san) goToMove(moves.length + 1);
    else if (!playMove(san).ok) return;
  }
}
