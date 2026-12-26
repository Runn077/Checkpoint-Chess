import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { lookUpPlayerGames } from "./look-up-player-games";

const fetchMock = vi.fn<typeof fetch>();

/** Within the last 90 days are September 27 and later. */
const NOW = new Date("2026-12-26T12:00:00Z");

const PLAYER_URL = "https://api.chess.com/pub/player/anna";

function lookUp(username = "Anna") {
  return lookUpPlayerGames(username, new AbortController().signal);
}

/** Seconds since 1970, as chess.com writes the end of a game. */
function seconds(day: string) {
  return Date.parse(`${day}T12:00:00Z`) / 1000;
}

const TODAY = seconds("2026-12-26");

function archivedGame(endTime: number, changes: object = {}) {
  return {
    url: `https://www.chess.com/game/live/${endTime}`,
    rules: "chess",
    time_control: "600",
    time_class: "rapid",
    rated: true,
    end_time: endTime,
    pgn: "1. e4 e5 1-0",
    initial_setup: STARTING_FEN,
    white: { username: "Anna", rating: 1510, result: "win" },
    black: { username: "Ben", rating: 1490, result: "resigned" },
    ...changes,
  };
}

/** Answers with these games for each month, given oldest first. */
function answerWithMonths(months: Record<string, object[]>) {
  fetchMock.mockImplementation(async (url) => {
    const path = String(url).replace(`${PLAYER_URL}/games/`, "");
    if (path === "archives") {
      return Response.json({
        archives: Object.keys(months).map(
          (month) => `${PLAYER_URL}/games/${month}`,
        ),
      });
    }
    return Response.json({ games: months[path] });
  });
}

function requestedUrls() {
  return fetchMock.mock.calls.map(([url]) => String(url));
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("lists the newest games first, across months", async () => {
  const october = seconds("2026-10-05");
  const start = seconds("2026-12-01");
  const end = seconds("2026-12-20");
  answerWithMonths({
    "2026/10": [archivedGame(october)],
    "2026/12": [archivedGame(start), archivedGame(end)],
  });
  const result = await lookUp();
  expect(result.ok && result.value.games.map((game) => game.endedAt)).toEqual([
    end * 1000,
    start * 1000,
    october * 1000,
  ]);
});

it("asks only for the months of the last 90 days", async () => {
  answerWithMonths({
    "2026/08": [],
    "2026/09": [],
    "2026/10": [],
    "2026/12": [],
  });
  await lookUp();
  expect(requestedUrls()).toEqual([
    `${PLAYER_URL}/games/archives`,
    `${PLAYER_URL}/games/2026/09`,
    `${PLAYER_URL}/games/2026/10`,
    `${PLAYER_URL}/games/2026/12`,
  ]);
});

it("asks for one month at a time", async () => {
  answerWithMonths({ "2026/11": [], "2026/12": [] });
  const answer = fetchMock.getMockImplementation();
  let running = 0;
  let mostRunning = 0;
  fetchMock.mockImplementation(async (url) => {
    running += 1;
    mostRunning = Math.max(mostRunning, running);
    await Promise.resolve();
    running -= 1;
    return answer ? answer(url) : new Response();
  });
  await lookUp();
  expect(mostRunning).toBe(1);
});

it("leaves out games older than 90 days", async () => {
  answerWithMonths({
    "2026/09": [
      archivedGame(seconds("2026-09-26")),
      archivedGame(seconds("2026-09-28")),
    ],
  });
  const result = await lookUp();
  expect(result.ok && result.value.games).toHaveLength(1);
});

it("keeps only the moves, without details and clock times", async () => {
  const pgn = `[White "Anna"]
[Black "{Ben}"]

1. e4 {[%clk 0:09:58]} 1... e5 {[%clk 0:09:57.1]} 2. Nf3 {[%clk 0:09:50]} 1-0
`;
  answerWithMonths({ "2026/12": [archivedGame(TODAY, { pgn })] });
  expect(await lookUp()).toMatchObject({
    value: { games: [{ pgn: "1. e4 e5 2. Nf3 1-0" }] },
  });
});

it("writes the username the way its owner does", async () => {
  answerWithMonths({ "2026/12": [archivedGame(TODAY)] });
  expect(await lookUp("aNNa")).toMatchObject({ value: { username: "Anna" } });
});

it("describes a game from the searched player's side", async () => {
  answerWithMonths({
    "2026/12": [
      archivedGame(TODAY, {
        white: { username: "Ben", rating: 1490, result: "win" },
        black: { username: "ANNA", rating: 1510, result: "timeout" },
      }),
    ],
  });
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

it("counts a game that nobody won as drawn", async () => {
  answerWithMonths({
    "2026/12": [
      archivedGame(TODAY, {
        white: { username: "Anna", rating: 1510, result: "timevsinsufficient" },
        black: { username: "Ben", rating: 1490, result: "timevsinsufficient" },
      }),
    ],
  });
  expect(await lookUp()).toMatchObject({
    value: { games: [{ outcome: "drawn" }] },
  });
});

it.each([
  ["another variant", { rules: "chess960" }],
  ["another starting position", { initial_setup: "8/8/8/8/8/8/8/8 w - - 0 1" }],
])("leaves out a game with %s and says so", async (_case, changes) => {
  answerWithMonths({ "2026/12": [archivedGame(TODAY, changes)] });
  expect(await lookUp()).toEqual({
    ok: true,
    value: { username: "Anna", games: [], hasOtherVariants: true },
  });
});

it("leaves out aborted games", async () => {
  answerWithMonths({
    "2026/12": [
      archivedGame(TODAY, {
        white: { username: "Anna", rating: 1510, result: "aborted" },
      }),
    ],
  });
  expect(await lookUp()).toEqual({
    ok: true,
    value: { username: "Anna", games: [], hasOtherVariants: false },
  });
});

it("doesn't ask chess.com about text that can't be a username", async () => {
  expect(await lookUp("../anna")).toEqual({
    ok: false,
    problem: "invalid-username",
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
  fetchMock.mockResolvedValue(Response.json({ archives: "none" }));
  expect(await lookUp()).toEqual({ ok: false, problem: "failed" });
});
