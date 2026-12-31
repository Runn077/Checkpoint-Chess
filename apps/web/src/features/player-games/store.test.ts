import type {
  PlayerGame,
  PlayerGames,
  PlayerGamesProblem,
} from "@checkpoint-chess/chesscom/player-games";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { playerGame } from "./player-game-fixture";
import { MIN_FIRST_GAMES, type PlayerGamesState } from "./store";

const HTTP_SERVICE_UNAVAILABLE = 503;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const NOW = new Date("2026-12-26T12:00:00Z");

const fetchMock = vi.fn<typeof fetch>();

/** What our server answers for each month, newest first. */
type Months = Record<string, PlayerGame[] | PlayerGamesProblem>;

function answerWith(months: Months) {
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input), "http://localhost");
    if (url.pathname === "/api/player-months") {
      return Response.json(Object.keys(months));
    }
    const answer = months[url.searchParams.get("month") ?? ""] ?? [];
    if (typeof answer === "string") {
      return Response.json(answer, { status: HTTP_SERVICE_UNAVAILABLE });
    }
    const found: PlayerGames = {
      username: "Anna",
      games: answer,
      hasOtherVariants: false,
    };
    return Response.json(found);
  });
}

function manyGames(changes: Partial<PlayerGame> = {}) {
  return Array.from({ length: MIN_FIRST_GAMES }, () => gameFrom(1, changes));
}

/** A game that ended so many days ago. */
function gameFrom(daysAgo: number, changes: Partial<PlayerGame> = {}) {
  const endedAt = NOW.getTime() - daysAgo * MS_PER_DAY;
  return playerGame({ endedAt, ...changes });
}

/** Loads a player in a fresh store, and says what the page showed. */
async function loadAnna() {
  vi.resetModules();
  const { usePlayerGamesStore } = await import("./store");
  const shown: string[] = [];
  let last: PlayerGamesState | undefined;
  usePlayerGamesStore.subscribe(({ state }) => {
    if (state !== last) shown.push(describe(state));
    last = state;
  });
  await usePlayerGamesStore.getState().load("anna");
  return { store: usePlayerGamesStore, shown };
}

function describe(state: PlayerGamesState) {
  if (state.status !== "found") return state.status;
  const { found, missingMonths, problem } = state;
  return `${found.games.length} games, ${missingMonths.length} missing${problem ? `, ${problem}` : ""}`;
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("localStorage", { setItem: () => {} });
});

afterEach(() => {
  fetchMock.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("shows the newest month first, then adds the older ones", async () => {
  answerWith({
    "2026-12": manyGames(),
    "2026-11": [gameFrom(1)],
    "2026-10": [gameFrom(1)],
  });
  const { shown } = await loadAnna();
  expect(shown).toEqual([
    "loading",
    `${MIN_FIRST_GAMES} games, 2 missing`,
    `${MIN_FIRST_GAMES + 1} games, 1 missing`,
    `${MIN_FIRST_GAMES + 2} games, 0 missing`,
  ]);
});

it("waits for another month when the newest has few games", async () => {
  answerWith({
    "2026-12": [gameFrom(1)],
    "2026-11": manyGames(),
    "2026-10": [],
  });
  const { shown } = await loadAnna();
  expect(shown).toEqual([
    "loading",
    `${MIN_FIRST_GAMES + 1} games, 1 missing`,
    `${MIN_FIRST_GAMES + 1} games, 0 missing`,
  ]);
});

it("shows few games once there are no more", async () => {
  answerWith({ "2026-12": [gameFrom(1)], "2026-11": [] });
  expect((await loadAnna()).shown).toEqual(["loading", "1 games, 0 missing"]);
});

it("shows a player without recent games", async () => {
  answerWith({});
  expect((await loadAnna()).shown).toEqual(["loading", "0 games, 0 missing"]);
});

it("leaves out games that got too old since the browser saved them", async () => {
  answerWith({ "2026-09": [gameFrom(89), gameFrom(91)] });
  expect((await loadAnna()).shown).toEqual(["loading", "1 games, 0 missing"]);
});

it("keeps the time class it opened on", async () => {
  answerWith({
    "2026-12": manyGames({ timeClass: "blitz" }),
    "2026-11": [...manyGames(), ...manyGames()],
  });
  const { store } = await loadAnna();
  expect(store.getState().state).toMatchObject({ usualTimeClass: "blitz" });
});

it("keeps the loaded games when an older month fails, and carries on there", async () => {
  const months: Months = {
    "2026-12": manyGames(),
    "2026-11": "rate-limited",
    "2026-10": [gameFrom(1)],
  };
  answerWith(months);
  const { store, shown } = await loadAnna();
  expect(shown.at(-1)).toBe(
    `${MIN_FIRST_GAMES} games, 2 missing, rate-limited`,
  );

  fetchMock.mockClear();
  answerWith({ ...months, "2026-11": [gameFrom(1)] });
  await store.getState().loadMissing();
  expect(shown.at(-1)).toBe(`${MIN_FIRST_GAMES + 2} games, 0 missing`);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it("fails when no games could be loaded", async () => {
  answerWith({ "2026-12": "failed" });
  expect((await loadAnna()).shown).toEqual(["loading", "failed"]);
});

it("ignores the answers for the player before", async () => {
  answerWith({ "2026-12": manyGames() });
  const { store } = await loadAnna();
  const first = store.getState().load("ben");
  const second = store.getState().load("cara");
  await Promise.all([first, second]);
  expect(store.getState().username).toBe("cara");
  // The months of ben and cara, and only cara's games.
  expect(fetchMock).toHaveBeenCalledTimes(2 + 3);
});
