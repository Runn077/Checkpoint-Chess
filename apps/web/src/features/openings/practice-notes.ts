import {
  followBook,
  isAiTurn,
  nameOpening,
  type OpeningBook,
  type OpeningNames,
} from "@checkpoint-chess/chess-core";
import type { GameMove } from "@/features/board";
import {
  finishedNote,
  leftNote,
  movesNote,
  reachedNote,
} from "./practice-words";

/** Something the app says about a move, or a line about what was played. */
export type PracticeNote = { kind: "text" | "action"; text: string };

type PracticeGame = {
  book: OpeningBook;
  /** Null while the openings aren't loaded. */
  names: OpeningNames | null;
  moves: GameMove[];
  aiSide: Parameters<typeof isAiTurn>[1];
};

/**
 * What the chat says after the newest move. It uses only what the app knows,
 * so it costs no AI request.
 */
export function practiceNotes(game: PracticeGame): PracticeNote[] {
  const { moves, aiSide } = game;
  const newest = moves.at(-1);
  if (!newest) return [];

  const comment = progressComment(game);
  const comments = comment ? [comment] : [];
  // The person's move gets its line once it is answered.
  if (!isAiTurn(newest.fenBefore, aiSide)) return comments.map(asText);

  const previous = moves.at(-2);
  const answered =
    previous && !isAiTurn(previous.fenBefore, aiSide) ? previous : null;
  const reached = reachedOpening(game, answered ? 2 : 1);
  return [
    { kind: "action", text: movesNote(newest, answered) },
    ...(reached ? [reachedNote(reached)] : []).concat(comments).map(asText),
  ];
}

/** Says when the newest move leaves the opening or reaches its end. */
function progressComment({ book, moves }: PracticeGame): string | null {
  const newest = moves.at(-1);
  const progress = followBook(book, moves);
  const before = followBook(book, moves.slice(0, -1));
  if (!newest || progress.status === before.status) return null;
  switch (progress.status) {
    case "following":
      return null;
    case "left":
      return leftNote(book.name, progress);
    case "finished":
      return finishedNote(newest);
  }
}

/** The opening or variation that the newest moves led to, if it is a new one. */
function reachedOpening(
  { book, names, moves }: PracticeGame,
  newMoveCount: number,
): string | null {
  if (!names || followBook(book, moves).status === "left") return null;
  const name = nameOpening(names, moves);
  const nameBefore = nameOpening(names, moves.slice(0, -newMoveCount));
  // Names on the way there, such as King's Pawn Game, would only distract.
  return name !== nameBefore && name?.startsWith(book.name) ? name : null;
}

function asText(text: string): PracticeNote {
  return { kind: "text", text };
}
