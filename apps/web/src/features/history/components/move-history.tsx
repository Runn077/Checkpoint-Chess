// Next.js: this file runs in the browser because it follows the game.
"use client";

import { moveRows, type NumberedMove } from "@checkpoint-chess/chess-core";
import { Fragment } from "react";
import { type GameMove, useGameLines, useGameStore } from "@/features/board";
import { BranchMoves } from "./branch-moves";
import { BranchNote } from "./branch-note";
import { MoveButton } from "./move-button";

/**
 * The moves of the game, including the ones that were taken back. A branch
 * shows under the move it replaces. Selecting a move shows the position after it.
 */
export function MoveHistory() {
  const { gameMoves, movesInGame, isOnBranch, branch } = useGameLines();
  const goToMove = useGameStore((state) => state.goToMove);
  const newGameCount = useGameStore((state) => state.newGameCount);
  const rows = moveRows(gameMoves);
  // A branch that plays on after the last move goes under the last row.
  const branchRow =
    branch && (rows[Math.floor(branch.startCount / 2)] ?? rows.at(-1));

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
        isCurrent={!isOnBranch && moveCount === movesInGame}
        isTakenBack={moveCount > movesInGame}
        onSelect={() => goToMove(moveCount, gameMoves)}
      />
    );
  }

  return (
    <>
      <BranchNote />
      <ol
        // Another game gets its own list, so it starts scrolled to the top.
        key={newGameCount}
        aria-label="Moves"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-2 font-mono text-sm"
      >
        {rows.map((row) => (
          <Fragment key={row.number}>
            <li className="grid grid-cols-[2.5rem_1fr_1fr] items-center justify-items-start">
              <span className="text-muted-foreground">{row.number}.</span>
              {renderMove(row.white)}
              {row.black && renderMove(row.black)}
            </li>
            {row === branchRow && (
              <li>
                <BranchMoves />
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </>
  );
}
