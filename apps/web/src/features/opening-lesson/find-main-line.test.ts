import {
  applyMove,
  type OpeningGroup,
  playMoves,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { lookUpGames } from "@/features/move-stats";
import { chooseMainMove } from "./choose-main-move";
import { EMPTY_LINE, findMainLine, type MainLine } from "./find-main-line";

vi.mock("@/features/move-stats", () => ({ lookUpGames: vi.fn() }));
vi.mock("./choose-main-move", () => ({ chooseMainMove: vi.fn() }));

/** Knights go out and back, so there is always a move for either side. */
const SHUFFLE = ["Nc3", "Nc6", "Nb1", "Nb8"];

function variationOf(...ways: string[]): OpeningGroup {
  const lines = ways.map((way) => ({ name: "Test", moves: way.split(" ") }));
  return { name: "Test", moves: lines[0]?.moves ?? [], lines };
}

async function search(
  variation: OpeningGroup,
  options: { side?: "white" | "black"; known?: string[] } = {},
) {
  const progress: MainLine[] = [];
  await findMainLine(variation, {
    knownLine: {
      ...EMPTY_LINE,
      moves: playMoves(STARTING_FEN, options.known ?? []),
    },
    side: options.side ?? "white",
    signal: new AbortController().signal,
    onProgress: (line) => progress.push(line),
  });
  const last = progress.at(-1);
  return {
    status: last?.status,
    wayLength: last?.wayLength,
    sans: last?.moves.map(({ san }) => san),
  };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(lookUpGames).mockResolvedValue(null);
  vi.mocked(chooseMainMove).mockImplementation(async (fen) => {
    const moves = SHUFFLE.map((san) => applyMove(fen, san));
    const move = moves.find(({ ok }) => ok);
    if (!move?.ok) throw new Error("No knight can move.");
    return move;
  });
});

describe("findMainLine", () => {
  it("goes on after the variation and ends with the person's move", async () => {
    const white = await search(variationOf("e4 e5"));
    expect(white.status).toBe("complete");
    expect(white.wayLength).toBe(2);
    expect(white.sans?.slice(0, 3)).toEqual(["e4", "e5", "Nc3"]);
    expect(white.sans).toHaveLength(17);
    const black = await search(variationOf("e4 e5"), { side: "black" });
    expect(black.sans).toHaveLength(16);
  });

  it("starts with the most played way into the variation", async () => {
    vi.mocked(lookUpGames).mockResolvedValue({
      gameCount: 100,
      moves: [
        { san: "e4", gameCount: 10 },
        { san: "d4", gameCount: 90 },
      ],
    });
    const { sans } = await search(variationOf("e4", "d4"), { side: "black" });
    expect(sans?.[0]).toBe("d4");
  });

  it("keeps what it has when a lookup fails", async () => {
    vi.mocked(chooseMainMove).mockResolvedValue({
      ok: false,
      problem: "noStats",
    });
    expect(await search(variationOf("e4 e5"))).toEqual({
      status: "noStats",
      wayLength: 2,
      sans: ["e4", "e5"],
    });
  });

  it("carries on from the moves of an earlier search", async () => {
    const { sans } = await search(variationOf("e4"), { known: ["d4", "d5"] });
    expect(sans?.slice(0, 3)).toEqual(["d4", "d5", "Nc3"]);
    expect(lookUpGames).not.toHaveBeenCalled();
  });

  it("ends when the game is over", async () => {
    const mate = variationOf("f3 e5 g4 Qh4#");
    expect(await search(mate)).toEqual({
      status: "complete",
      wayLength: 4,
      sans: ["f3", "e5", "g4", "Qh4#"],
    });
  });
});
