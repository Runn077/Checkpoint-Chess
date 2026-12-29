import type { GameMove } from "./store";

/** The line on the board, and the lines that are kept beside it. */
export type GameLines = {
  /** The moves that led to the current position. */
  moves: GameMove[];
  /** The moves that come after it in the same line. */
  undoneMoves: GameMove[];
  /** The whole opened game. Null in a game played here. */
  openedGame: GameMove[] | null;
  /** The whole line with the person's own moves, from the first move. */
  branch: GameMove[] | null;
};

/** How many moves two lines have in common from the start. */
export function sharedLength<Played>(moves: Played[], other: Played[]): number {
  // Lines share the same move objects, so comparing those is enough.
  const firstDifference = moves.findIndex((move, i) => move !== other[i]);
  return firstDifference === -1 ? moves.length : firstDifference;
}

/** The kept line in which this move comes next, if there is one. */
export function findLineWith(
  { moves, openedGame, branch }: GameLines,
  nextMove: GameMove,
): GameMove[] | undefined {
  return (
    [openedGame, branch].find(
      (line) => line && continues(line, moves, nextMove),
    ) ?? undefined
  );
}

function continues(line: GameMove[], moves: GameMove[], nextMove: GameMove) {
  return (
    sharedLength(moves, line) === moves.length &&
    line[moves.length]?.san === nextMove.san
  );
}

/**
 * Goes to a place in a line. In a position of the opened game, the game's own
 * moves come next, so going back from a branch leads into the game again.
 */
export function placeInLine(
  line: GameMove[],
  moveCount: number,
  openedGame: GameMove[] | null,
): Pick<GameLines, "moves" | "undoneMoves"> {
  const moves = line.slice(0, moveCount);
  const isInGame =
    openedGame !== null && sharedLength(moves, openedGame) === moves.length;
  return {
    moves,
    undoneMoves: (isInGame ? openedGame : line).slice(moves.length),
  };
}

/** Every move of every line, the ones on the board first. */
export function allMoves({
  moves,
  undoneMoves,
  openedGame,
  branch,
}: GameLines): GameMove[] {
  return [
    ...new Set([
      ...moves,
      ...undoneMoves,
      ...(openedGame ?? []),
      ...(branch ?? []),
    ]),
  ];
}
