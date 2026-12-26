import {
  type PositionAnalysis,
  parsePgn,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { graphPoints } from "./graph-points";

const EVEN: PositionAnalysis = {
  evaluation: { kind: "score", centipawns: 0 },
  bestMove: "e2e4",
};

function movesOf(pgn: string) {
  const game = parsePgn(pgn);
  if (!game.ok) throw new Error(game.error);
  return game.value.moves;
}

describe("graphPoints", () => {
  it("has the start and every move, analyzed or not", () => {
    const moves = movesOf("1. e4 e5");
    const points = graphPoints(
      moves,
      ["textbook", "analyzing"],
      new Map([[STARTING_FEN, EVEN]]),
    );
    expect(points).toEqual([
      {
        moveCount: 0,
        label: null,
        rating: "unrated",
        evaluation: EVEN.evaluation,
      },
      {
        moveCount: 1,
        label: "1. e4",
        rating: "textbook",
        evaluation: null,
      },
      {
        moveCount: 2,
        label: "1... e5",
        rating: "analyzing",
        evaluation: null,
      },
    ]);
  });

  it("takes the result of a finished game from the rules", () => {
    const points = graphPoints(movesOf("1. f3 e5 2. g4 Qh4#"), [], new Map());
    expect(points.at(-1)?.evaluation).toEqual({
      kind: "over",
      winner: "black",
    });
  });
});
