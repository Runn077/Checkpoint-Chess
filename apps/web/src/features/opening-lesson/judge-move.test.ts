import {
  type Evaluation,
  playMoves,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { evaluateLonger } from "@/features/engine";
import { judgeMove } from "./judge-move";

vi.mock("@/features/engine", () => ({ evaluateLonger: vi.fn() }));

const [D4] = playMoves(STARTING_FEN, ["d4"]);

function score(centipawns: number): Evaluation {
  return { kind: "score", centipawns };
}

/** White plays d4 where Stockfish prefers Nf3 and sees White ahead by a pawn. */
async function judgeD4(after: Evaluation) {
  if (!D4) throw new Error("d4 is not legal.");
  const before = { evaluation: score(100), bestMove: "g1f3" };
  const { signal } = new AbortController();
  return judgeMove({ move: D4, before, after }, signal);
}

function longerSearchFinds(centipawns: number) {
  vi.mocked(evaluateLonger).mockResolvedValue({
    ok: true,
    value: {
      evaluation: score(centipawns),
      bestMove: "d7d5",
      line: ["d7d5"],
    },
  });
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("judgeMove", () => {
  it("decides clear cases at once", async () => {
    expect(await judgeD4(score(70))).toMatchObject({ isSound: true });
    expect(await judgeD4(score(-100))).toMatchObject({ isSound: false });
    expect(evaluateLonger).not.toHaveBeenCalled();
  });

  it("looks longer at a close call before turning it down", async () => {
    longerSearchFinds(90);
    expect(await judgeD4(score(30))).toEqual({
      isSound: true,
      after: score(90),
    });
    longerSearchFinds(20);
    expect(await judgeD4(score(30))).toMatchObject({ isSound: false });
  });

  it("keeps the first verdict when the longer search fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(evaluateLonger).mockResolvedValue({ ok: false, error: "Stop" });
    expect(await judgeD4(score(30))).toMatchObject({ isSound: false });
  });
});
