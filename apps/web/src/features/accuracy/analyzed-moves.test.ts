import {
  applyMove,
  type PlayedMove,
  type PositionAnalysis,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { analyzedMoves, movesThatCount } from "./analyzed-moves";

const ANALYSIS: PositionAnalysis = {
  evaluation: { kind: "score", centipawns: 0 },
  bestMove: "e2e4",
};

function play(sans: string[], startFen = STARTING_FEN): PlayedMove[] {
  let fen = startFen;
  return sans.map((san) => {
    const move = applyMove(fen, san);
    if (!move.ok) throw new Error(move.error);
    fen = move.value.fenAfter;
    return move.value;
  });
}

function analysesOf(fens: string[]) {
  return new Map(fens.map((fen) => [fen, ANALYSIS]));
}

describe("analyzedMoves", () => {
  it("stops at the first move without an analysis", () => {
    const moves = play(["e4", "e5", "Nf3", "Nc6"]);
    const fens = [STARTING_FEN, ...moves.map(({ fenAfter }) => fenAfter)];
    const withGap = analysesOf(fens.filter((_, index) => index !== 2));
    expect(analyzedMoves(moves, analysesOf(fens))).toHaveLength(4);
    expect(analyzedMoves(moves, withGap)).toHaveLength(1);
  });

  it("takes the result of a finished game from the rules", () => {
    const moves = play(["f3", "e5", "g4", "Qh4#"]);
    const analyses = analysesOf(moves.map(({ fenBefore }) => fenBefore));
    expect(analyzedMoves(moves, analyses).at(-1)?.after).toEqual({
      kind: "over",
      winner: "black",
    });
  });
});

describe("movesThatCount", () => {
  it("keeps every move of a game that is still open", () => {
    const moves = play(["e4", "e5"]);
    expect(movesThatCount(moves)).toEqual(moves);
  });

  it("leaves out moves after a draw", () => {
    // Taking the last pawn leaves two kings.
    const moves = play(
      ["Kxe2", "Kd7", "Kd3"],
      "4k3/8/8/8/8/8/4p3/4K3 w - - 0 1",
    );
    expect(movesThatCount(moves)).toEqual(moves.slice(0, 1));
  });
});
