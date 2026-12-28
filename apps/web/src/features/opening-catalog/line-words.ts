/** Keeps a move beside its number when the line wraps. */
const NO_BREAK_SPACE = "\u00a0";

/** Numbers the moves from the start of the game, such as "1. e4 e5 2. Nf3". */
export function lineWords(moves: string[]): string {
  return moves
    .map((san, index) =>
      index % 2 === 0 ? `${index / 2 + 1}.${NO_BREAK_SPACE}${san}` : san,
    )
    .join(" ");
}

/** The side whose move makes it this opening. White moves first. */
export function choosingSide(moves: string[]): "white" | "black" {
  return moves.length % 2 === 1 ? "white" : "black";
}
