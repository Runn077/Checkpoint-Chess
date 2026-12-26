import {
  type PlayerGames,
  type PlayerGamesProblem,
  usernameSchema,
} from "@checkpoint-chess/chesscom/player-games";
import { create } from "zustand";
import { loadPlayerGames } from "./load-player-games";
import { saveUsername } from "./saved-username";

/** How long games are reused before a visit to the page loads them again. */
const FRESH_MS = 10 * 60 * 1000;

/** How many games the list shows at first, and adds with "Show more". */
const GAMES_PER_STEP = 50;

export type PlayerGamesState =
  | { status: "loading" }
  | { status: "found"; found: PlayerGames; loadedAt: number }
  | { status: "failed"; problem: PlayerGamesProblem };

type PlayerGamesStore = {
  /** The player the rest is about, as written in the page's address. */
  username: string | null;
  state: PlayerGamesState;
  /** How many games the list shows. Kept for coming back from the board. */
  shownCount: number;
  /** Loads a player's games, unless they are here already. */
  load: (username: string) => Promise<void>;
  showMore: () => void;
};

/** Ends the request for the player before, whose answer nobody waits for. */
let running = new AbortController();

/**
 * The games of the player looked at last. They are in a store so that the back
 * button shows the list again at once.
 */
export const usePlayerGamesStore = create<PlayerGamesStore>((set, get) => ({
  username: null,
  state: { status: "loading" },
  shownCount: GAMES_PER_STEP,
  load: async (username) => {
    if (get().username === username && isUsable(get().state)) return;

    running.abort();
    const loading = new AbortController();
    running = loading;
    set({
      username,
      state: { status: "loading" },
      shownCount: GAMES_PER_STEP,
    });

    const checked = usernameSchema.safeParse(username);
    if (!checked.success) {
      set({ state: { status: "failed", problem: "invalid-username" } });
      return;
    }
    const result = await loadPlayerGames(checked.data, loading.signal);
    if (loading.signal.aborted) return;
    if (!result.ok) {
      set({ state: { status: "failed", problem: result.problem } });
      return;
    }
    saveUsername(result.value.username);
    set({
      state: { status: "found", found: result.value, loadedAt: Date.now() },
    });
  },
  showMore: () =>
    set(({ shownCount }) => ({ shownCount: shownCount + GAMES_PER_STEP })),
}));

function isUsable(state: PlayerGamesState) {
  if (state.status === "failed") return false;
  return state.status === "loading" || Date.now() - state.loadedAt < FRESH_MS;
}
