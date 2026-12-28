import { applyMove, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { analyzePosition } from "@/features/evaluation";
import { findMoveStats } from "@/features/move-stats";
import { findPopularReplies } from "./find-popular-replies";

vi.mock("@/features/evaluation", () => ({ analyzePosition: vi.fn() }));
vi.mock("@/features/move-stats", () => ({
  findMoveStats: vi.fn(),
  MIN_RELIABLE_GAMES: 100,
}));

const { signal } = new AbortController();

function fenAfter(san: string) {
  const move = applyMove(STARTING_FEN, san);
  if (!move.ok) throw new Error(move.error);
  return move.value.fenAfter;
}

/** Stockfish's scores for White, in hundredths of a pawn, by position. */
function scorePositions(scores: Record<string, number>) {
  vi.mocked(analyzePosition).mockImplementation(async (fen) => {
    const centipawns = scores[fen];
    return centipawns === undefined
      ? null
      : {
          evaluation: { kind: "score", centipawns },
          bestMove: "e2e4",
          line: ["e2e4"],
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

describe("findPopularReplies", () => {
  it("tells popular mistakes from popular good moves", async () => {
    playedMoves({ f3: 100, e4: 800 });
    scorePositions({
      [STARTING_FEN]: 30,
      [fenAfter("e4")]: 30,
      [fenAfter("f3")]: -90,
    });
    expect(await findPopularReplies(STARTING_FEN, signal)).toMatchObject([
      { move: { san: "e4" }, share: 0.8, isMistake: false },
      { move: { san: "f3" }, share: 0.1, rating: "mistake", isMistake: true },
    ]);
  });

  it("leaves out rare moves without asking Stockfish about them", async () => {
    playedMoves({ e4: 800, g4: 10 });
    scorePositions({ [STARTING_FEN]: 30, [fenAfter("e4")]: 30 });
    expect(await findPopularReplies(STARTING_FEN, signal)).toHaveLength(1);
    expect(analyzePosition).not.toHaveBeenCalledWith(fenAfter("g4"), signal);
  });

  it("doesn't call a move a mistake that Stockfish couldn't check", async () => {
    playedMoves({ f3: 100 });
    scorePositions({ [STARTING_FEN]: 30 });
    expect(await findPopularReplies(STARTING_FEN, signal)).toMatchObject([
      { rating: null, isMistake: false },
    ]);
  });

  it("finds nothing popular with too few games", async () => {
    playedMoves({ f3: 50 }, 50);
    expect(await findPopularReplies(STARTING_FEN, signal)).toEqual([]);
  });

  it("gives null when Lichess doesn't answer", async () => {
    vi.mocked(findMoveStats).mockResolvedValue(null);
    expect(await findPopularReplies(STARTING_FEN, signal)).toBeNull();
  });
});
