import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { lookUpPlayerGames } from "./look-up-player-games";

const fetchMock = vi.fn<typeof fetch>();

const PLAYER_URL = "https://api.chess.com/pub/player/anna";

function lookUp(username = "Anna") {
  return lookUpPlayerGames(username, new AbortController().signal);
}

function archivedGame(endTime: number, changes: object = {}) {
  return {
    url: `https://www.chess.com/game/live/${endTime}`,
    rules: "chess",
    time_control: "600",
    end_time: endTime,
    pgn: "1. e4 e5 1-0",
    initial_setup: STARTING_FEN,
    white: { username: "Anna", result: "win" },
    black: { username: "Ben", result: "resigned" },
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
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("lists the newest games first, across months", async () => {
  answerWithMonths({
    "2026/11": [archivedGame(1)],
    "2026/12": [archivedGame(2), archivedGame(3)],
  });
  const result = await lookUp();
  expect(result.ok && result.value.games.map((game) => game.endedAt)).toEqual([
    3000, 2000, 1000,
  ]);
});

it("doesn't ask for older months once it has enough games", async () => {
  answerWithMonths({
    "2026/11": [archivedGame(1)],
    "2026/12": Array.from({ length: 30 }, (_, index) => archivedGame(index)),
  });
  const result = await lookUp();
  expect(result.ok && result.value.games).toHaveLength(20);
  expect(requestedUrls()).toEqual([
    `${PLAYER_URL}/games/archives`,
    `${PLAYER_URL}/games/2026/12`,
  ]);
});

it("describes a game from the searched player's side", async () => {
  answerWithMonths({
    "2026/12": [
      archivedGame(1, {
        white: { username: "Ben", result: "win" },
        black: { username: "ANNA", result: "timeout" },
      }),
    ],
  });
  expect(await lookUp()).toEqual({
    ok: true,
    value: {
      games: [
        {
          id: "https://www.chess.com/game/live/1",
          opponent: "Ben",
          side: "black",
          outcome: "lost",
          timeControl: "600",
          endedAt: 1000,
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
      archivedGame(1, {
        white: { username: "Anna", result: "timevsinsufficient" },
        black: { username: "Ben", result: "timevsinsufficient" },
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
  answerWithMonths({ "2026/12": [archivedGame(1, changes)] });
  expect(await lookUp()).toEqual({
    ok: true,
    value: { games: [], hasOtherVariants: true },
  });
});

it("leaves out aborted games", async () => {
  answerWithMonths({
    "2026/12": [
      archivedGame(1, { white: { username: "Anna", result: "aborted" } }),
    ],
  });
  expect(await lookUp()).toEqual({
    ok: true,
    value: { games: [], hasOtherVariants: false },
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
