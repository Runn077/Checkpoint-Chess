import { playMoves, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  findPopularReplies,
  type PopularReply,
} from "@/features/common-mistakes";
import { analyzePosition } from "@/features/evaluation";
import { findMoveStats } from "@/features/move-stats";
import { findMistakes, opponentTurns } from "./find-mistakes";

vi.mock("@/features/common-mistakes", () => ({ findPopularReplies: vi.fn() }));
vi.mock("@/features/evaluation", () => ({ analyzePosition: vi.fn() }));
vi.mock("@/features/move-stats", () => ({
  findMoveStats: vi.fn(),
}));

const { signal } = new AbortController();
const RATINGS = { lowest: 1000, highest: 1200 } as const;
const SEARCH = { side: "black", ratings: RATINGS, signal } as const;
const MOVES = playMoves(STARTING_FEN, ["e4", "e5", "Nf3", "Nc6", "Bc4"]);
const TURN = { movesBefore: [], fen: STARTING_FEN };

function replyOf(san: string, facts: Partial<PopularReply>): PopularReply {
  const [move] = playMoves(STARTING_FEN, [san]);
  if (!move) throw new Error(`${san} is not legal.`);
  return { move, share: 0.1, rating: "good", isMistake: false, ...facts };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(findMoveStats).mockResolvedValue({ gameCount: 1000, moves: [] });
  vi.mocked(analyzePosition).mockResolvedValue({
    evaluation: { kind: "score", centipawns: 0 },
    bestMove: "e2e4",
    line: ["e2e4"],
  });
});

describe("opponentTurns", () => {
  it("starts where the variation does", () => {
    const line = { moves: MOVES, wayLength: 2, status: "complete" } as const;
    expect(opponentTurns(line, "white")).toEqual([
      { movesBefore: MOVES.slice(0, 3), fen: MOVES[3]?.fenBefore },
    ]);
    expect(opponentTurns(line, "black")).toHaveLength(2);
  });
});

describe("findMistakes", () => {
  it("keeps only the mistakes", async () => {
    vi.mocked(findPopularReplies).mockResolvedValue([
      replyOf("e4", {}),
      replyOf("f3", { rating: "mistake", isMistake: true }),
    ]);
    expect(await findMistakes(TURN, SEARCH)).toMatchObject({
      ok: true,
      value: [{ move: { san: "f3" }, rating: "mistake", chanceBefore: 0.5 }],
    });
  });

  it("counts only the players with the chosen ratings", async () => {
    vi.mocked(findPopularReplies).mockResolvedValue([]);
    await findMistakes(TURN, SEARCH);
    expect(findMoveStats).toHaveBeenCalledWith(STARTING_FEN, signal, RATINGS);
    expect(findPopularReplies).toHaveBeenCalledWith(
      STARTING_FEN,
      signal,
      RATINGS,
    );
  });

  it("doesn't pass over a move that Stockfish couldn't check", async () => {
    vi.mocked(findPopularReplies).mockResolvedValue([
      replyOf("e4", { rating: null }),
    ]);
    expect(await findMistakes(TURN, SEARCH)).toEqual({
      ok: false,
      problem: "noEngine",
    });
  });

  it("says when Lichess didn't answer", async () => {
    vi.mocked(findMoveStats).mockResolvedValue(null);
    expect(await findMistakes(TURN, SEARCH)).toEqual({
      ok: false,
      problem: "noStats",
    });
  });
});
