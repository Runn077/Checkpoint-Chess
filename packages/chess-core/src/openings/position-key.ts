/** The parts of a FEN that make a position, without its two move counters. */
const POSITION_FIELDS = 4;

/** The same for equal positions, even if the moves came in another order. */
export function positionKey(fen: string): string {
  return fen.split(" ").slice(0, POSITION_FIELDS).join(" ");
}
