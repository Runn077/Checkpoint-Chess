import { applyMove, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { analyzePosition } from "@/features/evaluation";
import { findMoveStats } from "@/features/move-stats";
import { chooseMainMove } from "./choose-main-move";

vi.mock("@/features/evaluation", () => ({ analyzePosition: vi.fn() }));
vi.mock("@/features/move-stats", () => ({
  ALL_RATINGS: { lowest: 0, highest: 2500 },
  findMoveStats: vi.fn(),
  MIN_RELIABLE_GAMES: 100,
}));

const { signal } = new AbortController();

function fenAfter(san: string) {
  const move = applyMove(STARTING_FEN, san);
  if (!move.ok) throw new Error(move.error);
  return move.value.fenAfter;
}

/** Stockfish's scores for White, in hundredths of a pawn. Its choice is d4. */
function scoreMoves(scores: Record<string, number>) {
  const byFen = new Map(
    Object.entries(scores).map(([san, score]) => [fenAfter(san), score]),
  );
  vi.mocked(analyzePosition).mockImplementation(async (fen) => {
    const centipawns = fen === STARTING_FEN ? 30 : byFen.get(fen);
    return centipawns === undefined
      ? null
      : {
          evaluation: { kind: "score", centipawns },
          bestMove: "d2d4",
          line: ["d2d4"],
        };
  });
}

function playedMoves(counts: Record<string, number>, gameCount = 1000) {
  vi.mocked(findMoveStats).mockResolvedValue({
    gameCount,
    moves: Object.entries(counts).map(([san, count]) => ({
      san,
      gameCount: count,
    })),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("chooseMainMove", () => {
  it("takes the most played move that Stockfish finds good", async () => {
    playedMoves({ f3: 500, d4: 200, e4: 300 });
    scoreMoves({ f3: -90, d4: 30, e4: 20 });
    expect(await chooseMainMove(STARTING_FEN, signal)).toMatchObject({
      ok: true,
      value: { san: "e4" },
    });
  });

  it("takes Stockfish's choice when every popular move is bad", async () => {
    playedMoves({ f3: 990, e4: 10 });
    scoreMoves({ f3: -90, d4: 30, e4: 20 });
    expect(await chooseMainMove(STARTING_FEN, signal)).toMatchObject({
      value: { san: "d4" },
    });
  });

  it("takes Stockfish's choice where few games were played", async () => {
    playedMoves({ e4: 50 }, 50);
    scoreMoves({ d4: 30, e4: 20 });
    expect(await chooseMainMove(STARTING_FEN, signal)).toMatchObject({
      value: { san: "d4" },
    });
  });

  it("says whether Lichess or Stockfish didn't answer", async () => {
    vi.mocked(findMoveStats).mockResolvedValue(null);
    expect(await chooseMainMove(STARTING_FEN, signal)).toEqual({
      ok: false,
      problem: "noStats",
    });
    playedMoves({ e4: 500 });
    vi.mocked(analyzePosition).mockResolvedValue(null);
    expect(await chooseMainMove(STARTING_FEN, signal)).toEqual({
      ok: false,
      problem: "noEngine",
    });
  });
});
