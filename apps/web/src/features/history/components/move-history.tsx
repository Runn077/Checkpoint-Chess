// Next.js: this file runs in the browser because it follows the game.
"use client";

import { moveRows, type NumberedMove } from "@checkpoint-chess/chess-core";
import { type GameMove, useGameStore } from "@/features/board";
import { MoveButton } from "./move-button";

/**
 * The moves of the game, including the ones that were taken back. Selecting one
 * shows the position after it.
 */
export function MoveHistory() {
  const moves = useGameStore((state) => state.moves);
  const undoneMoves = useGameStore((state) => state.undoneMoves);
  const goToMove = useGameStore((state) => state.goToMove);
  const newGameCount = useGameStore((state) => state.newGameCount);
  const rows = moveRows([...moves, ...undoneMoves]);

  if (rows.length === 0) {
    return (
      <p className="p-4 text-muted-foreground">
        Play a move on the board or import a game to start the list of moves.
      </p>
    );
  }

  function renderMove({ move, moveCount }: NumberedMove<GameMove>) {
    return (
      <MoveButton
        move={move}
        isCurrent={moveCount === moves.length}
        isTakenBack={moveCount > moves.length}
        onSelect={() => goToMove(moveCount)}
      />
    );
  }

  return (
    <ol
      // Another game gets its own list, so it starts scrolled to the top.
      key={newGameCount}
      aria-label="Moves"
      className="min-h-0 flex-1 overflow-y-auto px-4 py-2 font-mono text-sm"
    >
      {rows.map(({ number, white, black }) => (
        <li
          key={number}
          className="grid grid-cols-[2.5rem_1fr_1fr] items-center justify-items-start"
        >
          <span className="text-muted-foreground">{number}.</span>
          {renderMove(white)}
          {black && renderMove(black)}
        </li>
      ))}
    </ol>
  );
}
