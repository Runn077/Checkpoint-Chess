import {
  type PlayerGames,
  type PlayerGamesProblem,
  usernameSchema,
} from "@checkpoint-chess/chesscom/player-games";
import { useRef, useState } from "react";
import { loadPlayerGames } from "../load-player-games";
import { saveUsername } from "../saved-username";

export type PlayerSearchState =
  | { status: "loading" }
  | { status: "found"; username: string; found: PlayerGames }
  | { status: "failed"; problem: PlayerGamesProblem };

/** Searches a player's games. A new search replaces the one before it. */
export function usePlayerSearch() {
  const [state, setState] = useState<PlayerSearchState>({ status: "loading" });
  const running = useRef<AbortController | null>(null);

  async function search(typedUsername: string) {
    running.current?.abort();
    const username = usernameSchema.safeParse(typedUsername);
    if (!username.success) {
      setState({ status: "failed", problem: "invalid-username" });
      return;
    }

    const loading = new AbortController();
    running.current = loading;
    setState({ status: "loading" });
    const result = await loadPlayerGames(username.data, loading.signal);
    if (loading.signal.aborted) return;

    if (!result.ok) {
      setState({ status: "failed", problem: result.problem });
      return;
    }
    saveUsername(username.data);
    setState({
      status: "found",
      username: username.data,
      found: result.value,
    });
  }

  return { state, search };
}
