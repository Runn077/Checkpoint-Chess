import {
  legalTargets,
  type Move,
  type PlayedMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { useState } from "react";

type Selection = { square: string; moves: PlayedMove[] };

type PieceSelectionOptions = {
  /** The moves to the position. A new list clears the selection. */
  moves: PlayedMove[];
  canMove: boolean;
  onMove: (move: Move) => void;
  /** Runs after a click that neither selects a piece nor plays a move. */
  onSelectNothing?: () => void;
};

/** Tracks the selected piece, and plays a move when a legal square is clicked. */
export function usePieceSelection({
  moves,
  canMove,
  onMove,
  onSelectNothing,
}: PieceSelectionOptions) {
  const fen = moves.at(-1)?.fenAfter ?? STARTING_FEN;
  const [selection, setSelection] = useState<Selection | null>(null);

  // There is a new list on every change, so any change clears the selection.
  // Comparing positions would bring it back after an undo.
  const selectedSquare = selection?.moves === moves ? selection.square : null;
  const targets = selectedSquare ? legalTargets(fen, selectedSquare) : [];

  /**
   * Selects a piece that can move. Any other square clears the selection.
   * Returns whether there is a selection now.
   */
  function selectSquare(square: string | null): boolean {
    const isMovable =
      canMove && square !== null && legalTargets(fen, square).length > 0;
    setSelection(isMovable ? { square, moves } : null);
    return isMovable;
  }

  function clickSquare(square: string) {
    const isTarget = targets.some((target) => target.square === square);
    if (selectedSquare && isTarget) {
      // The move may not count, and then nothing should stay selected.
      setSelection(null);
      onMove({ from: selectedSquare, to: square });
      return;
    }
    const hasSelected = selectSquare(square === selectedSquare ? null : square);
    if (!hasSelected) onSelectNothing?.();
  }

  return { selectedSquare, targets, selectSquare, clickSquare };
}
