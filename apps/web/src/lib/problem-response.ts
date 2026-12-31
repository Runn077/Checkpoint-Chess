import type { PlayerGamesProblem } from "@checkpoint-chess/chesscom/player-games";
import type { MoveStatsProblem } from "@checkpoint-chess/lichess/move-stats";

type LookupProblem = MoveStatsProblem | PlayerGamesProblem;

type Answer = {
  status: number;
  /** When asking again can work. The limits and the pause last this long. */
  retryAfterSeconds?: number;
};

const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_TOO_MANY_REQUESTS = 429;
const HTTP_SERVICE_UNAVAILABLE = 503;

const MINUTE_SECONDS = 60;
/** By then, most of the waiting lookups are done or given up. */
const BUSY_SECONDS = 5;

const ANSWERS: Record<LookupProblem, Answer> = {
  "invalid-username": { status: HTTP_BAD_REQUEST },
  "not-found": { status: HTTP_NOT_FOUND },
  "too-many-requests": {
    status: HTTP_TOO_MANY_REQUESTS,
    retryAfterSeconds: MINUTE_SECONDS,
  },
  // These aren't the visitor's fault, so they aren't "too many requests".
  "rate-limited": {
    status: HTTP_SERVICE_UNAVAILABLE,
    retryAfterSeconds: MINUTE_SECONDS,
  },
  busy: { status: HTTP_SERVICE_UNAVAILABLE, retryAfterSeconds: BUSY_SECONDS },
  "missing-token": { status: HTTP_SERVICE_UNAVAILABLE },
  "invalid-token": { status: HTTP_SERVICE_UNAVAILABLE },
  failed: { status: HTTP_SERVICE_UNAVAILABLE },
};

/** What a route answers with when a lookup didn't work. */
export function problemResponse(problem: LookupProblem): Response {
  const { status, retryAfterSeconds } = ANSWERS[problem];
  // A browser that kept a problem would show it again after "Try again".
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfterSeconds !== undefined) {
    headers.set("Retry-After", String(retryAfterSeconds));
  }
  return Response.json(problem, { status, headers });
}
