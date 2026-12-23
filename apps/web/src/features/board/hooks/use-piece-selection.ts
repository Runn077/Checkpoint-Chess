import { legalTargets } from "@chess-chat/chess-core";
import { useState } from "react";
import { useGameStore } from "../store";

type Selection = { square: string; fen: string };

/** Tracks the selected piece, and plays a move when a legal square is clicked. */
export function usePieceSelection() {
  const fen = useGameStore((state) => state.fen);
  const playMove = useGameStore((state) => state.playMove);
  const [selection, setSelection] = useState<Selection | null>(null);

  // A selection only counts in the position it was made in, so any move clears it.
  const selectedSquare = selection?.fen === fen ? selection.square : null;
  const targets = selectedSquare ? legalTargets(fen, selectedSquare) : [];

  /** Selects a piece that can move. Any other square clears the selection. */
  function selectSquare(square: string | null) {
    const canMove = square !== null && legalTargets(fen, square).length > 0;
    setSelection(canMove ? { square, fen } : null);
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
