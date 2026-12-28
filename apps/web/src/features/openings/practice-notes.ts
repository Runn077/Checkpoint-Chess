import {
  type AiSide,
  followBook,
  isAiTurn,
  isGameOver,
  nameOpening,
  type OpeningBook,
  type OpeningNames,
} from "@checkpoint-chess/chess-core";
import type { GameMove } from "@/features/board";
import { hasMistake } from "./met-mistakes";
import { type Analyses, newMistakeNote, verdictNote } from "./mistake-notes";
import {
  finishedNote,
  leftNote,
  movesNote,
  reachedNote,
} from "./practice-words";
import type { MetMistakes } from "./store";

/** Something the app says about a move, or a line about what was played. */
export type PracticeNote = { kind: "text" | "action"; text: string };

type PracticeGame = {
  book: OpeningBook;
  /** Null while the openings aren't loaded. */
  names: OpeningNames | null;
  moves: GameMove[];
  aiSide: AiSide;
  /** The common mistakes the opponent made on purpose. */
  metMistakes: MetMistakes;
  analyses: Analyses;
};

/**
 * What the chat says after the newest move. It uses only what the app knows,
 * so it costs no AI request.
 */
export function practiceNotes(game: PracticeGame): PracticeNote[] {
  const { moves, aiSide, metMistakes, analyses } = game;
  const newest = moves.at(-1);
  if (!newest) return [];

  const comment = progressComment(game);
  if (!isAiTurn(newest.fenBefore, aiSide)) {
    // The person's move gets its line and its verdict once it is answered,
    // because Stockfish knows by then how good it was. Checkmate has no answer.
    const verdict = isGameOver(newest.fenAfter)
      ? verdictNote(metMistakes, moves, analyses)
      : null;
    return asTexts([verdict, comment]);
  }

  const previous = moves.at(-2);
  const answered =
    previous && !isAiTurn(previous.fenBefore, aiSide) ? previous : null;
  const reached = reachedOpening(game, answered ? 2 : 1);
  return [
    { kind: "action", text: movesNote(newest, answered) },
    ...asTexts([
      answered && verdictNote(metMistakes, moves.slice(0, -1), analyses),
      reached && reachedNote(reached),
      comment,
      newMistakeNote(metMistakes, newest),
    ]),
  ];
}

/** Says when the newest move leaves the opening or reaches its end. */
function progressComment({
  book,
  moves,
  metMistakes,
}: PracticeGame): string | null {
  const newest = moves.at(-1);
  const progress = followBook(book, moves);
  const before = followBook(book, moves.slice(0, -1));
  if (!newest || progress.status === before.status) return null;
  // Nobody has to play the opening's moves after a mistake.
  if (hasMistake(metMistakes, moves)) return null;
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

function asTexts(comments: (string | null)[]): PracticeNote[] {
  return comments
    .filter((comment) => comment !== null)
    .map((text) => ({ kind: "text", text }));
}
