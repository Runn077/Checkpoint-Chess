import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { NOW, PLAYER_URL } from "./chesscom-fixture";
import { lookUpPlayerMonths } from "./look-up-player-months";

const fetchMock = vi.fn<typeof fetch>();

function lookUp(username = "Anna") {
  return lookUpPlayerMonths(username, {
    visitor: "anna",
    abortSignal: new AbortController().signal,
  });
}

function answerWithArchives(...months: string[]) {
  fetchMock.mockResolvedValue(
    Response.json({
      archives: months.map((month) => `${PLAYER_URL}/games/${month}`),
    }),
  );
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

it("lists the months of the last 90 days, newest first", async () => {
  answerWithArchives("2026/08", "2026/09", "2026/10", "2026/12");
  expect(await lookUp()).toEqual({
    ok: true,
    value: ["2026-12", "2026-10", "2026-09"],
  });
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    `${PLAYER_URL}/games/archives`,
  ]);
});

it("lists nothing for a player without recent games", async () => {
  answerWithArchives("2020/01");
  expect(await lookUp()).toEqual({ ok: true, value: [] });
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
