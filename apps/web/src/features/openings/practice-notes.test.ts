import {
  applyMove,
  createOpeningBook,
  createOpeningIndex,
  positionKey,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import type { GameMove } from "@/features/board";
import { practiceNotes } from "./practice-notes";

const LINES = [
  { name: "King's Pawn Game", moves: ["e4", "e5"] },
  { name: "Italian Game", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"] },
  {
    name: "Italian Game: Giuoco Piano",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"],
  },
];
const BOOK = createOpeningBook(LINES, "Italian Game");
const { names } = createOpeningIndex(LINES);

function play(moves: string): GameMove[] {
  let fen = STARTING_FEN;
  return moves.split(" ").map((san) => {
    const result = applyMove(fen, san);
    if (!result.ok) throw new Error(result.error);
    fen = result.value.fenAfter;
    return { ...result.value, isAiMove: false };
  });
}

const NO_MISTAKES = { metMistakes: new Map(), analyses: new Map() };

function notesAfter(moves: string, aiSide: "white" | "black" = "black") {
  return practiceNotes({
    book: BOOK,
    names,
    moves: play(moves),
    aiSide,
    ...NO_MISTAKES,
  });
}

/** 5... Nxd5 in the Italian Game, which 6. Nxf7 punishes. */
const MISTAKE_LINE = "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5";

/** The notes when the last move of MISTAKE_LINE was a common mistake. */
function notesAfterMistake(answers: string, whiteLeads: number[]) {
  const moves = play(`${MISTAKE_LINE} ${answers}`.trim());
  const mistakeIndex = MISTAKE_LINE.split(" ").length - 1;
  const mistake = moves[mistakeIndex];
  if (!mistake) throw new Error("The mistake is missing.");
  const fens = moves.slice(mistakeIndex).map(({ fenBefore }) => fenBefore);
  return practiceNotes({
    book: BOOK,
    names,
    moves,
    aiSide: "black",
    metMistakes: new Map([[positionKey(mistake.fenAfter), 0.46]]),
    analyses: new Map(
      fens.map((fen, index) => [
        fen,
        {
          evaluation: { kind: "score", centipawns: whiteLeads[index] ?? 0 },
          bestMove: index === 1 ? "g5f7" : "a2a3",
        },
      ]),
    ),
  }).map(({ text }) => text);
}

describe("practiceNotes", () => {
  it("waits for the answer before it notes a known move", () => {
    expect(notesAfter("e4")).toEqual([]);
  });

  it("notes the move and its answer, without names on the way", () => {
    expect(notesAfter("e4 e5")).toEqual([
      { kind: "action", text: "You played 1. e4, and Black answered 1... e5" },
    ]);
  });

  it("notes a first move that answers nothing", () => {
    expect(notesAfter("e4", "white")).toEqual([
      { kind: "action", text: "White played 1. e4" },
    ]);
  });

  it("names the variation and says when the known moves end", () => {
    const [, reached, finished] = notesAfter("e4 e5 Nf3 Nc6 Bc4 Bc5");
    expect(reached?.text).toContain("Italian Game: Giuoco Piano");
    expect(finished?.text).toContain("3... Bc5 was the last known move");
  });

  it("says once that the game left the opening", () => {
    expect(notesAfter("e4 e5 d4")).toEqual([
      { kind: "text", text: expect.stringContaining("2. Nf3") },
    ]);
    expect(notesAfter("e4 e5 d4 exd4")).toHaveLength(1);
    expect(notesAfter("e4 e5 d4 exd4 c3")).toEqual([]);
  });
});

describe("practiceNotes about common mistakes", () => {
  it("asks for the best reply, and doesn't blame the person for leaving", () => {
    expect(notesAfterMistake("", [0])).toEqual([
      "You played 5. exd5, and Black answered 5... Nxd5",
      "5... Nxd5 is a common mistake: 46% of players make it here. Can you find the best reply?",
    ]);
  });

  it("says how much a good reply gained, once it is answered", () => {
    expect(notesAfterMistake("Nxf7", [0, 120])).toEqual([]);
    expect(notesAfterMistake("Nxf7 Kxf7", [0, 120, 120])).toEqual([
      "You played 6. Nxf7, and Black answered 6... Kxf7",
      "6. Nxf7 punishes the mistake. Your chance to win went from 50% to 61%.",
    ]);
  });

  it("says when there was a better reply, without giving it away", () => {
    const [, verdict] = notesAfterMistake("O-O Be7", [0, 120, -40]);
    expect(verdict).toContain("better reply than 6. O-O");
    expect(verdict).toContain("61%");
    expect(verdict).not.toContain("Nxf7");
  });
});
