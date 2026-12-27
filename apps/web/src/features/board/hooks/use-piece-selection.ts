import { legalTargets, type PlayedMove } from "@checkpoint-chess/chess-core";
import { useState } from "react";
import { useGameStore } from "../store";

type Selection = { square: string; moves: PlayedMove[] };

type PieceSelectionOptions = {
  /** Runs after a click that neither selects a piece nor plays a move. */
  onSelectNothing?: () => void;
};

/** Tracks the selected piece, and plays a move when a legal square is clicked. */
export function usePieceSelection({ onSelectNothing }: PieceSelectionOptions) {
  const fen = useGameStore((state) => state.fen);
  const moves = useGameStore((state) => state.moves);
  const playMove = useGameStore((state) => state.playMove);
  const [selection, setSelection] = useState<Selection | null>(null);

  // The store makes a new list on every change, so any change clears the
  // selection. Comparing positions would bring it back after an undo.
  const selectedSquare = selection?.moves === moves ? selection.square : null;
  const targets = selectedSquare ? legalTargets(fen, selectedSquare) : [];

  /**
   * Selects a piece that can move. Any other square clears the selection.
   * Returns whether there is a selection now.
   */
  function selectSquare(square: string | null): boolean {
    const canMove = square !== null && legalTargets(fen, square).length > 0;
    setSelection(canMove ? { square, moves } : null);
    return canMove;
  }

  function clickSquare(square: string) {
    const isTarget = targets.some((target) => target.square === square);
    if (selectedSquare && isTarget) {
      playMove({ from: selectedSquare, to: square });
      return;
    }
    const hasSelected = selectSquare(square === selectedSquare ? null : square);
    if (!hasSelected) onSelectNothing?.();
  }

  return { selectedSquare, targets, selectSquare, clickSquare };
}
