import type { PositionAnalysis } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "@/features/board";
import { readBestMove } from "./read-best-move";

const E4_ANALYSIS: PositionAnalysis = {
  evaluation: { kind: "score", centipawns: 30 },
  bestMove: "e2e4",
};
const CHECKMATE = ["f3", "e5", "g4", "Qh4#"];

const game = () => useGameStore.getState();

/** What Stockfish found, if it only looked at the position on the board. */
function analyzed(analysis = E4_ANALYSIS) {
  return {
    analyses: new Map([[game().fen, analysis]]),
    failedFens: new Set<string>(),
  };
}

/** What the person wants to see now: a move, or the best one if left out. */
function asked(san: string | null = null) {
  return { after: game().moves, san };
}

const NOT_ANALYZED = { analyses: new Map(), failedFens: new Set<string>() };

beforeEach(() => {
  useGameStore.setState(useGameStore.getInitialState());
  game().resetBoard();
});

describe("readBestMove", () => {
  it("gives the move only after the person asked for it", () => {
    expect(readBestMove(game(), analyzed(), null)).toEqual({
      canShow: true,
      isShown: false,
      move: null,
      arrow: null,
    });
    expect(readBestMove(game(), analyzed(), asked())).toMatchObject({
      isShown: true,
      move: { from: "e2", to: "e4", san: "e4" },
    });
  });

  it("points out another chosen move instead", () => {
    expect(readBestMove(game(), analyzed(), asked("d4"))).toMatchObject({
      isShown: false,
      move: null,
      arrow: { from: "d2", to: "d4" },
    });
  });

  it("counts choosing the best move as asking for it", () => {
    expect(readBestMove(game(), analyzed(), asked("e4"))).toMatchObject({
      isShown: true,
      move: { san: "e4" },
      arrow: { san: "e4" },
    });
  });

  it("waits for Stockfish", () => {
    expect(readBestMove(game(), NOT_ANALYZED, asked())).toEqual({
      canShow: true,
      isShown: true,
      move: null,
      arrow: null,
    });
  });

  it("hides after a move, and stays hidden when that move is undone", () => {
    const evaluation = analyzed();
    const askedBefore = asked();
    game().playMove("d4");
    expect(readBestMove(game(), evaluation, askedBefore).isShown).toBe(false);
    game().undoMove();
    expect(readBestMove(game(), evaluation, askedBefore).isShown).toBe(false);
  });

  it("can't be asked on the AI's turn, unless the AI is paused", () => {
    game().setAiSide("white");
    expect(readBestMove(game(), analyzed(), asked())).toEqual({
      canShow: false,
      isShown: false,
      move: null,
      arrow: null,
    });
    game().setIsAiPaused(true);
    expect(readBestMove(game(), analyzed(), null).canShow).toBe(true);
  });

  it("can't be asked when the game is over", () => {
    for (const move of CHECKMATE) game().playMove(move);
    expect(readBestMove(game(), NOT_ANALYZED, null).canShow).toBe(false);
  });

  it("can't be asked where Stockfish failed", () => {
    const failed = { ...NOT_ANALYZED, failedFens: new Set([game().fen]) };
    expect(readBestMove(game(), failed, null).canShow).toBe(false);
  });

  it("never shows an illegal move", () => {
    const illegal = analyzed({ ...E4_ANALYSIS, bestMove: "e2e5" });
    expect(readBestMove(game(), illegal, asked()).move).toBeNull();
  });
});
