import { lookUpPlayerMonths } from "@checkpoint-chess/chesscom";
import { answerChesscomRequest } from "@/lib/answer-chesscom-request";
import { RECENT_LIFETIME_SECONDS } from "@/lib/chesscom-lifetime";

// Next.js: like app.get("/api/player-months") in Express. The page asks this
// first, then asks /api/player-games for one month after another.
export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username");
  return answerChesscomRequest(
    request,
    (options) => lookUpPlayerMonths(username, options),
    RECENT_LIFETIME_SECONDS,
  );
}
