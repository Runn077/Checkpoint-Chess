import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { create } from "zustand";
import { type GameMove, useGameStore } from "@/features/board";

/** What the person wants an arrow for. */
export type AskedMove = {
  /**
   * The game's moves at that time. The board store makes a new list on every
   * change, so the arrow hides after any change.
   */
  after: GameMove[];
  /** The move in standard notation. Null for the best one, once it is known. */
  san: string | null;
};

type BestMoveStore = { asked: AskedMove | null };

/** The one move the board points out, which is the best one or a chosen one. */
export const useBestMoveStore = create<BestMoveStore>(() => ({ asked: null }));

/** Points out the best move in the position on the board. */
export function showBestMove() {
  showMove(null);
}

/** Points out a move in standard notation, or the best one for null. */
export function showMove(san: string | null) {
  const { moves } = useGameStore.getState();
  useBestMoveStore.setState({ asked: { after: moves, san } });
}

/** Points out a move, or plays it for the person if it is already pointed out. */
export function showOrPlayMove({ san }: PlayedMove, isShown: boolean) {
  if (isShown) useGameStore.getState().playMove(san);
  else showMove(san);
}

export function hideMove() {
  useBestMoveStore.setState({ asked: null });
}
