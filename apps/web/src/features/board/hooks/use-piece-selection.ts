import { legalTargets, type PlayedMove } from "@checkpoint-chess/chess-core";
import { useState } from "react";
import { useGameStore } from "../store";

type Selection = { square: string; moves: PlayedMove[] };

/** Tracks the selected piece, and plays a move when a legal square is clicked. */
export function usePieceSelection() {
  const fen = useGameStore((state) => state.fen);
  const moves = useGameStore((state) => state.moves);
  const playMove = useGameStore((state) => state.playMove);
  const [selection, setSelection] = useState<Selection | null>(null);

  // The store makes a new list on every change, so any change clears the
  // selection. Comparing positions would bring it back after an undo.
  const selectedSquare = selection?.moves === moves ? selection.square : null;
  const targets = selectedSquare ? legalTargets(fen, selectedSquare) : [];

  /** Selects a piece that can move. Any other square clears the selection. */
  function selectSquare(square: string | null) {
    const canMove = square !== null && legalTargets(fen, square).length > 0;
    setSelection(canMove ? { square, moves } : null);
  }

  function clickSquare(square: string) {
    const isTarget = targets.some((target) => target.square === square);
    if (selectedSquare && isTarget) {
      playMove({ from: selectedSquare, to: square });
      return;
    }
    selectSquare(square === selectedSquare ? null : square);
  }

  return { selectedSquare, targets, selectSquare, clickSquare };
}
