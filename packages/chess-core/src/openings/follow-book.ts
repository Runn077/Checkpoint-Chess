import { applyMove, type PlayedMove } from "../apply-move";
import { STARTING_FEN } from "../starting-fen";
import type { OpeningBook } from "./opening-book";
import { positionKey } from "./position-key";

export type KnownMove = Pick<PlayedMove, "san" | "label">;

/** How a game compares to an opening. Known moves are the most usual first. */
export type BookProgress =
  | { status: "following"; knownMoves: KnownMove[] }
  /** Another move was played where the opening still had known ones. */
  | { status: "left"; playedLabel: string; knownMoves: KnownMove[] }
  /** The known moves ran out. The game may have gone on since. */
  | { status: "finished" };

/** Compares a game from the starting position to an opening. */
export function followBook(
  book: OpeningBook,
  moves: Pick<PlayedMove, "label" | "fenBefore" | "fenAfter">[],
): BookProgress {
  const leftWith = moves.find(
    ({ fenAfter }) => !book.movesByPosition.has(positionKey(fenAfter)),
  );
  const fen = leftWith?.fenBefore ?? moves.at(-1)?.fenAfter ?? STARTING_FEN;
  const knownMoves = knownMovesAt(book, fen);

  if (knownMoves.length === 0) return { status: "finished" };
  return leftWith
    ? { status: "left", playedLabel: leftWith.label, knownMoves }
    : { status: "following", knownMoves };
}

function knownMovesAt(book: OpeningBook, fen: string): KnownMove[] {
  const moves = book.movesByPosition.get(positionKey(fen)) ?? [];
  return moves.flatMap((move) => {
    const result = applyMove(fen, move);
    return result.ok
      ? [{ san: result.value.san, label: result.value.label }]
      : [];
  });
}
