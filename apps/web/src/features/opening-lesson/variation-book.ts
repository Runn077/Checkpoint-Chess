import {
  type PlayedMove,
  playMoves,
  positionKey,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";

/** The moves into a variation, whatever order they are played in. */
export type VariationBook = {
  /** The next move of each position on the way, in standard notation. */
  nextMoves: ReadonlyMap<string, string>;
  /** The positions where the variation is reached. */
  ends: ReadonlySet<string>;
};

/** How a game compares to a variation. */
export type BookStatus =
  | { kind: "following"; nextMove: string }
  /** The game went through the variation, and may have gone on since. */
  | { kind: "reached" }
  /** The move that left the way there. */
  | { kind: "left"; leftWith: PlayedMove | null };

/** Where two ways share a position, the one that comes first goes on. */
export function createVariationBook(ways: string[][]): VariationBook {
  const nextMoves = new Map<string, string>();
  const ends = new Set<string>();
  for (const way of ways) {
    const played = playMoves(STARTING_FEN, way);
    const end = played.at(-1);
    // A way with a mistake in it stops short of the variation.
    if (!end || played.length < way.length) continue;
    for (const { fenBefore, san } of played) {
      const key = positionKey(fenBefore);
      if (!nextMoves.has(key)) nextMoves.set(key, san);
    }
    ends.add(positionKey(end.fenAfter));
  }
  return { nextMoves, ends };
}

/** Compares a game from the starting position to a variation. */
export function bookStatus(
  { nextMoves, ends }: VariationBook,
  played: PlayedMove[],
): BookStatus {
  if (played.some(({ fenAfter }) => ends.has(positionKey(fenAfter)))) {
    return { kind: "reached" };
  }
  const fen = played.at(-1)?.fenAfter ?? STARTING_FEN;
  const nextMove = nextMoves.get(positionKey(fen));
  if (nextMove !== undefined) return { kind: "following", nextMove };

  const leftWith = played.findLast(({ fenBefore }) =>
    nextMoves.has(positionKey(fenBefore)),
  );
  return { kind: "left", leftWith: leftWith ?? null };
}
