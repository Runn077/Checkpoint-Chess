import { describe, expect, it } from "vitest";
import { applyMove } from "./apply-move";
import { ELO_MARGIN, estimateElo } from "./estimate-elo";
import type { Evaluation } from "./evaluation";
import type { AnalyzedMove } from "./move-loss";
import { STARTING_FEN } from "./starting-fen";

/** Legal in the starting position, but never played below. */
const OTHER_MOVE = "a2a4";
/** Both sides move a knight out and back, for as long as needed. */
const SHUFFLE = ["Nf3", "Nf6", "Ng1", "Ng8"];

function pawns(lead: number): Evaluation {
  return { kind: "score", centipawns: lead * 100 };
}

type Example = {
  /** How many moves each side makes. */
  moveCount: number;
  /** White's lead before each move of White. */
  lead?: number;
  /** How many pawns each move of White gives away. Black gives nothing away. */
  whiteLoss?: number;
};

function game({ moveCount, lead = 0, whiteLoss = 0 }: Example): AnalyzedMove[] {
  let fen = STARTING_FEN;
  return Array.from({ length: moveCount * 2 }, (_, index) => {
    const move = applyMove(fen, SHUFFLE[index % SHUFFLE.length] ?? "");
    if (!move.ok) throw new Error(move.error);
    fen = move.value.fenAfter;
    const isWhite = index % 2 === 0;
    const [high, low] = [pawns(lead), pawns(lead - whiteLoss)];
    return {
      move: move.value,
      before: { evaluation: isWhite ? high : low, bestMove: OTHER_MOVE },
      after: low,
    };
  });
}

function whiteElo(example: Example): number {
  const { white } = estimateElo(game(example));
  if (white === null) throw new Error("There is no estimate.");
  return white;
}

describe("estimateElo", () => {
  it("has no estimate for a game that is too short", () => {
    expect(estimateElo([])).toEqual({ white: null, black: null });
    expect(estimateElo(game({ moveCount: 9 })).white).toBeNull();
    expect(estimateElo(game({ moveCount: 10 })).white).not.toBeNull();
  });

  it("doesn't count moves in a decided game", () => {
    const decided = game({ moveCount: 40, lead: 9 });
    expect(estimateElo(decided)).toEqual({ white: null, black: null });
  });

  it("falls as moves give more away", () => {
    const elos = [0, 0.3, 0.6, 1.2].map((whiteLoss) =>
      whiteElo({ moveCount: 30, whiteLoss }),
    );
    expect(elos).toEqual(elos.toSorted((a, b) => b - a));
    expect(new Set(elos).size).toBe(elos.length);
  });

  it("rises with the number of open moves", () => {
    const short = whiteElo({ moveCount: 12, whiteLoss: 0.5 });
    expect(whiteElo({ moveCount: 45, whiteLoss: 0.5 })).toBeGreaterThan(short);
  });

  it("judges each side by its own moves", () => {
    const { white, black } = estimateElo(game({ moveCount: 30, whiteLoss: 1 }));
    expect((black ?? 0) - (white ?? 0)).toBeGreaterThan(ELO_MARGIN);
  });

  it("stays within ratings that people have", () => {
    expect(whiteElo({ moveCount: 60 })).toBeLessThan(2500);
    expect(whiteElo({ moveCount: 10, whiteLoss: 5 })).toBeGreaterThan(600);
  });
});
