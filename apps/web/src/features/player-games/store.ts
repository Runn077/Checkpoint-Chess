import {
  type PlayerGamesProblem,
  type TimeClass,
  usernameSchema,
} from "@checkpoint-chess/chesscom/player-games";
import { create } from "zustand";
import { type LoadProgress, loadMonths, olderGamesOf } from "./load-months";
import { loadPlayerMonths } from "./load-player-games";
import { saveUsername } from "./saved-username";
import { mostPlayedTimeClass } from "./time-class";

/** How long games are reused before a visit to the page loads them again. */
const FRESH_MS = 10 * 60 * 1000;

/** How many games the list shows at first, and adds with "Show more". */
const GAMES_PER_STEP = 50;

/**
 * How many games the page waits for before it shows them. The newest month
 * alone can have too few, as on the first of a month. This many say which time
 * class the player plays most.
 */
export const MIN_FIRST_GAMES = GAMES_PER_STEP;

export type FoundState = LoadProgress & {
  status: "found";
  /**
   * The time class the page opens on. Older games don't change it, so the page
   * never switches while someone looks at it. Null without any games.
   */
  usualTimeClass: TimeClass | null;
  /** The time that the days count back from. */
  loadedAt: number;
};

export type PlayerGamesState =
  | { status: "loading" }
  | FoundState
  | { status: "failed"; problem: PlayerGamesProblem };

type PlayerGamesStore = {
  /** The player the rest is about, as written in the page's address. */
  username: string | null;
  state: PlayerGamesState;
  /** How many games the list shows. Kept for coming back from the board. */
  shownCount: number;
  /** Whether the page lists all openings, not only the most played ones. */
  hasAllOpenings: boolean;
  /** Loads a player's games, unless they are here already. */
  load: (username: string) => Promise<void>;
  /** Carries on with the missing months after a problem. */
  loadMissing: () => Promise<void>;
  showMore: () => void;
  toggleAllOpenings: () => void;
};

/** Ends the requests for the player before, whose answers nobody waits for. */
let running = new AbortController();

/**
 * The games of the player looked at last. They are in a store so that the back
 * button shows the list again at once.
 */
export const usePlayerGamesStore = create<PlayerGamesStore>((set, get) => {
  function showProgress(progress: LoadProgress) {
    const before = get().state;
    const state = withProgress(before, progress);
    set({ state });
    const isNew = before.status !== "found" && state.status === "found";
    if (isNew) saveUsername(state.found.username);
  }

  return {
    username: null,
    state: { status: "loading" },
    shownCount: GAMES_PER_STEP,
    hasAllOpenings: false,
    load: async (username) => {
      if (get().username === username && isUsable(get().state)) return;

      running.abort();
      running = new AbortController();
      const { signal } = running;
      set({
        username,
        state: { status: "loading" },
        shownCount: GAMES_PER_STEP,
        hasAllOpenings: false,
      });

      const checked = usernameSchema.safeParse(username);
      if (!checked.success) {
        set({ state: { status: "failed", problem: "invalid-username" } });
        return;
      }
      const months = await loadPlayerMonths(checked.data, signal);
      if (signal.aborted) return;
      if (!months.ok) {
        set({ state: { status: "failed", problem: months.problem } });
        return;
      }
      const found = {
        username: checked.data,
        games: [],
        hasOtherVariants: false,
      };
      await loadMonths(
        { found, missingMonths: months.value },
        signal,
        showProgress,
      );
    },
    loadMissing: async () => {
      const { state } = get();
      if (state.status !== "found" || !state.problem) return;
      await loadMonths(state, running.signal, showProgress);
    },
    showMore: () =>
      set(({ shownCount }) => ({ shownCount: shownCount + GAMES_PER_STEP })),
    toggleAllOpenings: () =>
      set(({ hasAllOpenings }) => ({ hasAllOpenings: !hasAllOpenings })),
  };
});

/** What the page shows once loading has come this far. */
function withProgress(
  state: PlayerGamesState,
  progress: LoadProgress,
): PlayerGamesState {
  if (state.status === "found") return { ...state, ...progress };

  const { found, problem } = progress;
  if (problem && found.games.length === 0) return { status: "failed", problem };

  const isEnough = found.games.length >= MIN_FIRST_GAMES;
  if (!isEnough && olderGamesOf(progress) === "loading") return state;
  return {
    ...progress,
    status: "found",
    usualTimeClass: mostPlayedTimeClass(found.games),
    loadedAt: Date.now(),
  };
}

function isUsable(state: PlayerGamesState) {
  if (state.status === "failed") return false;
  return state.status === "loading" || Date.now() - state.loadedAt < FRESH_MS;
}
