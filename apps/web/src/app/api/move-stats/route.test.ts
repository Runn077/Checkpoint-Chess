// Next.js: its cache expects this from the server, which isn't running in a test.
import "next/dist/server/node-environment-baseline";
import { playMoves, STARTING_FEN } from "@checkpoint-chess/chess-core";
import {
  type CacheHandler,
  type CacheHandlerValue,
  IncrementalCache,
} from "next/dist/server/lib/incremental-cache";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MOVE_STATS_LIFETIME_SECONDS } from "@/lib/find-saved-move-stats";

const VISITOR_COUNT = 50;
const MS_PER_SECOND = 1000;
const MINUTE_MS = 60 * MS_PER_SECOND;

const ALL_RATINGS = { lowest: 0, highest: 2500 };
const LOW_RATINGS = { lowest: 0, highest: 1200 };

const HTTP_OK = 200;
const HTTP_TOO_MANY_REQUESTS = 429;
const HTTP_SERVER_ERROR = 500;
const HTTP_SERVICE_UNAVAILABLE = 503;

/** Stands in for Lichess, and counts the requests it gets. */
const fakeLichess = vi.fn<typeof fetch>();

/** Imported anew for each test, because it remembers a "too many requests". */
let GET: typeof import("./route").GET;

function visit(fen = STARTING_FEN, ratings = ALL_RATINGS) {
  const query = new URLSearchParams({
    fen,
    lowest: String(ratings.lowest),
    highest: String(ratings.highest),
  });
  return GET(new Request(`http://localhost/api/move-stats?${query}`));
}

function fenAfter(move: string) {
  const [played] = playMoves(STARTING_FEN, [move]);
  if (!played) throw new Error(`${move} is not legal.`);
  return played.fenAfter;
}

/** An answer in which White won this many games. */
function answer(gameCount: number) {
  return Response.json({ white: gameCount, draws: 0, black: 0, moves: [] });
}

/** Where Next.js's cache puts its entries in a test, instead of on the disk. */
class MemoryStorage implements CacheHandler {
  private readonly entries = new Map<string, CacheHandlerValue>();

  async get(key: string) {
    return this.entries.get(key) ?? null;
  }

  async set(key: string, value: CacheHandlerValue["value"]) {
    this.entries.set(key, { value, lastModified: Date.now() });
  }

  async revalidateTag() {}

  resetRequestCache() {}
}

/** Next.js's own cache. In the running app, Next.js creates it. */
function createNextCache() {
  const preview = {
    previewModeId: "",
    previewModeSigningKey: "",
    previewModeEncryptionKey: "",
  };
  return new IncrementalCache({
    dev: false,
    requestHeaders: {},
    CurCacheHandler: MemoryStorage,
    previewProps: preview,
    prerenderManifest: {
      version: 4,
      routes: {},
      dynamicRoutes: {},
      notFoundRoutes: [],
      preview,
    },
  });
}

beforeEach(async () => {
  // Lets a test skip ahead a month. The real timers keep running.
  vi.useFakeTimers({ toFake: ["Date", "performance"] });
  vi.stubGlobal("__incrementalCache", createNextCache());
  vi.stubGlobal("fetch", fakeLichess);
  vi.stubEnv("LICHESS_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  fakeLichess.mockImplementation(async () => answer(1));
  vi.resetModules();
  ({ GET } = await import("./route"));
});

afterEach(() => {
  fakeLichess.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("asks Lichess once when the same position is opened twice", async () => {
  await visit();
  const second = await visit();
  expect(await second.json()).toEqual({ gameCount: 1, moves: [] });
  expect(fakeLichess).toHaveBeenCalledTimes(1);
});

it("asks Lichess once when many visitors open a new position at the same time", async () => {
  const visits = Array.from({ length: VISITOR_COUNT }, () => visit());
  const responses = await Promise.all(visits);
  expect(responses.every(({ ok }) => ok)).toBe(true);
  expect(fakeLichess).toHaveBeenCalledTimes(1);
});

it("keeps other positions and other Elo filters apart", async () => {
  fakeLichess
    .mockResolvedValueOnce(answer(1))
    .mockResolvedValueOnce(answer(2))
    .mockResolvedValueOnce(answer(3));
  const visits = [
    () => visit(),
    () => visit(fenAfter("e4")),
    () => visit(STARTING_FEN, LOW_RATINGS),
  ];
  // The second round comes from the cache.
  for (const _round of ["new", "saved"]) {
    for (const [index, open] of visits.entries()) {
      expect(await (await open()).json()).toMatchObject({
        gameCount: index + 1,
      });
    }
  }
  expect(fakeLichess).toHaveBeenCalledTimes(visits.length);
});

it("doesn't save an error, so the next try works", async () => {
  fakeLichess.mockResolvedValueOnce(
    new Response(null, { status: HTTP_SERVER_ERROR }),
  );
  expect((await visit()).status).toBe(HTTP_SERVICE_UNAVAILABLE);
  expect((await visit()).status).toBe(HTTP_OK);
});

it("leaves Lichess alone for a minute after too many requests, but still opens saved positions", async () => {
  const newPosition = fenAfter("e4");
  await visit();
  fakeLichess.mockResolvedValueOnce(
    new Response(null, { status: HTTP_TOO_MANY_REQUESTS }),
  );
  expect(await (await visit(newPosition)).json()).toBe("rate-limited");
  const requestCount = fakeLichess.mock.calls.length;

  vi.advanceTimersByTime(MINUTE_MS - MS_PER_SECOND);
  expect(await (await visit(newPosition)).json()).toBe("rate-limited");
  expect((await visit()).status).toBe(HTTP_OK);
  expect(fakeLichess).toHaveBeenCalledTimes(requestCount);

  vi.advanceTimersByTime(MS_PER_SECOND);
  expect((await visit(newPosition)).status).toBe(HTTP_OK);
  expect(fakeLichess).toHaveBeenCalledTimes(requestCount + 1);
});

it("asks Lichess again once an answer is too old", async () => {
  await visit();
  fakeLichess.mockResolvedValue(answer(2));

  vi.advanceTimersByTime((MOVE_STATS_LIFETIME_SECONDS - 1) * MS_PER_SECOND);
  expect(await (await visit()).json()).toMatchObject({ gameCount: 1 });

  vi.advanceTimersByTime(2 * MS_PER_SECOND);
  await visit();
  expect(await (await visit()).json()).toMatchObject({ gameCount: 2 });
  expect(fakeLichess).toHaveBeenCalledTimes(2);
});
