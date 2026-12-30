import { positionKey, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SAVED = { gameCount: 5, moves: [{ san: "e4", gameCount: 5 }] };
const LOOKED_UP = { gameCount: 2, moves: [] };
const fetchMock = vi.fn<(url: string) => Promise<Response>>();
const { signal } = new AbortController();

/** Fresh each time, because the saved numbers load only once. */
async function load() {
  vi.resetModules();
  return (await import("./look-up-games")).lookUpGames;
}

function answerWith(savedStats: () => Response) {
  fetchMock.mockImplementation(async (url) =>
    url.startsWith("/api/") ? Response.json(LOOKED_UP) : savedStats(),
  );
}

function lookupCount() {
  return fetchMock.mock.calls.filter(([url]) => url.startsWith("/api/")).length;
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  answerWith(() => Response.json({ [positionKey(STARTING_FEN)]: SAVED }));
});

describe("lookUpGames", () => {
  it("uses the numbers that come with the app, loaded once", async () => {
    const lookUpGames = await load();
    expect(await lookUpGames([], signal)).toEqual(SAVED);
    await lookUpGames([], signal);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("looks up a position that isn't among them", async () => {
    const lookUpGames = await load();
    expect(await lookUpGames(["e4"], signal)).toEqual(LOOKED_UP);
    expect(lookupCount()).toBe(1);
  });

  it("looks everything up when they don't load", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    answerWith(() => new Response("", { status: 404 }));
    const lookUpGames = await load();
    expect(await lookUpGames([], signal)).toEqual(LOOKED_UP);
  });
});
