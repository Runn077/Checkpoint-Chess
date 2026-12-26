import { lookUpPlayerGames } from "@checkpoint-chess/chesscom";

const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_SERVICE_UNAVAILABLE = 503;

const STATUS_BY_PROBLEM = {
  "invalid-username": HTTP_BAD_REQUEST,
  "not-found": HTTP_NOT_FOUND,
  "rate-limited": HTTP_SERVICE_UNAVAILABLE,
  failed: HTTP_SERVICE_UNAVAILABLE,
};

// Next.js: like app.get("/api/player-games") in Express. It runs on the server,
// which keeps the megabytes that chess.com can send away from the browser.
export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username");
  const result = await lookUpPlayerGames(username, request.signal);
  return result.ok
    ? Response.json(result.value)
    : Response.json(result.problem, {
        status: STATUS_BY_PROBLEM[result.problem],
      });
}
