import {
  applyMove,
  type PlayedMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { nextFenToAnalyze } from "./next-fen";

function play(sans: string[]): PlayedMove[] {
  const moves: PlayedMove[] = [];
  for (const san of sans) {
    const move = applyMove(moves.at(-1)?.fenAfter ?? STARTING_FEN, san);
    if (!move.ok) throw new Error(move.error);
    moves.push(move.value);
  }
  return moves;
}

/** The order in which a whole game gets analyzed. */
function analysisOrder(moves: PlayedMove[], undoneMoves: PlayedMove[] = []) {
  const settled = new Set<string>();
  const game = {
    fen: moves.at(-1)?.fenAfter ?? STARTING_FEN,
    moves: [...moves, ...undoneMoves],
  };
  for (;;) {
    const fen = nextFenToAnalyze(game, (known) => settled.has(known));
    if (fen === null) return [...settled];
    settled.add(fen);
  }
}

describe("nextFenToAnalyze", () => {
  it("starts with the board, then catches up on the moves before it", () => {
    const [first, second, third] = play(["e4", "e5", "Nf3"]);
    if (!first || !second || !third) throw new Error("A move is missing.");
    expect(analysisOrder([first, second, third])).toEqual([
      third.fenAfter,
      STARTING_FEN,
      first.fenAfter,
      second.fenAfter,
    ]);
  });

  it("includes the moves that were taken back", () => {
    const [first, second] = play(["e4", "e5"]);
    if (!first || !second) throw new Error("A move is missing.");
    expect(analysisOrder([first], [second])).toContain(second.fenAfter);
  });

  it("leaves out a finished game", () => {
    const moves = play(["f3", "e5", "g4", "Qh4#"]);
    expect(analysisOrder(moves)).not.toContain(moves.at(-1)?.fenAfter);
  });
});
