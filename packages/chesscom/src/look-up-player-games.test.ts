import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { archivedGame, NOW, PLAYER_URL, seconds } from "./chesscom-fixture";
import { lookUpPlayerGames } from "./look-up-player-games";

const fetchMock = vi.fn<typeof fetch>();

const TODAY = seconds("2026-12-26");

function lookUp({ username = "Anna", month = "2026-12" } = {}) {
  return lookUpPlayerGames(
    { username, month },
    {
      visitor: "anna",
      abortSignal: new AbortController().signal,
    },
  );
}

function answerWithGames(...games: object[]) {
  // A new answer for every request, because each can be read only once.
  fetchMock.mockImplementation(async () => Response.json({ games }));
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("lists the games of the month, newest first", async () => {
  const start = seconds("2026-12-01");
  const end = seconds("2026-12-20");
  answerWithGames(archivedGame(start), archivedGame(end));
  const result = await lookUp();
  expect(result.ok && result.value.games.map((game) => game.endedAt)).toEqual([
    end * 1000,
    start * 1000,
  ]);
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    `${PLAYER_URL}/games/2026/12`,
  ]);
});

it("asks for one month at a time", async () => {
  let running = 0;
  let mostRunning = 0;
  fetchMock.mockImplementation(async () => {
    running += 1;
    mostRunning = Math.max(mostRunning, running);
    await Promise.resolve();
    running -= 1;
    return Response.json({ games: [] });
  });
  await Promise.all([lookUp(), lookUp({ month: "2026-11" })]);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(mostRunning).toBe(1);
});

it("leaves out games older than 90 days", async () => {
  answerWithGames(
    archivedGame(seconds("2026-09-26")),
    archivedGame(seconds("2026-09-28")),
  );
  const result = await lookUp({ month: "2026-09" });
  expect(result.ok && result.value.games).toHaveLength(1);
});

it("keeps only the moves, without details and clock times", async () => {
  const pgn = `[White "Anna"]
[Black "{Ben}"]

1. e4 {[%clk 0:09:58]} 1... e5 {[%clk 0:09:57.1]} 2. Nf3 {[%clk 0:09:50]} 1-0
`;
  answerWithGames(archivedGame(TODAY, { pgn }));
  expect(await lookUp()).toMatchObject({
    value: { games: [{ pgn: "1. e4 e5 2. Nf3 1-0" }] },
  });
});

it("writes the username the way its owner does", async () => {
  answerWithGames(archivedGame(TODAY));
  expect(await lookUp({ username: "aNNa" })).toMatchObject({
    value: { username: "Anna" },
  });
});

it("describes a game from the searched player's side", async () => {
  answerWithGames(
    archivedGame(TODAY, {
      white: { username: "Ben", rating: 1490, result: "win" },
      black: { username: "ANNA", rating: 1510, result: "timeout" },
    }),
  );
  expect(await lookUp()).toEqual({
    ok: true,
    value: {
      username: "ANNA",
      games: [
        {
          id: `https://www.chess.com/game/live/${TODAY}`,
          opponent: "Ben",
          side: "black",
          outcome: "lost",
          ending: "time",
          opening: "Kings Pawn Opening",
          timeControl: "600",
          timeClass: "rapid",
          isRated: true,
          rating: 1510,
          endedAt: TODAY * 1000,
          pgn: "1. e4 e5 1-0",
        },
      ],
      hasOtherVariants: false,
    },
  });
});

it("says how a won game ended", async () => {
  answerWithGames(archivedGame(TODAY));
  expect(await lookUp()).toMatchObject({
    value: { games: [{ outcome: "won", ending: "resignation" }] },
  });
});

it("keeps a game that ended in a way we don't know", async () => {
  answerWithGames(
    archivedGame(TODAY, {
      black: { username: "Ben", rating: 1490, result: "something new" },
    }),
  );
  expect(await lookUp()).toMatchObject({
    value: { games: [{ outcome: "won", ending: "other" }] },
  });
});

it("counts a game that nobody won as drawn", async () => {
  answerWithGames(
    archivedGame(TODAY, {
      white: { username: "Anna", rating: 1510, result: "timevsinsufficient" },
      black: { username: "Ben", rating: 1490, result: "timevsinsufficient" },
    }),
  );
  expect(await lookUp()).toMatchObject({
    value: { games: [{ outcome: "drawn", ending: "time" }] },
  });
});

it.each([
  ["another variant", { rules: "chess960" }],
  ["another starting position", { initial_setup: "8/8/8/8/8/8/8/8 w - - 0 1" }],
])("leaves out a game with %s and says so", async (_case, changes) => {
  answerWithGames(archivedGame(TODAY, changes));
  expect(await lookUp()).toEqual({
    ok: true,
    value: { username: "Anna", games: [], hasOtherVariants: true },
  });
});

it("leaves out aborted games", async () => {
  answerWithGames(
    archivedGame(TODAY, {
      white: { username: "Anna", rating: 1510, result: "aborted" },
    }),
  );
  expect(await lookUp()).toEqual({
    ok: true,
    value: { username: "Anna", games: [], hasOtherVariants: false },
  });
});

it("doesn't ask chess.com about text that can't be a username", async () => {
  expect(await lookUp({ username: "../anna" })).toEqual({
    ok: false,
    problem: "invalid-username",
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

it("doesn't ask chess.com about text that isn't a month", async () => {
  expect(await lookUp({ month: "../../ben" })).toEqual({
    ok: false,
    problem: "failed",
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each([
  [404, "not-found"],
  [429, "rate-limited"],
  [500, "failed"],
])("explains status %i as %s", async (status, problem) => {
  fetchMock.mockResolvedValue(new Response(null, { status }));
  expect(await lookUp()).toEqual({ ok: false, problem });
});

it("fails when the answer has another shape", async () => {
  fetchMock.mockResolvedValue(Response.json({ games: "none" }));
  expect(await lookUp()).toEqual({ ok: false, problem: "failed" });
});

it.each([
  ["a new type", archivedGame(TODAY, { time_class: "hourly" })],
  ["an unexpected value", archivedGame(TODAY, { rated: "yes" })],
  ["a missing player", archivedGame(TODAY, { white: undefined })],
  ["no details at all", null],
])("skips only the game with %s", async (_case, unreadable) => {
  const earlier = seconds("2026-12-20");
  fetchMock.mockResolvedValue(
    Response.json({ games: [archivedGame(earlier), unreadable] }),
  );
  expect(await lookUp()).toMatchObject({
    ok: true,
    value: { username: "Anna", games: [{ endedAt: earlier * 1000 }] },
  });
});

it("logs what it couldn't read once, without usernames", async () => {
  const unreadable = archivedGame(TODAY, { time_class: "hourly" });
  answerWithGames(archivedGame(TODAY), unreadable, unreadable);
  await lookUp();
  expect(console.warn).toHaveBeenCalledTimes(1);
  const [message] = vi.mocked(console.warn).mock.calls[0] ?? [];
  expect(message).toMatch(/^Can't read 2 of 3 chess\.com games\. time_class: /);
  expect(message).not.toMatch(/anna|ben/i);
});

it("fails when it can't read any of the games", async () => {
  answerWithGames({ id: 1 }, { id: 2 });
  expect(await lookUp()).toEqual({ ok: false, problem: "failed" });
});
