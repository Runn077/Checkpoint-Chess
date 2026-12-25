/** White's and Black's move with the same number. */
export type MoveRow<PlayedMove> = {
  number: number;
  white: NumberedMove<PlayedMove>;
  /** Null until Black has moved. */
  black: NumberedMove<PlayedMove> | null;
};

export type NumberedMove<PlayedMove> = {
  move: PlayedMove;
  /** How many moves have been played once this one is, by both sides. */
  moveCount: number;
};

/** Groups the moves of a game from the starting position into numbered pairs. */
export function moveRows<PlayedMove>(
  moves: PlayedMove[],
): MoveRow<PlayedMove>[] {
  const rows: MoveRow<PlayedMove>[] = [];
  let openRow: MoveRow<PlayedMove> | null = null;
  for (const [index, move] of moves.entries()) {
    const numberedMove = { move, moveCount: index + 1 };
    if (openRow) {
      openRow.black = numberedMove;
      openRow = null;
    } else {
      openRow = { number: rows.length + 1, white: numberedMove, black: null };
      rows.push(openRow);
    }
  }
  return rows;
}
