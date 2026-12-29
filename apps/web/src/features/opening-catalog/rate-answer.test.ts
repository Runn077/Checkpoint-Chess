import {
  type OpeningGroup,
  playMoves,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { beforeEach, expect, it, vi } from "vitest";
import { analyzePosition } from "@/features/evaluation";
import { rateAnswer } from "./rate-answer";

vi.mock("@/features/evaluation", () => ({ analyzePosition: vi.fn() }));

const { signal } = new AbortController();
const OPENING = ["e4", "e5"];

function variationOf(moves: string[]): OpeningGroup {
  return { name: "Test", moves, lines: [] };
}

/** Stockfish's scores for White after each move, in hundredths of a pawn. */
function scoreLine(moves: string[], scores: number[]) {
  const positions = playMoves(STARTING_FEN, moves).map(
    ({ fenAfter }) => fenAfter,
  );
  vi.mocked(analyzePosition).mockImplementation(async (fen) => ({
    evaluation: {
      kind: "score",
      centipawns: scores[positions.indexOf(fen)] ?? 0,
    },
    bestMove: "a2a3",
    line: ["a2a3"],
  }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

it("goes by the worst move of the side that chooses the variation", async () => {
  const moves = ["e4", "e5", "Nf3", "f6", "Bc4", "Nc6"];
  scoreLine(moves, [30, 30, 30, 300, 300, 300]);
  expect(await rateAnswer(variationOf(moves), OPENING, signal)).toBe("blunder");
});

it("doesn't blame a side for the other one's moves", async () => {
  const moves = ["e4", "e5", "Nf3", "f6", "Bc4"];
  scoreLine(moves, [30, 30, 30, 300, 300]);
  expect(await rateAnswer(variationOf(moves), OPENING, signal)).toBe("good");
});

it("leaves out the moves of the opening itself", async () => {
  const moves = ["e4", "f6", "d4", "e6"];
  scoreLine(moves, [30, 300, 300, 300]);
  const opening = ["e4", "f6", "d4"];
  expect(await rateAnswer(variationOf(moves), opening, signal)).toBe("good");
});

it("gives null when Stockfish doesn't answer", async () => {
  vi.mocked(analyzePosition).mockResolvedValue(null);
  const variation = variationOf(["e4", "e5", "Nf3"]);
  expect(await rateAnswer(variation, OPENING, signal)).toBeNull();
});
