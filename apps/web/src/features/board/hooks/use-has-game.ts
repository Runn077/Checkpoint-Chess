import { useGameStore } from "../store";

/** Whether any moves would be lost by starting or opening another game. */
export function useHasGame(): boolean {
  return useGameStore(
    ({ moves, undoneMoves }) => moves.length + undoneMoves.length > 0,
  );
}
