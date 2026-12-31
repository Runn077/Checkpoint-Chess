import { lookUpPlayerGames } from "@checkpoint-chess/chesscom";
import { answerChesscomRequest } from "@/lib/answer-chesscom-request";
import { gamesLifetimeSeconds } from "@/lib/chesscom-lifetime";

// Next.js: like app.get("/api/player-games") in Express. It runs on the server,
// which keeps the megabytes that chess.com can send away from the browser.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username");
  const month = searchParams.get("month");
  return answerChesscomRequest(
    request,
    (options) => lookUpPlayerGames({ username, month }, options),
    gamesLifetimeSeconds(month),
  );
}
