import { useMemo } from "react";
import { allMoves } from "../lines";
import { useGameStore } from "../store";

/** Every move of the game and its branch. */
export function useAllMoves() {
  const moves = useGameStore((state) => state.moves);
  const undoneMoves = useGameStore((state) => state.undoneMoves);
  const openedGame = useGameStore((state) => state.openedGame);
  const branch = useGameStore((state) => state.branch);
  return useMemo(
    () => allMoves({ moves, undoneMoves, openedGame, branch }),
    [moves, undoneMoves, openedGame, branch],
  );
}
