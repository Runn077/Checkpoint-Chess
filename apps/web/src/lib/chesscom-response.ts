import type {
  ChesscomResult,
  PlayerGamesProblem,
} from "@checkpoint-chess/chesscom/player-games";

const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_SERVICE_UNAVAILABLE = 503;

const STATUS_BY_PROBLEM: Record<PlayerGamesProblem, number> = {
  "invalid-username": HTTP_BAD_REQUEST,
  "not-found": HTTP_NOT_FOUND,
  "rate-limited": HTTP_SERVICE_UNAVAILABLE,
  failed: HTTP_SERVICE_UNAVAILABLE,
};

/** What a route answers with after a chess.com lookup. */
export function chesscomResponse(result: ChesscomResult<unknown>): Response {
  return result.ok
    ? Response.json(result.value)
    : Response.json(result.problem, {
        status: STATUS_BY_PROBLEM[result.problem],
      });
}
