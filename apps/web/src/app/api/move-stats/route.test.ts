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
import { LICHESS_LIMIT } from "@/lib/visitor-limit/limits";

const VISITOR_COUNT = 50;
const MS_PER_SECOND = 1000;
const MINUTE_MS = 60 * MS_PER_SECOND;

/** Plenty of time for a visit to get past the cache and into the queue. */
const QUEUE_UP_MS = 50;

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

function visit(
  fen = STARTING_FEN,
  ratings = ALL_RATINGS,
  address = "203.0.113.1",
) {
  const query = new URLSearchParams({
    fen,
    lowest: String(ratings.lowest),
    highest: String(ratings.highest),
  });
  return GET(
    new Request(`http://localhost/api/move-stats?${query}`, {
      headers: { "X-Forwarded-For": address },
    }),
  );
}

function fenAfter(move: string) {
  const [played] = playMoves(STARTING_FEN, [move]);
  if (!played) throw new Error(`${move} is not legal.`);
  return played.fenAfter;
}

/** Different positions, as someone would make up to get past the cache. */
function madeUpPositions(count: number) {
  return Array.from({ length: count }, (_, index) =>
    STARTING_FEN.replace("8/8/8/8", `8/8/8/${rowWithPawns(index)}`),
  );
}

/** A row with white pawns where a number has a 1 in binary. */
function rowWithPawns(index: number) {
  return index
    .toString(2)
    .padStart(8, "0")
    .replaceAll("1", "P")
    .replace(/0+/g, (empty) => String(empty.length));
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
  vi.stubEnv("TRUSTED_PROXY_COUNT", "1");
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
  const visits = Array.from({ length: VISITOR_COUNT }, (_, index) =>
    visit(STARTING_FEN, ALL_RATINGS, `203.0.113.${index}`),
  );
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

it("limits a visitor's new lookups, but not saved answers or other visitors", async () => {
  await visit();
  const positions = madeUpPositions(LICHESS_LIMIT.maxRequests + 1).slice(1);
  const statuses: number[] = [];
  for (const fen of positions) statuses.push((await visit(fen)).status);
  // The first visit counted too.
  expect(statuses.filter((status) => status === HTTP_OK)).toHaveLength(
    LICHESS_LIMIT.maxRequests - 1,
  );

  const newPosition = fenAfter("e4");
  const refused = await visit(newPosition);
  expect(refused.status).toBe(HTTP_TOO_MANY_REQUESTS);
  expect(refused.headers.get("Retry-After")).toBe("60");
  expect(await refused.json()).toBe("too-many-requests");
  expect((await visit()).status).toBe(HTTP_OK);

  const other = await visit(newPosition, ALL_RATINGS, "203.0.113.2");
  expect(other.status).toBe(HTTP_OK);

  vi.advanceTimersByTime(MINUTE_MS);
  expect((await visit(fenAfter("d4"))).status).toBe(HTTP_OK);
});

it("refuses most of a flood at once, and lets the next visitor through", async () => {
  const FLOOD_SIZE = 60;
  // Lichess holds back its answers until the test lets them go.
  const answers: (() => void)[] = [];
  fakeLichess.mockImplementation(
    () =>
      new Promise((resolve) => {
        answers.push(() => resolve(answer(1)));
      }),
  );
  const flood = madeUpPositions(FLOOD_SIZE).map(async (fen) => {
    const { status } = await visit(fen);
    return status;
  });
  await vi.waitFor(() => expect(answers).toHaveLength(1));
  let isAnswered = false;
  const other = visit(fenAfter("e4"), ALL_RATINGS, "203.0.113.2").then(
    (response) => {
      isAnswered = true;
      return response;
    },
  );

  // The cache comes before the queue, and its speed depends on the Node version.
  await new Promise((resolve) => setTimeout(resolve, QUEUE_UP_MS));

  // Behind the running lookup and one more at most.
  for (let turn = 0; turn < 3 && !isAnswered; turn += 1) {
    await vi.waitFor(() => expect(answers.length).toBeGreaterThan(0));
    answers.shift()?.();
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  expect(isAnswered).toBe(true);
  expect((await other).status).toBe(HTTP_OK);

  const timer = setInterval(() => answers.shift()?.(), 1);
  const statuses = await Promise.all(flood);
  clearInterval(timer);
  // One was running and five were waiting.
  expect(statuses.filter((status) => status === HTTP_OK)).toHaveLength(6);
  expect(
    statuses.filter((status) => status === HTTP_TOO_MANY_REQUESTS),
  ).toHaveLength(FLOOD_SIZE - 6);
});
