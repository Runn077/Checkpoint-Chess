import { createQueue } from "@checkpoint-chess/shared";
import type { ChesscomResult, PlayerGamesProblem } from "./player-games";

const PLAYER_URL = "https://api.chess.com/pub/player";

/** Says what is asking, without anything about the person who uses it. */
const USER_AGENT = "chess-practice-app";

/** A month of a very active player is several megabytes. */
const REQUEST_TIMEOUT_MS = 15_000;

const HTTP_NOT_FOUND = 404;
const HTTP_GONE = 410;
const HTTP_TOO_MANY_REQUESTS = 429;

const PROBLEMS: Partial<Record<number, PlayerGamesProblem>> = {
  [HTTP_NOT_FOUND]: "not-found",
  [HTTP_GONE]: "not-found",
  [HTTP_TOO_MANY_REQUESTS]: "rate-limited",
};

/** Chess.com may turn away requests that run at the same time. */
const runNext = createQueue();

/** An answer from chess.com that isn't what we asked for. */
class ChesscomError extends Error {
  constructor(readonly status: number) {
    super(`Chess.com answered with status ${status}.`);
  }
}

/** Asks for a part of a player's games, such as "archives" or "2026/12". */
export function askChesscom(
  username: string,
  part: string,
  abortSignal: AbortSignal,
): Promise<unknown> {
  // Chess.com's addresses use the name in lower case.
  const url = `${PLAYER_URL}/${username.toLowerCase()}/games/${part}`;
  return runNext(async () => {
    // It may have been stopped while it waited for its turn.
    abortSignal.throwIfAborted();
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.any([
        abortSignal,
        AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ]),
    });
    if (!response.ok) throw new ChesscomError(response.status);
    return response.json();
  });
}

/** Runs a lookup, and turns what can go wrong into a problem to explain. */
export async function explainProblems<T>(
  lookUp: () => Promise<T>,
  abortSignal: AbortSignal,
): Promise<ChesscomResult<T>> {
  try {
    return { ok: true, value: await lookUp() };
  } catch (error) {
    const problem =
      (error instanceof ChesscomError && PROBLEMS[error.status]) || "failed";
    // A new search stops the one before it, and a typo is no fault of ours.
    if (!abortSignal.aborted && problem !== "not-found") {
      console.error("Chess.com lookup failed:", error);
    }
    return { ok: false, problem };
  }
}
