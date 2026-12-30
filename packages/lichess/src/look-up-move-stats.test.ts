import { afterEach, beforeEach, expect, it, vi } from "vitest";

const REQUEST = {
  fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -",
  ratingRange: { lowest: 1000, highest: 1400 },
} as const;

const fetchMock = vi.fn<typeof fetch>();

/** Imported anew for each test, because it remembers a "too many requests". */
let lookUpMoveStats: typeof import("./look-up-move-stats").lookUpMoveStats;

function lookUp(abortSignal = new AbortController().signal) {
  return lookUpMoveStats(REQUEST, { visitor: "anna", abortSignal });
}

beforeEach(async () => {
  vi.resetModules();
  ({ lookUpMoveStats } = await import("./look-up-move-stats"));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("LICHESS_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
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

it("stops the lookups already waiting after too many requests", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 429 }));
  const { signal } = new AbortController();
  const lookups = [1000, 1200, 1400] as const;
  const results = await Promise.all(
    lookups.map((lowest) =>
      lookUpMoveStats(
        { ...REQUEST, ratingRange: { lowest, highest: 1400 } },
        { visitor: "anna", abortSignal: signal },
      ),
    ),
  );
  expect(results).toEqual(
    lookups.map(() => ({ ok: false, problem: "rate-limited" })),
  );
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
