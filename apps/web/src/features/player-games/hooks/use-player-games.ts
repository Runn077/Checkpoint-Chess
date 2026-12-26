import { useEffect } from "react";
import { type PlayerGamesState, usePlayerGamesStore } from "../store";

const LOADING: PlayerGamesState = { status: "loading" };

/** A player's games of the last 90 days, loaded when the page opens. */
export function usePlayerGames(username: string) {
  const load = usePlayerGamesStore((store) => store.load);
  // Until loading starts, the store still has the player before.
  const state = usePlayerGamesStore((store) =>
    store.username === username ? store.state : LOADING,
  );

  useEffect(() => {
    void load(username);
  }, [username, load]);

  return { state, retry: () => void load(username) };
}
