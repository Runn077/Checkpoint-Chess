import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { lookUpMoveStats } from "./look-up-move-stats";

const REQUEST = {
  fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -",
  ratingRange: { lowest: 1000, highest: 1400 },
} as const;

const fetchMock = vi.fn<typeof fetch>();

function lookUp(abortSignal = new AbortController().signal) {
  return lookUpMoveStats(REQUEST, abortSignal);
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("LICHESS_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("adds up the games of the position and of each move", async () => {
  fetchMock.mockResolvedValue(
    Response.json({
      white: 5,
      draws: 1,
      black: 4,
      moves: [{ san: "e4", white: 3, draws: 1, black: 2 }],
      opening: null,
    }),
  );
  expect(await lookUp()).toEqual({
    ok: true,
    value: { gameCount: 10, moves: [{ san: "e4", gameCount: 6 }] },
  });
});

it("asks for every rating group in the range", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  await lookUp();
  const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
  expect(url.searchParams.get("ratings")).toBe("1000,1200,1400");
});

it("doesn't ask Lichess without a token", async () => {
  vi.stubEnv("LICHESS_TOKEN", " ");
  expect(await lookUp()).toEqual({ ok: false, problem: "missing-token" });
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each([
  [401, "invalid-token"],
  [429, "rate-limited"],
  [500, "failed"],
])("explains status %i as %s", async (status, problem) => {
  fetchMock.mockResolvedValue(new Response(null, { status }));
  expect(await lookUp()).toEqual({ ok: false, problem });
});

it("fails when the answer has another shape", async () => {
  fetchMock.mockResolvedValue(Response.json({ moves: "none" }));
  expect(await lookUp()).toEqual({ ok: false, problem: "failed" });
});

it("skips a lookup that was stopped before its turn", async () => {
  expect(await lookUp(AbortSignal.abort())).toMatchObject({ ok: false });
  expect(fetchMock).not.toHaveBeenCalled();
});
