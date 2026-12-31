import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import type { MoveStatsRequest } from "@checkpoint-chess/lichess";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MOVE_STATS_LIFETIME_SECONDS } from "./find-saved-move-stats";
import { LICHESS_LIMIT } from "./visitor-limit/limits";

// These tests are about Redis, so Next.js's own cache is always empty here, as
// it is after Heroku deletes the files. The route's test covers that cache.
vi.mock("next/cache", () => ({
  unstable_cache: (lookUp: () => unknown) => lookUp,
}));

const { redis, createClient } = vi.hoisted(() => {
  const redis = {
    get: vi.fn(),
    set: vi.fn(),
    connect: vi.fn(),
    on: vi.fn(),
  };
  return { redis, createClient: vi.fn(() => redis) };
});
vi.mock("redis", () => ({ createClient }));

const REQUEST: MoveStatsRequest = {
  fen: STARTING_FEN,
  ratingRange: { lowest: 0, highest: 2500 },
};
const FROM_LICHESS = { ok: true, value: { gameCount: 1, moves: [] } };
const NEVER = new Promise(() => {});

const fakeLichess = vi.fn<typeof fetch>();
const entries = new Map<string, string>();

/** Imported anew for each test, because the connection is kept. */
let findSavedMoveStats: typeof import("./find-saved-move-stats").findSavedMoveStats;

function find() {
  return findSavedMoveStats(REQUEST, {
    visitor: "visitor",
    abortSignal: new AbortController().signal,
  });
}

/** Tells the app about a change in the connection, as the real client does. */
function emit(event: "error" | "ready") {
  for (const [name, listener] of redis.on.mock.calls) {
    if (name === event) listener(new Error("Test"));
  }
}

beforeEach(async () => {
  redis.get.mockImplementation(async (key) => entries.get(key) ?? null);
  redis.set.mockImplementation(async (key, text) => {
    entries.set(key, text);
  });
  redis.connect.mockResolvedValue(redis);
  fakeLichess.mockImplementation(async () =>
    Response.json({ white: 1, draws: 0, black: 0, moves: [] }),
  );
  vi.stubGlobal("fetch", fakeLichess);
  vi.stubEnv("LICHESS_TOKEN", "test-token");
  vi.stubEnv("REDIS_URL", "redis://localhost:6379");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.resetModules();
  ({ findSavedMoveStats } = await import("./find-saved-move-stats"));
});

afterEach(() => {
  entries.clear();
  vi.resetAllMocks();
  createClient.mockImplementation(() => redis);
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("gets a saved answer from Redis, which doesn't count towards the limit", async () => {
  for (let visit = 0; visit <= LICHESS_LIMIT.maxRequests; visit += 1) {
    expect(await find()).toEqual(FROM_LICHESS);
  }
  expect(fakeLichess).toHaveBeenCalledTimes(1);
  expect(redis.set).toHaveBeenCalledWith(
    expect.any(String),
    expect.any(String),
    { expiration: { type: "EX", value: MOVE_STATS_LIFETIME_SECONDS } },
  );
});

it("works without Redis", async () => {
  vi.stubEnv("REDIS_URL", "");
  expect(await find()).toEqual(FROM_LICHESS);
  expect(createClient).not.toHaveBeenCalled();
});

it("ignores a wrong address, and doesn't log its password", async () => {
  vi.stubEnv("REDIS_URL", "https://:secret@localhost");
  expect(await find()).toEqual(FROM_LICHESS);
  expect(createClient).not.toHaveBeenCalled();
  expect(console.error).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(
    "secret",
  );
});

it("still answers when Redis is full", async () => {
  redis.set.mockRejectedValue(new Error("OOM command not allowed"));
  expect(await find()).toEqual(FROM_LICHESS);
});

it("still answers when Redis doesn't", async () => {
  redis.get.mockReturnValue(NEVER);
  redis.set.mockReturnValue(NEVER);
  expect(await find()).toEqual(FROM_LICHESS);
});

it("leaves Redis alone while it is down, and uses it again after", async () => {
  await find();
  emit("error");
  redis.get.mockClear();
  expect(await find()).toEqual(FROM_LICHESS);
  expect(redis.get).not.toHaveBeenCalled();
  expect(fakeLichess).toHaveBeenCalledTimes(2);

  emit("ready");
  await find();
  expect(fakeLichess).toHaveBeenCalledTimes(2);
});

it.each(["not JSON", '{"gameCount":"many"}'])(
  "replaces a saved answer it can't read: %s",
  async (text) => {
    redis.get.mockResolvedValueOnce(text);
    expect(await find()).toEqual(FROM_LICHESS);
    expect(entries.size).toBe(1);
  },
);
