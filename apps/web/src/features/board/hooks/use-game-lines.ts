import { useMemo } from "react";
import { sharedLength } from "../lines";
import { type GameMove, useGameStore } from "../store";

type Branch = {
  /** The whole line, from the first move of the game. */
  line: GameMove[];
  /** How many moves of the game it keeps before it leaves. */
  startCount: number;
};

/** The game, the branch beside it, and where the board is in them. */
export function useGameLines() {
  const moves = useGameStore((state) => state.moves);
  const undoneMoves = useGameStore((state) => state.undoneMoves);
  const openedGame = useGameStore((state) => state.openedGame);
  const branchLine = useGameStore((state) => state.branch);

  return useMemo(() => {
    const gameMoves = openedGame ?? [...moves, ...undoneMoves];
    const movesInGame = sharedLength(moves, gameMoves);
    const branch: Branch | null = branchLine && {
      line: branchLine,
      startCount: sharedLength(branchLine, gameMoves),
    };
    return {
      /** The whole game, including taken back moves but never a branch. */
      gameMoves,
      /** How far the board is in the game. On a branch, where it left. */
      movesInGame,
      isOnBranch: moves.length > movesInGame,
      branch,
    };
  }, [moves, undoneMoves, openedGame, branchLine]);
}
